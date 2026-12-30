execute unless score @s qr_uid matches 1.. store result score @s qr_uid run scoreboard players add #next qr_uid 1
# Someone may have left on the same tick: force the logout check and the position sample
scoreboard players set #online qr_seen 2147483647
scoreboard players set #clock qr_uid 10
