"""Vectoriza la firma «MK Firma de Abogados» desde la foto de la tarjeta impresa.
Uso: python3 firma.py <foto.jpg>   (opencv-python-headless, numpy, potracer). Escribe _tools/firma.txt."""
import os,sys
import cv2,numpy as np,potrace
im=cv2.imread(sys.argv[1],0)
c=im[838:990,745:1530]  # firma
k=6
c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC).astype(np.float32)
bg=cv2.GaussianBlur(c,(0,0),90); d=c-bg
d=cv2.GaussianBlur(d,(0,0),4)
m=(d>38).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(m)
for i in range(1,n):
    if s[i,4]<700: m[l==i]=0
print(m.shape,n,[tuple(x) for x in s[1:] if x[4]>=700])

ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
bm=potrace.Bitmap(~m[y0:y1+1,x0:x1+1].astype(bool)); p=bm.trace(turdsize=50,alphamax=1.25,opttolerance=1.2)
H=y1-y0+1; f=1200/(x1-x0+1)
q=lambda P:f'{P.x*f:.1f} {P.y*f:.1f}'
o=''
for cu in p:
    o+='M'+q(cu.start_point)
    for s_ in cu.segments:
        o+= ('L'+q(s_.c)+'L'+q(s_.end_point)) if s_.is_corner else 'C'+q(s_.c1)+' '+q(s_.c2)+' '+q(s_.end_point)
    o+='Z'
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'firma.txt'),'w').write(o); print(len(o),'alto',H*f)
