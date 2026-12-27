# the logo, drawn from numbers: tall blocks for letters. One path per word so a page can colour them.
import sys
def letter(c,h,w,s,k):     # outlines as lists of points (outer, holes); k = the cut corner
    m=h*.52;o=lambda x0,y0,x1,y1,tl=0,tr=0,br=0,bl=0:[(x0+tl,y0),(x1-tr,y0),(x1,y0+tr),(x1,y1-br),(x1-br,y1),(x0+bl,y1),(x0,y1-bl),(x0,y0+tl)]
    j=max(0,k*.35)
    if c=='I':return [o(0,0,s,h)],s
    if c=='T':return [[(0,0),(w,0),(w,s),(w/2+s/2,s),(w/2+s/2,h),(w/2-s/2,h),(w/2-s/2,s),(0,s)]],w
    if c=='O':return [o(0,0,w,h,k,k,k,k),o(s,s,w-s,h-s,j,j,j,j)[::-1]],w
    if c=='D':return [o(0,0,w,h,0,k,k,0),o(s,s,w-s,h-s,0,j,j,0)[::-1]],w
    if c=='P':return [[(0,0),(w-k,0),(w,k),(w,m+s/2-k),(w-k,m+s/2),(s,m+s/2),(s,h),(0,h)],o(s,s,w-s,m-s/2,0,j,j,0)[::-1]],w
    if c=='R':
        q=w*.04;return [[(0,0),(w-k,0),(w,k),(w,m+s/2-k*1.7),(w-k*1.25,m+s/2-k*.45),(w,m+s/2+k*.8),(w,h),(w-s,h),(w-s,m+s/2),(s,m+s/2),(s,h),(0,h)],o(s,s,w-s,m-s/2,0,j,j,0)[::-1]],w
    if c=='E':
        e=w*.92;t=s*.5;return [[(0,0),(e,0),(e,s),(s,s),(s,h/2-t),(e*.88,h/2-t),(e*.88,h/2+t),(s,h/2+t),(s,h-s),(e,h-s),(e,h),(0,h)]],e
    if c=='N':
        d=s*.95;return [[(0,0),(d,0),(w-s,h*.62),(w-s,0),(w,0),(w,h),(w-d,h),(s,h*.38),(s,h),(0,h)]],w
def word(t,x,y,h,w,s,g,k):
    d='';
    for c in t:
        L,a=letter(c,h,w,s,k)
        for p in L:d+='M'+'L'.join(f'{round(x+u,2):g} {round(y+v,2):g}' for u,v in p)+'Z'
        x+=a+g
    return d,x-g
def logo(v):
    H=100
    if v=='a':S=dict(w=33,s=12.5,g=5,k=4);small=[('TO',0,43,20,8.4),('EDEN',57,43,20,8.4)]          # two even rows
    if v=='b':S=dict(w=33,s=12.5,g=5,k=4);small=[('TO',0,27,14,5.6),('EDEN',35,65,23,9.2)]         # a small TO, a bigger EDEN
    if v in'de':S=dict(w=33,s=12.5,g=5,k=4);small=[('TO',0,27,14,5.6),('EDEN',35,65,23,9.2)]        # d: TO at the right edge.  e: TO as wide as EDEN, both sides level
    if v in'fg':S=dict(w=33,s=12.5,g=5,k=4);h={'f':46.4,'g':42}[v];small=[('TO',0,100-7.2-h,23,9.2),('EDEN',100-h,h,23,9.2)]     # both rows as wide; f: as tall as each other.  g: EDEN the lower one
    if v=='1':S=dict(w=33,s=12.5,g=5,k=4);small=[('TO',0,43,20,8.4),('EDEN',57,43,20,8.4)]        # the first draft, TO at the right edge
    if v=='2':S=dict(w=28,s=11.8,g=4,k=0);small=[('TO',0,46,20,8.6),('EDEN',54,46,20,8.6)]          # the third draft: square corners, TO at the right edge
    if v=='3':S=dict(w=33,s=12.5,g=5,k=4);small=[('TO',0,43,20,8.4),('EDEN',57,43,20,8.4)]        # the first draft, TO as wide as EDEN
    if v=='4':S=dict(w=28,s=11.8,g=4,k=0);small=[('TO',0,46,20,8.6),('EDEN',54,46,20,8.6)]          # the third, TO as wide as EDEN
    if v=='c':S=dict(w=28,s=11.8,g=4,k=0);small=[('TO',0,40,20,8.6),('EDEN',48,52,20,8.6)]          # harder, no cut corners
    d,x=word('PIRITORI',0,0,H,**S);out=[('piri',d)];x+=S['g']*2.0;X=0
    for t,y,h,w,s in small:
        e,x2=word(t,x,y,h,w,s,S['g']*.72,S['k']*h/H*1.3);out.append((t.lower(),e));X=max(X,x2)
    if v in'defg1234':
        (t,y,h,w,s),(_,_,h2,w2,s2)=small;gg=S['g']*.72;full=X-x
        if v in'd12':wd=2*w+gg;out[1]=('to',word(t,X-wd,y,h,w,s,gg,S['k']*h/H*1.3)[0])
        else:
            if v=='e':h=28
            out[1]=('to',word(t,x,y,h,(full-gg)/2,s2+(2.6 if v in'fg34' else 0),gg,S['k']*.65)[0])
    return out,X,H
def svg(v,col=('#f3e6c8','#b9c3cf','#ffbb5c'),title=True):
    o,W,H=logo(v);return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:g} {H:g}" fill-rule="evenodd">'+''.join(f'<path class="{n}" fill="{c}" d="{d}"/>' for (n,d),c in zip(o,col))+'</svg>'
if __name__=='__main__':
    for v in'abcdefg1234':open(f'{sys.path[0]}/{v}.svg','w').write(svg(v))
