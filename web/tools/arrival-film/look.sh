#!/bin/bash
# look.sh out scale spp shot,shape,frames ...  : render, finish, contact
cd $(dirname $0); o=$1;sc=$2;n=$3;shift 3
for a in "$@"; do IFS=, read s h f <<< "$a"; ../bv/bin/python film.py $s $h $sc $n $f $o 2>&1 | grep -E "^(window|comes|steps|sign|watched) |Error:|Traceback|File .*cine"; ../bv/bin/python finish.py $o/$s-$h $o/out-$s-$h 2>&1 | tail -1; done
