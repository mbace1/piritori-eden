import cv2,sys,numpy as np   # sheet.py n cols x0 x1 y0 y1 scale
n,c,x0,x1,y0,y1=map(int,sys.argv[1:7]);k=float(sys.argv[7]);I=[cv2.resize(cv2.imread(f's/f{i}.png')[y0:y1,x0:x1],None,fx=k,fy=k,interpolation=cv2.INTER_AREA) for i in range(n)];cv2.imwrite('s/'+(sys.argv[8] if len(sys.argv)>8 else 'n')+'.png',np.vstack([np.hstack(I[i:i+c]) for i in range(0,n-n%c,c)]))
