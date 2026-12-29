#!/bin/bash
# the three spots on the way at full size: under (one light, day and night), van and vent (night and day)
cd "$(dirname "$0")"; mkdir -p fulla; export THREADS=${THREADS:-3} PART=far
for t in under:1 van:1 vent:1 van:0 vent:0; do p=${t%:*}; n=${t#*:}; [ $n = 1 ] && { export NIGHT=1; T=night; } || { unset NIGHT; T=day; }; mkdir -p fulla/$p-$T
for v in $p ${p}w; do [ -f fulla/$p-$T/$v.ok ] && continue; PLACE=$p nice ../bv/bin/python plate.py fulla/$p-$T 28 $([ $v = $p ] && echo 2.7 || echo 2.1) $v 2>&1 | grep "Error\|^shot"; touch fulla/$p-$T/$v.ok; done; cp px/mats-$p.json px/mats-$p-$T.json; done; echo ALL DONE
