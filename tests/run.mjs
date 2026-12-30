// Интеграционные тесты No Mob Camping на настоящем сервере. Запуск описан в README.
import { execFileSync, spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import net from 'node:net';
import { Client } from './client.mjs';

const [serverDir, pack, java = 'java'] = process.argv.slice(2).map((a, i) => (i < 2 ? resolve(a) : a));
if (!pack) { console.error('node tests/run.mjs <папка сервера> <датапак: zip или папка> [java]'); process.exit(2); }
if (!existsSync(join(serverDir, 'eula.txt'))) { console.error('Примите EULA: создайте eula.txt с eula=true'); process.exit(2); }
const PORT = 25599, RCON = 25598;
const packets = JSON.parse(readFileSync(join(serverDir, 'reports', 'packets.json')));
const entities = JSON.parse(readFileSync(join(serverDir, 'reports', 'registries.json')))['minecraft:entity_type'].entries;
const version = JSON.parse(execFileSync('unzip', ['-p', join(serverDir, 'server.jar'), 'version.json']));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- сервер ----------
let server, rcon, log = '';
process.on('exit', () => { if (server?.exitCode === null) server.kill('SIGKILL'); });
async function until(what, check, ms = 15000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(20)) if (await check()) return;
  throw new Error('Не дождались: ' + what);
}
async function start() {
  let out = '';
  server = spawn(java, ['-Xmx2G', '-jar', 'server.jar', 'nogui'], { cwd: serverDir });
  const read = (d) => { out += d; log += d; };
  server.stdout.on('data', read);
  server.stderr.on('data', read);
  server.done = new Promise((r) => server.on('exit', r));
  await until('запуск сервера', () => { if (server.exitCode !== null) throw new Error(out); return /RCON running/.test(out); }, 180000);
  rcon = net.connect(RCON, '127.0.0.1');
  rcon.on('error', () => {});
  await rconSend(3, 'test');
}
const rconSend = (type, body) => new Promise((res, rej) => {
  const b = Buffer.from(body), p = Buffer.alloc(14 + b.length);
  p.writeInt32LE(10 + b.length, 0); p.writeInt32LE(1, 4); p.writeInt32LE(type, 8); b.copy(p, 12);
  const timer = setTimeout(() => rej(new Error('RCON не ответил: ' + body)), 60000);
  let got = Buffer.alloc(0);
  const onData = (d) => {
    got = Buffer.concat([got, d]);
    if (got.length < 4 || got.length < 4 + got.readInt32LE(0)) return;
    clearTimeout(timer); rcon.off('data', onData); res(got.subarray(12, 2 + got.readInt32LE(0)).toString());
  };
  rcon.on('data', onData); rcon.write(p);
});
const cmd = (c) => rconSend(2, c);
async function stop() { await cmd('stop').catch(() => {}); await server.done; }

// ---------- помощники ----------
const FAR = 110; // дальше 32 блоков, но ближе 128: мобы не исчезают сами
const Y = { overworld: -60, the_nether: 130, the_end: 130 };
const tp = (c, x, dim = 'overworld') => cmd(`execute in ${dim} run tp ${c.name} ${x} ${Y[dim]} 0`);
/** Мобы с тегом, оставшиеся на поверхности */
async function alive(dim = 'overworld', tag = 't') {
  const r = await cmd(`execute in ${dim} if entity @e[tag=${tag},x=-1000,dx=2000,y=-90,dy=400,z=-1000,dz=2000]`);
  return +(/count: (\d+)/i.exec(r)?.[1] ?? 0);
}
async function spawnMobs(dim = 'overworld', x = 0, mob = 'zombie') {
  for (const [dx, dz] of [[4, 0], [-6, 3], [0, 12], [12, 5], [-5, -14]]) await cmd(`execute in ${dim} run summon ${mob} ${x + dx} ${Y[dim]} ${dz} {Tags:["t"]}`);
  await sleep(200);
}
async function purge() { await cmd('execute as @e[type=!player] at @s run tp @s ~ -500 ~'); await sleep(200); }
const online = (c, expected) => until(c.name, async () => new RegExp(c.name).test(await cmd('list')) === expected);
async function leave(c) { await c.leave(); await online(c, false); await sleep(1300); }
async function join_(c) { await c.join(); await sleep(2600); }
/** Подводит наблюдающего игрока, чтобы загрузить чанки и посчитать мобов */
async function count(dim = 'overworld', x = 0) { await tp(B, x, dim); await sleep(900); return alive(dim); }
const forced = async (dim = 'overworld') => !/No force loaded/i.test(await cmd(`execute in ${dim} run forceload query`));

// ---------- проверки ----------
let passed = 0, failed = 0;
function eq(what, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  ok ? passed++ : failed++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${what}` + (ok ? '' : `: получено ${JSON.stringify(actual)}, ожидалось ${JSON.stringify(expected)}`));
}
async function test(name, body) {
  console.log(name);
  try { await body(); } catch (e) { failed++; console.log('  FAIL ' + e.stack); }
}

// ---------- подготовка ----------
rmSync(join(serverDir, 'world'), { recursive: true, force: true });
const packDir = join(serverDir, 'world', 'datapacks');
mkdirSync(packDir, { recursive: true });
if (pack.endsWith('.zip')) cpSync(pack, join(packDir, basename(pack)));
else for (const f of ['pack.mcmeta', 'data']) cpSync(join(pack, f), join(packDir, 'NoMobCamping', f), { recursive: true });
writeFileSync(join(serverDir, 'server.properties'), `online-mode=false
server-port=${PORT}
server-ip=127.0.0.1
enable-rcon=true
rcon.port=${RCON}
rcon.password=test
network-compression-threshold=-1
level-type=minecraft\\:flat
generate-structures=false
gamemode=creative
difficulty=normal
white-list=false
enforce-whitelist=false
spawn-protection=0
allow-flight=true
view-distance=5
simulation-distance=5
pause-when-empty-seconds=0
max-tick-time=-1
`);
const A = new Client('Alpha', PORT, packets, version.protocol_version);
const B = new Client('Bravo', PORT, packets, version.protocol_version);

console.log('Сервер ' + version.id);
try {
  await start();
  for (const rule of ['spawn_mobs false', 'advance_time false', 'mob_griefing false']) await cmd('gamerule ' + rule);
  await cmd('time set midnight');
  await cmd('spawnpoint Alpha 300 -60 300');
  await A.join(); await join_(B);
  await cmd('spawnpoint Alpha 300 -60 300');

  await test('Выход', async () => {
    const left = [], n = 10;
    for (let i = 0; i < n; i++) {
      await tp(A, 0); await tp(B, FAR); await sleep(700 + i * 13); await spawnMobs(); await sleep(i * 13);
      await leave(A); left.push(await count());
      await purge(); await tp(B, FAR); await join_(A);
    }
    eq(`мобы убраны во всех ${n} попытках`, left, Array(n).fill(0));
    eq('удерживаемый чанк отпущен', await forced(), false);
  });

  await test('Чанки, загруженные вручную', async () => {
    await tp(A, 0); await tp(B, FAR); await cmd('forceload add 0 0'); await sleep(700); await spawnMobs();
    await leave(A);
    eq('мобы убраны', await alive(), 0);
    eq('чанк остаётся загруженным', await forced(), true);
    await cmd('forceload remove all'); await join_(A);
  });

  await test('Вход', async () => {
    await tp(A, 0); await tp(B, FAR); await sleep(700); await leave(A);
    await tp(B, 0); await sleep(700); await spawnMobs(); await tp(B, FAR); await sleep(600);
    await join_(A);
    eq('вход ничего не чистит', await alive(), 5);
    await cmd('reload'); await sleep(1500);
    eq('/reload ничего не чистит', await alive(), 5);
    await purge();
  });

  for (const [dim, mob] of [['overworld', 'zombie'], ['the_nether', 'wither_skeleton'], ['the_end', 'enderman']]) {
    await test('Измерение ' + dim, async () => {
      await tp(A, 0, dim); await tp(B, 0, dim); await sleep(2500);
      if (dim !== 'overworld') {
        await cmd(`execute in ${dim} run fill -16 129 -16 16 129 16 stone`);
        await cmd(`execute in ${dim} run fill -16 130 -16 16 134 16 air`);
        await cmd(`execute in ${dim} run fill 107 129 -3 113 129 3 stone`);
        await tp(A, 0, dim);
      }
      await tp(B, FAR, dim); await sleep(500); await spawnMobs(dim, 0, mob);
      const before = await alive(dim);
      await cmd('kill Alpha'); await sleep(500);
      eq('смерть: мобы убраны', [before, await alive(dim)], [5, 0]);
      A.respawn(); await sleep(1000);
      await tp(B, 0, dim); await sleep(1000); await spawnMobs(dim, 0, mob); await tp(B, FAR, dim); await sleep(400);
      await tp(A, 0, dim); await sleep(2500);
      eq('возврат к месту смерти ничего не чистит', await alive(dim), 5);
      await leave(A);
      eq('выход: мобы убраны', await count(dim), 0);
      eq('удерживаемый чанк отпущен', await forced(dim), false);
      await purge(); await tp(B, FAR, dim); await join_(A);
    });
  }

  await test('Мгновенное возрождение вдали', async () => {
    await cmd('gamerule immediate_respawn true'); A.autoRespawn = true;
    await tp(A, 0); await tp(B, FAR); await sleep(2500); await spawnMobs();
    await cmd('kill Alpha'); await sleep(1300);
    eq('мобы убраны', await count(), 0);
    A.autoRespawn = false; await cmd('gamerule immediate_respawn false'); await purge();
  });

  await test('Кого датапак не трогает', async () => {
    await tp(A, 0); await tp(B, 8); await sleep(2500); await spawnMobs();
    await leave(A);
    eq('рядом живой игрок: мобы остаются', await alive(), 5);
    await purge(); await tp(B, FAR); await join_(A); await tp(A, 0); await sleep(1500);
    const kept = {
      name: 'zombie 5 -60 5 {CustomName:"x",', persistent: 'zombie 5 -60 5 {PersistenceRequired:1b,', noai: 'zombie 5 -60 5 {NoAI:1b,',
      invulnerable: 'zombie 5 -60 5 {Invulnerable:1b,', leash: 'zombie -7 -60 -7 {leash:[I;-7,-59,-9],', cure: 'zombie_villager 3 -60 -7 {ConversionTime:4000,',
      trader: 'zombie_villager 4 -60 -9 {Xp:10,', wither: 'wither 9 -60 -9 {Invul:2000,', evoker: 'vindicator -9 -60 9 {',
      far: 'zombie 27 -60 0 {',
    };
    await cmd('setblock -7 -59 -9 oak_fence');
    for (const [tag, nbt] of Object.entries(kept)) await cmd(`summon ${nbt}Tags:["${tag}"]}`);
    await cmd('summon zombie 5 -60 5 {Tags:["tagged","qr_keep"]}');
    await cmd('summon oak_boat 7 -60 7 {Passengers:[{id:"minecraft:zombie",Tags:["boat"]}]}');
    await cmd('summon zombie 21 -60 0 {Tags:["near"]}');
    const removed = ['zombie_villager', 'parched', 'creeper', 'frostbite'].filter((mob) => entities['minecraft:' + mob]);
    for (const mob of removed) await cmd(`summon ${mob} 6 -60 -9 {Tags:["${mob}"]}`);
    await sleep(200); await cmd('kill Alpha'); await sleep(500);
    for (const tag of [...Object.keys(kept), 'tagged', 'boat']) eq(tag + ' остаётся', await alive('overworld', tag), 1);
    for (const mob of [...removed, 'near']) eq(mob + ' убран', await alive('overworld', mob), 0);
    await purge(); await cmd('kill @e[type=!player]'); A.respawn(); await sleep(1500); await purge();
  });

  await test('Наблюдатель', async () => {
    await tp(A, 0); await tp(B, FAR); await sleep(2500); await cmd('gamemode spectator Alpha'); await sleep(700); await spawnMobs();
    await leave(A);
    eq('выход не чистит', await count(), 5);
    await tp(B, FAR); await join_(A);
    eq('вход не чистит', await alive(), 5);
    await purge(); await cmd('gamemode creative Alpha');
  });

  await test('Один вышел, другой зашёл одновременно', async () => {
    await leave(B); await tp(A, 0); await sleep(1500); await spawnMobs();
    const left = A.leave(); await B.join(); await left; await online(A, false); await sleep(1300);
    eq('мобы вокруг вышедшего убраны', await count(), 0);
    await purge(); await tp(B, FAR); await join_(A);
  });

  await test('Перезапуск сервера', async () => {
    await tp(A, 0); await tp(B, FAR); await sleep(700); await spawnMobs();
    const before = await alive(); await stop(); await start(); await sleep(500);
    await join_(A);
    eq('мобы убраны', [before, await alive()], [5, 0]);
    await join_(B); await tp(A, 0); await sleep(700);
    await A.leave(); await online(A, false); await stop(); await start(); await sleep(2500);
    eq('остановка посреди чистки не оставляет загруженных чанков', await forced(), false);
  });
} catch (e) {
  failed++;
  console.log(e.stack);
} finally {
  if (server?.exitCode === null) await stop();
}
const errors = log.split('\n').filter((l) => /quiet_relog/.test(l));
eq('в логе нет ошибок датапака', errors, []);
console.log(`\nУспешно: ${passed}, ошибок: ${failed}`);
process.exit(failed ? 1 : 0);
