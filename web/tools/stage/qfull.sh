#!/bin/bash
# the container quay at Sörnäinen at full size, once with the masts lit and once with them out
cd "$(dirname "$0")"; export PLACE=quay NIGHT=1 THREADS=${THREADS:-4} PART=far
for v in quay quaya quayw; do for o in "" 1; do d=fullq${o:+-off}; mkdir -p $d; [ -f $d/$v.ok ] && continue; OFF=$o nice ../bv/bin/python plate.py $d 28 $([ $v = quayw ] && echo 2.1 || echo 2.7) $v 2>&1 | grep "Error:\|^shot"; touch $d/$v.ok; done; done
