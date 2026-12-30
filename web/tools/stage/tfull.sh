#!/bin/bash
# Toko's bar at full size: the room, and the counter with its stools alone (a card in front of him).  PY=<python with bpy>  FILM_KIT=web/tools/arrival-film
cd "$(dirname "$0")"; export PLACE=ramen CARD=counter THREADS=${THREADS:-4}; o=${1:-fullt}; mkdir -p $o
for v in bar guest barw; do for p in far near; do [ -f $o/$v-$p.ok ] && continue; PART=$p nice ${PY:-python3} plate.py $o 28 $([ $v = barw ] && echo 2.1 || echo 2.7) $v 2>&1 | grep "Error\|^shot" | tee /dev/stderr | grep -q "^shot" && touch $o/$v-$p.ok; done; done; echo ALL DONE
