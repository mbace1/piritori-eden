#!/bin/bash
# the places one arrives at, at full size: what the meetings' own sets do not have yet (the other half of the day, and two sets of their own)
cd "$(dirname "$0")"; export THREADS=${THREADS:-2}
go(){ P=$1; D=$2; shift 2; [ $D = night ] && export NIGHT=1 || unset NIGHT; mkdir -p fullp/$P-$D
for v in "$@"; do [ -f fullp/$P-$D/$v.ok ] && continue; case $v in *w) K=2.1;; *) K=2.7;; esac; PLACE=$P PART=far nice ../bv/bin/python plate.py fullp/$P-$D 28 $K $v 2>&1 | grep "Error\|^shot"; [ -f fullp/$P-$D/$v-far.exr ] && touch fullp/$P-$D/$v.ok; done; cp px/mats-$P.json px/mats-$P-$D.json; }
case $1 in
a) go haka day haka hakaw; go haka night haka hakaw; go karhu night bear bearw; export DIM=.12 SKY=3.2; go yard day ydoor yardw;;
b) go suvi day suvi suviw; go suvi night suvi suviw; EMPTY=1; export EMPTY; DIM=.12 SKY=1.3 go court day gate courtw; go court night gate courtw; export DIM=.3; go brahe day runner stopw; go quay day quay quayw;;
esac; echo done $1
