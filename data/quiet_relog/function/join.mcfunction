execute unless score @s qr_uid matches 1.. store result score @s qr_uid run scoreboard players add #next qr_uid 1
scoreboard players reset @s qr_wait
scoreboard players reset @s qr_follow
# Someone may have left on the same tick: force the logout check and the position sample
scoreboard players set #online qr_seen 2147483647
scoreboard players set #clock qr_uid 10
execute if entity @s[gamemode=spectator] run return 0
execute if entity @s[nbt={Health:0.0f}] run return 0
scoreboard players set @s qr_wait 41
data modify storage quiet_relog:state entry set value {}
data modify storage quiet_relog:state entry.dim set from entity @s Dimension
data modify storage quiet_relog:state entry.pos set from entity @s Pos
function quiet_relog:entry
execute store result storage quiet_relog:state key.id int 1 run scoreboard players get @s qr_uid
data modify storage quiet_relog:state key.list set value "joins"
function quiet_relog:save with storage quiet_relog:state key
