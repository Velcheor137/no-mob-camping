# Positions are needed only to know where a player left. One NBT read per player and no macros: both are expensive
scoreboard players set #clock qr_uid 0
data modify storage quiet_relog:state online set value []
execute as @e[type=player,gamemode=!spectator] at @s run function quiet_relog:track
