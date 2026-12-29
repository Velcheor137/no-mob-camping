scoreboard players reset @s qr_dead
scoreboard players reset @s qr_wait
scoreboard players reset @s qr_follow
data modify storage quiet_relog:state death set from entity @s LastDeathLocation
data modify storage quiet_relog:state entry set value {}
data modify storage quiet_relog:state entry.dim set from storage quiet_relog:state death.dimension
data modify storage quiet_relog:state entry.pos set from storage quiet_relog:state death.pos
function quiet_relog:entry
execute store result storage quiet_relog:state key.id int 1 run scoreboard players get @s qr_uid
data modify storage quiet_relog:state key.list set value "deaths"
function quiet_relog:save with storage quiet_relog:state key
scoreboard players set @s qr_back 6000
function quiet_relog:sweep_at with storage quiet_relog:state entry
