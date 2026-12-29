execute store result storage quiet_relog:state key.id int 1 run scoreboard players get @s qr_uid
execute if score @s qr_wait matches 41 run function quiet_relog:again_join with storage quiet_relog:state key
execute if score @s qr_wait matches 36 run function quiet_relog:again_join with storage quiet_relog:state key
execute if score @s qr_wait matches 31 run function quiet_relog:again_join with storage quiet_relog:state key
execute if score @s qr_wait matches 21 run function quiet_relog:again_join with storage quiet_relog:state key
execute if score @s qr_wait matches 1 run function quiet_relog:again_join with storage quiet_relog:state key
scoreboard players remove @s qr_wait 1
