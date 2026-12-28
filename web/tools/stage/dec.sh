#!/bin/bash
# draw what is rendered, keep the drawings, and cut the film.  dec.sh [step]
cd "$(dirname "$0")"; mkdir -p ed
./py.sh - "$@" <<'P'
import os,glob,cv2,re
from style import draw
for p in sorted(glob.glob('er/*.exr')):
    n=p[3:6]
    if os.path.exists(f'ed/{n}.png'):continue
    g=(draw(p,mats='mats-eras',ex=1.9,line=1.05)[...,::-1]*255+.5).astype('u1');cv2.imwrite(f'ed/{n}.png',g[:g.shape[0]//2*2,:g.shape[1]//2*2])
P
