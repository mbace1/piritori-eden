#!/bin/bash
# the bank at full size: by day with the counter as a layer of its own, in the evening the hall and its rope
cd "$(dirname "$0")"; mkdir -p fullb; export NIGHT=1 PLACE=bank
one(){ [ -f fullb/$1.ok ] && return; K=$2; for p in $3; do PART=$p CARD=$4 nice ../bv/bin/python plate.py fullb 28 $K $1 2>&1 | grep "Error\|^shot"; done; touch fullb/$1.ok; echo $1 done; }
export THREADS=2
( export DAY=1; one teller 2.7 "far near" counter; one client 2.7 "far near" counter; one bankw 2.1 "far near" counter ) &
( one queue 2.7 far none; one hall 2.7 "far near" ropes; one queuew 2.1 far none ) &
wait; echo ALL DONE
