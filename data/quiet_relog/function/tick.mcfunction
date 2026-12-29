# A player not seen on the previous tick has just joined
execute as @a unless score @s qr_seen = #now qr_seen run function quiet_relog:join
scoreboard players add #now qr_seen 1
scoreboard players operation @a qr_seen = #now qr_seen

execute store result score #count qr_seen if entity @a
execute if score #count qr_seen < #online qr_seen run function quiet_relog:left
scoreboard players operation #online qr_seen = #count qr_seen
execute if score #hold qr_wait matches 1.. run function quiet_relog:hold
execute if score #count qr_seen matches 0 run return 0

execute as @a[scores={qr_dead=1..}] run function quiet_relog:death
execute as @a[scores={qr_wait=1..}] at @s run function quiet_relog:retry
execute as @a[scores={qr_follow=1..}] at @s run function quiet_relog:follow
scoreboard players add #clock qr_uid 1
execute if score #clock qr_uid matches 10.. run function quiet_relog:sample
