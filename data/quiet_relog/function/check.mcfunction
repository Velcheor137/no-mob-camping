function quiet_relog:offline with storage quiet_relog:state check[0]
data remove storage quiet_relog:state check[0]
execute if data storage quiet_relog:state check[0] run function quiet_relog:check
