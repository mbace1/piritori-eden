# Toko for a telephone without the live place: the same drawing, waist up, in the pieces talk.js lays over one another
import cv2,json,numpy as np
A='../n20/film/art/v3/';F=json.load(open(A+'stages/people/toko/figure.json'));P=F['pieces'];W,H=F['w'],620;J=json.load(open(A+'talk/talk.json'));import os
os.makedirs(A+'talk/toko',exist_ok=True);box={}
for n,(x,y,w,h) in P.items():
    im=cv2.imread(f'{A}stages/people/toko/{n}.webp',-1);im=im[:H] if n=='body' else im;cv2.imwrite(f'{A}talk/toko/{n}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88]);box[n]=[round(x/W,4),round(y/H,4),round(im.shape[1]/W,4),round(im.shape[0]/H,4)]
J['faces']['toko']=dict(size=[W,H],neck=[round(F['neck'][0]/W,4),round(F['neck'][1]/H,4)],eyes=[round(F['neck'][0]/W,4),round((P['mouth1'][1]+60)/H,4)],source='art-src/concepts/people/toko-slomo-notext-v01.png',pieces=box)
json.dump(J,open(A+'talk/talk.json','w'),indent=1)
