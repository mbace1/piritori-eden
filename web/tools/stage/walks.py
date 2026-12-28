# walks.py [stages folder] : who goes by in which place, and where. a and b are two points on the ground, in the place's own metres
# (`off` seconds into the walk when the player arrives, `gap` seconds with nobody). bake.py asks for the same table.
import json,os,sys
W=lambda who,a,b,off,gap:dict(who=who.split(),a=a,b=b,off=off,gap=gap)
PIRI=[W('umbrella paper old',[-4.2,-12.5,0],[-4.6,9.5,0],4.5,7),W('hood beanie',[-30,-11.6,.12],[6,-11.6,.12],9,9)]
KARHU=[W('old hood umbrella',[-62,2,0],[-44,33,0],9,8)]
HAKA=[W('umbrella old paper',[-13,18,0],[13,16.5,0],3.5,6),W('beanie hood',[14,25,0],[-14,24,0],6,8)]
STOP=[W('beanie umbrella',[-30,8.8,.1],[7,8.8,.1],13,9)]
WALKS={'piritori':(PIRI,None),'piritori-night':([W('paper hood umbrella',[-4.2,-12.5,0],[-4.6,9.5,0],5.5,11),PIRI[1]],[.50,.47,.56]),'karhupuisto':(KARHU,None),'karhupuisto-night':(KARHU,[.42,.44,.56]),'hakaniemi':(HAKA,None),'hakaniemi-night':(HAKA,[.50,.47,.56]),'helsinginkatu-day':(STOP,None),'helsinginkatu':(STOP,[.50,.47,.56])}
def add(place,spec):
    w=WALKS.get(place)
    if w:
        spec['walk']=w[0]
        if w[1]:spec['folk']=w[1]
    return spec
if __name__=='__main__':
    d=sys.argv[1]
    for p in WALKS:f=f'{d}/{p}/stage.json';raw=open(f).read();s=add(p,json.loads(raw));open(f,'w').write(json.dumps(s,indent=1) if '\n' in raw.strip() else json.dumps(s))
