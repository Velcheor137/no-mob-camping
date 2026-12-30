// Минимальный клиент протокола Minecraft (offline-режим) для тестов датапака
import net from 'node:net';
import { createHash } from 'node:crypto';

const varint = (n) => {
  const out = [];
  n >>>= 0;
  do { out.push((n & 0x7f) | (n > 0x7f ? 0x80 : 0)); n >>>= 7; } while (n);
  return Buffer.from(out);
};
const string = (s) => { const b = Buffer.from(s); return Buffer.concat([varint(b.length), b]); };
const number = (method, size, v) => { const b = Buffer.alloc(size); b[method](v); return b; };
const float = (v) => number('writeFloatBE', 4, v);
const double = (v) => number('writeDoubleBE', 8, v);

class Reader {
  constructor(buf) { this.buf = buf; this.pos = 0; }
  take(n) { this.pos += n; return this.buf.subarray(this.pos - n, this.pos); }
  varint() { let r = 0, s = 0, b; do { b = this.take(1)[0]; r |= (b & 0x7f) << s; s += 7; } while (b & 0x80); return r; }
  float() { return this.take(4).readFloatBE(); }
  double() { return this.take(8).readDoubleBE(); }
}

export class Client {
  /** packets — отчёт packets.json генератора данных, protocol — номер версии протокола */
  constructor(name, port, packets, protocol) {
    Object.assign(this, { name, port, packets, protocol, autoRespawn: false });
    this.names = {};
    for (const state of ['login', 'configuration', 'play']) {
      this.names[state] = Object.fromEntries(Object.entries(packets[state].clientbound).map(([k, v]) => [v.protocol_id, k.slice(10)]));
    }
  }

  send(name, ...parts) {
    const body = Buffer.concat([varint(this.packets[this.state].serverbound['minecraft:' + name].protocol_id), ...parts]);
    this.socket.write(Buffer.concat([varint(body.length), body]));
  }

  join() {
    return new Promise((resolve, reject) => {
      this.state = 'handshake';
      let pending = Buffer.alloc(0);
      this.onJoined = resolve;
      this.onRefused = reject;
      this.socket = net.connect(this.port, '127.0.0.1', () => {
        this.send('intention', varint(this.protocol), string('localhost'), number('writeUInt16BE', 2, this.port), varint(2));
        this.state = 'login';
        this.send('hello', string(this.name), createHash('md5').update('OfflinePlayer:' + this.name).digest());
      });
      this.closed = new Promise((r) => this.socket.on('close', r));
      this.socket.on('error', reject);
      this.socket.on('data', (data) => {
        pending = Buffer.concat([pending, data]);
        for (;;) {
          const r = new Reader(pending);
          let len;
          try { len = r.varint(); } catch { return; }
          if (Number.isNaN(len) || pending.length < r.pos + len) return;
          const packet = new Reader(r.take(len));
          pending = pending.subarray(r.pos);
          this.handle(this.names[this.state][packet.varint()], packet);
        }
      });
    });
  }

  handle(name, p) {
    switch (this.state + ':' + name) {
      case 'login:login_finished': this.send('login_acknowledged'); this.state = 'configuration'; break;
      case 'configuration:select_known_packs': this.send('select_known_packs', p.buf.subarray(p.pos)); break;
      case 'configuration:finish_configuration': this.send('finish_configuration'); this.state = 'play'; break;
      case 'configuration:keep_alive':
      case 'play:keep_alive': this.send('keep_alive', p.take(8)); break;
      case 'configuration:ping':
      case 'play:ping': this.send('pong', p.take(4)); break;
      case 'play:player_position': {
        const id = p.varint();
        const position = [p.double(), p.double(), p.double()];
        p.take(24);
        this.send('accept_teleportation', varint(id), ...position.map((v) => double(v)), float(p.float()), float(p.float()));
        this.send('player_loaded');
        this.onJoined();
        break;
      }
      case 'play:set_health': if (p.float() === 0 && this.autoRespawn) this.respawn(); break;
      case 'login:login_disconnect':
      case 'configuration:disconnect':
      case 'play:disconnect': this.onRefused(new Error(this.name + ': сервер отключил клиента')); break;
    }
  }

  respawn() { this.send('client_command', varint(0)); }
  leave() { this.socket.end(); return this.closed; }
}
