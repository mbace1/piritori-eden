#!/bin/bash
# the Jade Lantern at full size: her, him, and both
cd "$(dirname "$0")"; mkdir -p fullj; export PLACE=jade THREADS=4 PART=far CARD=none
for v in jadew mei curb; do [ -f fullj/$v.ok ] && continue; nice ../bv/bin/python plate.py fullj 28 $([ $v = jadew ] && echo 2.1 || echo 2.7) $v 2>&1 | grep "Error\|^shot"; touch fullj/$v.ok; echo $v done; done
echo ALL DONE
