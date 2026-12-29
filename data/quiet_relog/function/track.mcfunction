execute if dimension minecraft:overworld run data modify storage quiet_relog:state online append value {dim:"minecraft:overworld"}
execute if dimension minecraft:the_nether run data modify storage quiet_relog:state online append value {dim:"minecraft:the_nether"}
execute if dimension minecraft:the_end run data modify storage quiet_relog:state online append value {dim:"minecraft:the_end"}
execute unless dimension minecraft:overworld unless dimension minecraft:the_nether unless dimension minecraft:the_end run function quiet_relog:track_custom
data modify storage quiet_relog:state online[-1].pos set from entity @s Pos
execute store result storage quiet_relog:state online[-1].id int 1 run scoreboard players get @s qr_uid
execute if score @s qr_back matches 1.. run function quiet_relog:back
