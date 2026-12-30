scoreboard objectives add qr_uid dummy
scoreboard objectives add qr_seen dummy
scoreboard objectives add qr_dead deathCount
scoreboard objectives add qr_wait dummy
scoreboard players add #next qr_uid 0
scoreboard players add #now qr_seen 0
scoreboard players add #online qr_seen 0
scoreboard players set #4 qr_wait 4

# Leftovers of older versions
scoreboard objectives remove qr_exit
scoreboard objectives remove qr_back
scoreboard objectives remove qr_follow
data remove storage quiet_relog:state last
data remove storage quiet_relog:state joins
data remove storage quiet_relog:state deaths
data remove storage quiet_relog:state key
