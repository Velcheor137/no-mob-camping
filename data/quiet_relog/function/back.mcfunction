scoreboard players remove @s qr_back 10
execute store result storage quiet_relog:state key.id int 1 run scoreboard players get @s qr_uid
function quiet_relog:back_id with storage quiet_relog:state key
