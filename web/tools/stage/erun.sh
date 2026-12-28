#!/bin/bash
cd "$(dirname "$0")"; PYTHONPATH=../cine THREADS=${1:-2} nice ../bv/bin/python eras.py er 10 1 $(seq -s, 0 4 159),0:160 2>&1 | grep --line-buffered "shot\|rror"
