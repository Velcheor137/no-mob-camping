$function quiet_relog:again with storage quiet_relog:state joins.p$(id)
$execute if score @s qr_wait matches 1 run data remove storage quiet_relog:state joins.p$(id)
