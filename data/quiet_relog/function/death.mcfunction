scoreboard players reset @s qr_dead
data modify storage quiet_relog:state death set from entity @s LastDeathLocation
data modify storage quiet_relog:state entry set value {}
data modify storage quiet_relog:state entry.dim set from storage quiet_relog:state death.dimension
data modify storage quiet_relog:state entry.pos set from storage quiet_relog:state death.pos
function quiet_relog:entry
function quiet_relog:sweep_at with storage quiet_relog:state entry
