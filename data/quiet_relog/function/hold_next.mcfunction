data modify storage quiet_relog:state entry set from storage quiet_relog:state check[0]
function quiet_relog:hold_at with storage quiet_relog:state entry
data remove storage quiet_relog:state check[0]
execute if data storage quiet_relog:state check[0] run function quiet_relog:hold_next
