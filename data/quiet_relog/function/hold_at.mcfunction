$execute in $(dim) positioned $(x) $(y) $(z) if loaded ~ ~ ~ run function quiet_relog:clean
# Chunks that were already forced by someone else have own:0b and stay forced
$execute if score #hold qr_wait matches 0 if data storage quiet_relog:state entry{own:1b} in $(dim) positioned $(x) $(y) $(z) run forceload remove ~ ~
