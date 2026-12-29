$execute if entity @a[scores={qr_uid=$(id)}] run return 0
$data remove storage quiet_relog:state online[{id:$(id)}]
data modify storage quiet_relog:state entry set from storage quiet_relog:state check[0]
function quiet_relog:entry
function quiet_relog:sweep_at with storage quiet_relog:state entry
