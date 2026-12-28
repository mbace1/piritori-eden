#!/bin/bash
# the tram stop on Helsinginkatu at full size: the runner, Aatami, and both
cd "$(dirname "$0")"; mkdir -p fullh; export NIGHT=1 PLACE=brahe THREADS=3 PART=far CARD=none
for v in stopw runner rail; do [ -f fullh/$v.ok ] && continue; nice ../bv/bin/python plate.py fullh 28 $([ $v = stopw ] && echo 2.1 || echo 2.7) $v 2>&1 | grep "Error\|^shot"; touch fullh/$v.ok; echo $v done; done
echo ALL DONE
