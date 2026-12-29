data modify storage quiet_relog:state online append value {}
data modify storage quiet_relog:state online[-1].dim set from entity @s Dimension
