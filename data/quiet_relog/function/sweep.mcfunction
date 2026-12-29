execute if loaded ~ ~ ~ run return run function quiet_relog:clean
# The game unloads the area right after a logout. One forced chunk keeps 5x5 chunks accessible for a second
execute store success storage quiet_relog:state entry.own byte 1 run forceload add ~ ~
data modify storage quiet_relog:state held append from storage quiet_relog:state entry
scoreboard players set #hold qr_wait 20
