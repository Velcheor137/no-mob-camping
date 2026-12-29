scoreboard objectives add qr_uid dummy
scoreboard objectives add qr_seen dummy
scoreboard objectives add qr_dead deathCount
scoreboard objectives add qr_wait dummy
scoreboard objectives add qr_back dummy
scoreboard objectives add qr_follow dummy
scoreboard players add #next qr_uid 0
scoreboard players add #now qr_seen 0
scoreboard players add #online qr_seen 0
scoreboard players set #4 qr_wait 4

# Leftovers of version 2.0
scoreboard objectives remove qr_exit
data remove storage quiet_relog:state last
