execute on passengers run return 0
execute on vehicle run return 0
data modify storage quiet_relog:state mob set from entity @s
execute if data storage quiet_relog:state mob.CustomName run return 0
execute if data storage quiet_relog:state mob.leash run return 0
execute if data storage quiet_relog:state mob{PersistenceRequired:1b} run return 0
execute if data storage quiet_relog:state mob{NoAI:1b} run return 0
execute if data storage quiet_relog:state mob{Invulnerable:1b} run return 0
# Zombie villagers that vanilla never despawns: being cured or with trading experience
execute if entity @s[type=zombie_villager] unless data storage quiet_relog:state mob{ConversionTime:-1,Xp:0} run return 0
tp @s ~ -500 ~
