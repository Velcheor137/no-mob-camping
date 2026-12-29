execute store result storage quiet_relog:state key.id int 1 run scoreboard players get @s qr_uid
execute if score @s qr_follow matches 10 run function quiet_relog:again_death with storage quiet_relog:state key
execute if score @s qr_follow matches 1 run function quiet_relog:again_death with storage quiet_relog:state key
scoreboard players remove @s qr_follow 1
