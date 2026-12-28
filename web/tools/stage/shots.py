# How a phone held upright sees a person: near the camera and to one side, the place wide and readable behind them.
# python shots.py art/v3/stages/<place> …   rewrites the marks and shots of stage.json; bake.py ends with it.
import json,math,sys,os
#        view: person: (metres away, degrees right of the lens, where on the glass, lens)
STAND={'bear':{'buyer':(3.2,6.5,.66,1.12)},'pink':{'watcher':(3.2,-5,.36,1.12),'dogowner':(3.45,4,.62,1.12)},'linja':{'aatami':(3.2,5,.62,1.12)},
  'bench':{'kello':(3.2,-6,.34,1.12)},'kaat':{'aatami':(3.2,4,.60,1.12)},'aat':{'aatami':(3.2,4,.60,1.12)},
  'bar':{'toko':(2.75,7,.60,1.12)},'guest':{'aatami':(2.2,-4,.42,1.06)},
  'teller':{'anne':(2.8,6.5,.60,1.12),'clerk':(2.8,6.5,.60,1.12)},'client':{'aatami':(2.35,3,.56,1.06)},'queue':{'leena':(3.1,-5,.40,1.12)},'hall':{'aatami':(3.1,5,.62,1.12)},
  'runner':{'runner':(2.75,1.5,.54,1.12)},'rail':{'aatami':(3.1,-6,.38,1.12)},
  'mei':{'meilan':(3.0,4,.60,1.12)},'curb':{'aatami':(3.1,-4,.38,1.12)},
  'ydoor':{'sean':(3.1,3,.58,1.12)},'yhatch':{'muscle':(3.1,5,.60,1.12)},'ygate':{'aatami':(3.1,-7,.36,1.12)},
  'quaya':{'aatami':(3.65,4,.62,1.12)},
  'yarda':{'aatami':(3.1,5,.62,1.12)},
  'jwin':{'jaska':(3.78,3,.46,1.34)},'jdoor':{'aatami':(3.72,-2,.52,1.32)}}
def stand(folder):
    p=folder.rstrip('/')+'/stage.json';d=json.load(open(p))
    for n,who in STAND.items():
        v=d['views'].get(n)
        if not v:continue
        v['marks'].update({k:[round(v['at'][0]+math.sin(math.radians(v['bearing']+a))*m,2),round(v['at'][1]+math.cos(math.radians(v['bearing']+a))*m,2),v['marks'].get(k,[0,0,0])[2]] for k,(m,a,_,_) in who.items()})
        lens=next(iter(who.values()))[3];x={k:q[2] for k,q in who.items()}
        v['shots']=dict(whole=d['shots']['whole'],pair=d['shots']['pair'],talk=dict(z=.07,lens=lens+.05,blur=.32,air=.27 if n in('bar','teller') else .19,across=x),listen=dict(z=0,lens=lens-.1,blur=.2,air=.34 if n in('bar','teller') else .24,across=x))
    json.dump(d,open(p,'w'),indent=1)
if __name__=='__main__':[stand(f) for f in sys.argv[1:]]
