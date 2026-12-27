# cut.py <finished frames dir> <wide|tall> <out dir> [crf]: the film, its stills and the register.
import sys,os,json,hashlib,subprocess,re
H=os.path.dirname(os.path.abspath(__file__));src,shape,out=sys.argv[1:4];crf=sys.argv[4] if len(sys.argv)>4 else '24';FPS=24
LEN=eval('dict('+re.search(r'LEN=dict\((.*?)\)',open(H+'/film.py').read()).group(1)+')');W,Ht=(1280,720) if shape=='wide' else (720,1280)
ls=os.path.abspath(src)+f'/list-{shape}.txt';open(ls,'w').write(''.join(f"file '{os.path.abspath(src)}/out-{s}-{shape}/{f:04d}.png'\n" for s,n in LEN.items() for f in range(n)))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-r',str(FPS),'-i',ls,'-an','-vf',f'scale={W}:{Ht}:flags=lanczos,format=yuv420p','-c:v','libx264','-profile:v','high','-preset','veryslow','-tune','film','-crf',crf,'-g','48','-x264-params','aq-mode=3:aq-strength=1.1:deblock=-1,-1','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',f'{out}/arrival-{shape}.mp4'],check=True)
# What is shown where there is no film: one frame of each, and of the old man when he looks.
for name,shot,f in(('window','window',24),('comes','comes',84),('steps','steps',46),('sign','sign',90),('watched','watched',30),('sees','watched',104)):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{src}/out-{shot}-{shape}/{f:04d}.png','-vf',f'scale={W}:{Ht}:flags=lanczos','-q:v','4',f'{out}/arrival-{name}-{shape}.jpg'],check=True)
reg=out+'/story.json';j=json.load(open(reg)) if os.path.exists(reg) else {};j={k:j[k] for k in('status','films','pictures') if k in j};j['status']='on-trial';j.setdefault('films',{});j.setdefault('pictures',{})
sha=lambda f:hashlib.sha256(open(f'{out}/{f}','rb').read()).hexdigest();keep={'arrival-'+n for n in('window','comes','steps','sign','watched','sees')};j['pictures']={k:v for k,v in j['pictures'].items() if k in keep}
j['made']='web/tools/arrival-film: modelled in code, rendered in Blender (Cycles), finished in finish.py; the people are the game\'s own';j['films'].setdefault('arrival',{})[shape]=dict(file=f'arrival-{shape}.mp4',sha256=sha(f'arrival-{shape}.mp4'),seconds=round(sum(LEN.values())/FPS,3),cuts=LEN)
for n in sorted(keep):j['pictures'].setdefault(n,{})[shape]=dict(file=f'{n}-{shape}.jpg',sha256=sha(f'{n}-{shape}.jpg'))
json.dump(j,open(reg,'w'),indent=1);open(reg,'a').write('\n');print(shape,{f:round(os.path.getsize(f'{out}/{f}')/1e6,2) for f in sorted(os.listdir(out)) if shape in f})
