data modify storage quiet_relog:state check set from storage quiet_relog:state online
execute if data storage quiet_relog:state check[0] run function quiet_relog:check
