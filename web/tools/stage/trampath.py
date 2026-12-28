# where the tram is on the picture while it rolls along its rails: the same camera as eras.py. Prints the keyframes for title.js
import numpy as np
R=np.radians;at=np.array([9.5,-13.5,6.8]);b,p=R(-6.5),R(-2);d=np.array([np.sin(b)*np.cos(p),np.cos(b)*np.cos(p),np.sin(p)]);r=np.cross(d,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,d);f=.5/np.tan(R(33))
def pr(x):q=np.array([x,-3.6,1.5])-at;z=q@d;return q@r*f/z,-(q@u)*f/z,z      # in picture widths from the middle
xs=np.linspace(-30,40,2001);c=xs[np.argmin([abs(pr(x)[0]-.092) for x in xs])];u0,v0,z0=pr(c);print('middle of the tram at x',c,'z',z0,'anchor',u0,v0)
W=2.2;H=1365/1240;ox=(.5+u0/W)*100;oy=(.5+v0/H)*100;print('origin %.2f%% %.2f%%'%(ox,oy))
print([[round((pr(c+s)[0]-u0)/W*100,2),round((pr(c+s)[1]-v0)/H*100,2),round(z0/pr(c+s)[2],3)] for s in np.linspace(20,-26,12)])
