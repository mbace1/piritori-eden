# The drawn arrival (drawn.cjs) cut together: the films, their stills and the register.   python drawn-cut.py <repo> <dir with tall-window.mkv ...> [crf]
import sys,subprocess,json,hashlib,os
R,src=sys.argv[1:3];crf=sys.argv[3] if len(sys.argv)>3 else '27';out=R+'/art/v3/story/'
ORDER=[('window',104),('comes',108),('steps',140),('sign',96),('watched',60),('sees',96)];STILL={'window':60,'comes':96,'steps':70,'sign':20,'watched':30,'sees':40}
# the lamp gives up once, where the sound does (arrival-sound.js): t, until, how much light is left. One dark and two shivers, because a whole picture that
# blinks more than three times in a second is dangerous for some eyes.
FL=((2.38,2.46,.88),(2.58,3.04,.10),(3.25,3.33,.88))
lamp='+'.join(f'between(t,{a},{b-.001})*{1-v}' for a,b,v in FL);dim=f"split[p][q];[q]colorchannelmixer=rr=.34:gg=.36:bb=.52[n];[p][n]blend=all_expr='A+(B-A)*({lamp.replace('between(t','between(T')})'"
run=lambda a:subprocess.run(['ffmpeg','-v','error','-y',*a],check=True);sha=lambda p:hashlib.sha256(open(out+p,'rb').read()).hexdigest();j=json.load(open(out+'story.json'))
for s in('tall','wide'):
    ins=sum((['-i',f'{src}/{s}-{k}.mkv'] for k,_ in ORDER),[]);g=';'.join(f"[{i}]format=gbrp,setpts=PTS-STARTPTS{','+dim if k=='sign' else ''}[v{i}]" for i,(k,_) in enumerate(ORDER)).replace('[p]','[p]').replace('[q]','[q]')
    f=f'arrival-{s}.mp4';run([*ins,'-filter_complex',g+';'+''.join(f'[v{i}]' for i in range(6))+'concat=n=6,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o]','-map','[o]','-an','-r','24','-c:v','libx264','-profile:v','high','-preset','slow','-tune','animation','-crf',crf,'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',out+f])
    j['films']['arrival'][s].update(file=f,sha256=sha(f))
    for k,_ in ORDER:
        p=f'arrival-{k}-{s}.jpg';run(['-i',f'{src}/{s}-{k}.mkv','-vf',f"select=eq(n\\,{STILL[k]})",'-frames:v','1','-q:v','4','-update','1',out+p]);j['pictures'].setdefault(f'arrival-{k}',{})[s]=dict(file=p,sha256=sha(p))
    print(s,os.path.getsize(out+f)//1024,'KB')
j['made']='web/tools/arrival-film/drawn.cjs and drawn-cut.py: the live places and people of the game (js/v3/stage.js), taken frame by frame'
json.dump(j,open(out+'story.json','w'),indent=1)
