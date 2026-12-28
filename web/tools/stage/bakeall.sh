cd "$(dirname "$0")"; O=${1:-../../../art/v3/stages}
one(){ until [ -e fullp/$1/$3.ok ] && [ -e fullp/$1/$4.ok ]; do sleep 8; done; case $1 in *night) export NIGHT=1;; *) unset NIGHT;; esac; nice ./py.sh bake.py fullp/$1 $O/$2 2>&1 | tail -1; }
one haka-night hakaniemi-night haka hakaw; one suvi-night suvilahti-night suvi suviw; one karhu-night karhupuisto-night bear bearw; one court-day courtyard-day gate courtw
one yard-day yard-day ydoor yardw; one court-night courtyard-night gate courtw; one brahe-day helsinginkatu-day runner stopw; one quay-day quay-day quay quayw; echo ALLBAKED
