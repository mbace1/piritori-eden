#!/bin/bash
# the night square at full size, every view and its near card
cd "$(dirname "$0")"; mkdir -p fulln; export NIGHT=1 THREADS=2
for v in esa aat wide; do
  [ -f fulln/$v.ok ] && continue
  PART=far CARD=$([ $v = aat ] && echo M-pole || echo fence) nice ../bv/bin/python plate.py fulln 24 $([ $v = wide ] && echo 2.1 || echo 2.7) $v
  PART=near CARD=$([ $v = aat ] && echo M-pole || echo fence) nice ../bv/bin/python plate.py fulln 24 $([ $v = wide ] && echo 2.1 || echo 2.7) $v
  touch fulln/$v.ok; echo $v done
done
# and by day: Kello's bench, and the trams behind Aatami
unset NIGHT; mkdir -p full
for v in bench kaat benchw; do
  [ -f full/$v.ok ] && continue; K=$([ $v = benchw ] && echo 2.1 || echo 2.7)
  if [ $v = kaat ]; then PART=far CARD=M-pole nice ../bv/bin/python plate.py full 24 $K $v; PART=near CARD=M-pole nice ../bv/bin/python plate.py full 24 $K $v; else PART=far CARD=none nice ../bv/bin/python plate.py full 24 $K $v; fi
  touch full/$v.ok; echo $v done
done
export PLACE=karhu; mkdir -p fullk
for v in bear pink linja bearw; do
  [ -f fullk/$v.ok ] && continue
  PART=far CARD=none nice ../bv/bin/python plate.py fullk 24 $([ $v = bearw ] && echo 2.1 || echo 2.7) $v; touch fullk/$v.ok; echo $v done
done
