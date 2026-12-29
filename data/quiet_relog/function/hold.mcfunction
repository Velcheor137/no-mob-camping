scoreboard players remove #hold qr_wait 1
scoreboard players operation #step qr_wait = #hold qr_wait
scoreboard players operation #step qr_wait %= #4 qr_wait
execute unless score #step qr_wait matches 0 run return 0
data modify storage quiet_relog:state check set from storage quiet_relog:state held
execute if data storage quiet_relog:state check[0] run function quiet_relog:hold_next
execute if score #hold qr_wait matches 0 run data remove storage quiet_relog:state held
