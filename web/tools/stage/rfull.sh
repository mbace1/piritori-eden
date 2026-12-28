#!/bin/bash
# Jaska's room at full size, day 2 by day and day 7 by night: the room without the table, and the table alone (a card in front of him)
cd "$(dirname "$0")"; export PLACE=room THREADS=${THREADS:-3} CARD=city,church_,hall_,wheel_,table,tools
for t in day night; do [ $t = night ] && export NIGHT=1; o=fullr-$t; mkdir -p $o
for v in jwin jaskaw jdoor; do for p in far near; do [ -f $o/$v-$p.ok ] && continue; PART=$p nice ../bv/bin/python plate.py $o 28 $([ $v = jaskaw ] && echo 2.1 || echo 2.7) $v 2>&1 | grep "Error\|^shot"; touch $o/$v-$p.ok; echo $t $v $p done; done; done
for v in $([ $t = night ] && echo jpas jpasw || echo jcorner jcornerw); do [ -f $o/$v.ok ] && continue; CARD=none PART=far nice ../bv/bin/python plate.py $o 28 $([ ${v: -1} = w ] && echo 2.1 || echo 2.7) $v 2>&1 | grep "Error\|^shot"; touch $o/$v.ok; echo $t $v done; done
done
echo ALL DONE
