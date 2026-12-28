#!/bin/bash
# the yard of the McCormicks at full size: Sean, the quiet one, Aatami, and all of them
cd "$(dirname "$0")"; mkdir -p fully; export NIGHT=1 PLACE=yard THREADS=4 PART=far CARD=none
for v in ydoor yardw yhatch ygate; do [ -f fully/$v.ok ] && continue; nice ../bv/bin/python plate.py fully 28 $([ $v = yardw ] && echo 2.1 || echo 2.7) $v 2>&1 | grep "Error\|^shot"; touch fully/$v.ok; echo $v done; done
echo ALL DONE
