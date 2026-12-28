#!/bin/bash
# the courtyard of Torkkelinmäki at full size
cd "$(dirname "$0")"; export PLACE=court NIGHT=1 THREADS=${THREADS:-4}; mkdir -p fullc
for v in gate yarda courtw env envw; do [ -f fullc/$v.ok ] && continue; PART=far nice ../bv/bin/python plate.py fullc 28 $([ $v = courtw -o $v = envw ] && echo 2.1 || echo 2.7) $v 2>&1 | grep "Error\|^shot"; touch fullc/$v.ok; done
