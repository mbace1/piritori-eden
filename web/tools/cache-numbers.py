# Which modules wear a number that some earlier version (any commit of main since SINCE, v4.131) wore with other bytes?
# A browser keeps what it has under a number, so a changed file must get a new one before a release:
# python3 web/tools/cache-numbers.py [--fix], in a clone with history. Repeat until STALE is 0 (a new number inside a file changes that file).
import subprocess,re,sys,os
W=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'));SINCE='b8443e7'
run=lambda *a:subprocess.run(a,cwd=W,capture_output=True).stdout.decode('utf8','replace')
rx=re.compile(r"([\w\-./]*\.(?:js|css|mjs))\?v=(\d+)")   # with or without ./ in front: index.html asks for js/v3/app.js
def where(f,ref):   # a test may quote index.html's own words
    t=os.path.normpath(os.path.join(os.path.dirname(f),ref)); u=os.path.normpath('web/'+ref)
    return u if not os.path.exists(f'{W}/{t}') and os.path.exists(f'{W}/{u}') else t
def refs_of(texts):
    out={}
    for f,t in texts.items():
        for m in rx.finditer(t):
            out.setdefault(where(f,m.group(1)),set()).add(int(m.group(2)))
    return out
src=[f for f in run('git','ls-files','-co','--exclude-standard','web').split() if re.search(r'\.(js|css|mjs|html|cjs)$',f) and 'vendor' not in f and os.path.exists(f'{W}/{f}')]
text={f:open(f'{W}/{f}',newline='').read() for f in src}
pages={f:t for f,t in text.items() if '/test/' not in f and '/tools/' not in f}
now=refs_of(pages)
revs=[SINCE]+run('git','rev-list',f'{SINCE}..origin/main').split()
stale={}
for r in revs:
    ch=[f for f in run('git','diff','--name-only',r,'--','web').split() if f in now]
    if not ch: continue
    names='|'.join(re.escape(os.path.basename(c)) for c in ch)
    old={}
    grep=run('git','grep','-oE',r"[A-Za-z0-9_./-]*("+names+r")\?v=[0-9]+",r,'--','web')
    for l in grep.splitlines():
        p=l.split(':',2)
        if len(p)<3 or '/test/' in p[1] or '/tools/' in p[1]: continue
        m=rx.search(p[2]); t=where(p[1],m.group(1))
        if t in ch: old.setdefault(t,set()).add(int(m.group(2)))
    for c in ch:
        if c in old and max(old[c])>=max(now[c]): stale[c]=max(stale.get(c,0),max(old[c]))
for c,n in sorted(stale.items()): print('STALE',c,'worn before as',n,'now',sorted(now[c]))
if '--fix' in sys.argv:
    for f,t in text.items():
        t2=re.sub(rx.pattern,lambda m:(lambda c:m.group(1)+f'?v={stale[c]+1}' if c in stale else m.group(0))(where(f,m.group(1))),t)
        if t2!=t: open(f'{W}/{f}','w',newline='').write(t2)
