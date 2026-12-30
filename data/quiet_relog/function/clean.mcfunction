tag @s[type=player] add qr_origin
execute as @e[type=#quiet_relog:hostiles,distance=..24,tag=!qr_keep] at @s unless entity @e[type=player,distance=..32,tag=!qr_origin,gamemode=!spectator] run function quiet_relog:remove
tag @s[type=player] remove qr_origin
