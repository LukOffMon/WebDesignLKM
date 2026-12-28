# Paso 2: acabado pintado y archivos del sitio. python rubi/_tools/arte/pintar.py CARPETA (la misma del paso 1; requiere numpy y Pillow)
# escena.webp y maestro.webp son las dos pinturas originales, generadas con Codex.
import numpy as np, glob, os, json, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
CRUDO=sys.argv[1]; IMG='../../img/'
from PIL import Image, ImageFilter, ImageDraw, ImageOps
from concurrent.futures import ThreadPoolExecutor
W=(74,9,18)
esc=Image.open('escena.webp').convert('RGB')
# --- caja sin fruta (coordenadas de v-caja = 2x)
def pol(size,pts):
    m=Image.new('L',size,0);ImageDraw.Draw(m).polygon(pts,fill=255);return m.filter(ImageFilter.GaussianBlur(1))
M=Image.open('maestro.webp').convert('RGBA');ox,oy=980,230
q=lambda pts:[(x/2+ox,y/2+oy) for x,y in pts]
orig=M.copy()
ban=pol(M.size,q([(668,205),(700,150),(800,115),(815,60),(945,60),(1008,170),(1008,330),(970,372),(900,350),(780,330),(690,215)]))
# fondo bajo los plátanos: gema a la izquierda de la orilla, transparente afuera
rell=Image.new('RGBA',M.size,(0,0,0,0));ImageDraw.Draw(rell).polygon(q([(640,60),(790,85),(850,150),(850,330),(640,330)]),fill=(120,8,14,255))
M=Image.composite(rell,M,ban)
s=orig.crop([int(v) for v in (258/2+ox,78/2+oy,548/2+ox,312/2+oy)])
sm=pol(s.size,[(a/2,b/2) for a,b in [(4,175),(0,110),(28,62),(92,27),(152,14),(197,0),(262,20),(288,42),(262,62),(247,92),(247,157),(172,157),(167,232),(60,195)]])
s.putalpha(sm);s=ImageOps.mirror(s).resize((168,136),Image.LANCZOS)
M.alpha_composite(s,(int(662/2+ox),int(58/2+oy)))
fr=pol(M.size,q([(583,212),(680,205),(778,222),(785,300),(768,330),(755,450),(700,470),(560,360),(558,265)]))
bo=pol(M.size,q([(835,222),(890,212),(958,232),(915,278),(965,340),(965,392),(745,455),(770,320),(870,280)]))
M=Image.composite(orig,M,Image.fromarray(np.maximum(np.array(fr),np.array(bo))))
def tapa(box,pts,w,x,y):
    global M
    c=esc.crop(box).convert('RGBA');c.putalpha(pol(c.size,pts));h=round(c.height*w/c.width);c=c.resize((w,h),Image.LANCZOS);M.alpha_composite(c,(int(x/2+ox),int(y/2+oy)))
r1=(560+1026,556,560+1111,672)
can=[(1,8),(20,1),(65,1),(84,8),(84,108),(65,115),(20,115),(1,108)]
tapa(r1,can,86,318,330)
tapa((560+1116,552,560+1200,669),[(1,8),(20,1),(65,1),(83,8),(83,108),(65,116),(20,116),(1,108)],80,484,338)
tapa((560+846,576,560+913,671),[(12,2),(55,2),(56,20),(66,35),(66,88),(55,94),(12,94),(1,88),(1,35),(11,20)],60,632,350)
borde=pol(M.size,q([(70,447),(487,515),(1000,375),(1010,900),(60,900)]))
M=Image.composite(orig,M,borde)
a=np.array(M.getchannel('A')).astype(int);a[a<24]=0;M.putalpha(Image.fromarray(a.astype('uint8')))
# --- acabado pintado
g=np.asarray(esc.crop((10,20,500,860)).convert('L').filter(ImageFilter.GaussianBlur(.5))).astype(float)
g=g-np.asarray(Image.fromarray(g.astype('uint8')).filter(ImageFilter.GaussianBlur(14))).astype(float)
g/=g.std();g=np.block([[g,g[:,::-1]],[g[::-1],g[::-1,::-1]]])
rng=np.random.default_rng(7)
def ruido(h,w,k):
    n=rng.random((h//k+3,w//k+3))*255
    return np.asarray(Image.fromarray(n.astype('uint8')).resize((w+k,h+k),Image.BICUBIC)).astype(float)[:h,:w]/255-.5
def pinta(f):
    n=os.path.basename(f)[:-4];im=Image.open(f).convert('RGBA');w,h=im.size;fila=n.startswith('pasillo') or n in('surtido','calle')
    A=np.asarray(im).astype(float);yy,xx=np.mgrid[0:h,0:w]
    dx,dy=ruido(h,w,34)*3.2,ruido(h,w,34)*3.2
    A=A[np.clip(yy+dy,0,h-1).astype(int),np.clip(xx+dx,0,w-1).astype(int)]
    al=A[...,3]/255
    rgb=Image.fromarray(A[...,:3].astype('uint8')).filter(ImageFilter.ModeFilter(3))
    c=np.asarray(rgb).astype(float)
    # luz cálida y sombra vino según la paleta de la escena
    lum=c.mean(2,keepdims=True)/255
    c=c*np.array([1.0,.93,.80])+np.array([4,0,-4])
    c=c*(.80+.28*lum)
    if not fila and n not in('camioneta',):
        cols=np.where(al.max(0)>.2)[0];x0,x1=(cols[0],cols[-1]) if len(cols) else (0,w)
        t=np.clip((xx-x0)/max(1,x1-x0),0,1);sh=1.13-.55*np.clip(t-.42,0,1)**1.1-.22*np.clip(.10-t,0,1)/.1
        sh=sh*(1.05-.22*(yy/h)**2);c=c*sh[...,None]+(1-np.clip(sh,0,1))[...,None]*np.array(W)*.35
    G=g[:h,:w] if h<=g.shape[0] and w<=g.shape[1] else np.tile(g,(h//g.shape[0]+1,w//g.shape[1]+1))[:h,:w]
    c+=G[...,None]*6.5+(ruido(h,w,7)*20)[...,None]*np.array([1,.8,.5])
    # contorno húmedo
    A8=Image.fromarray((al*255).astype('uint8'));e=np.asarray(A8.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.6))).astype(float)/255
    k=np.clip((al-e)*1.0,0,1)[...,None]*.8;c=c*(1-k)+np.array([58,14,14])*k
    out=np.dstack([np.clip(c,0,255),al*255]).astype('uint8');o=Image.fromarray(out)
    if n!='calle':
        b=o.getchannel('A').getbbox();o=o.crop(b)
    return n,o

def guarda(o,f,alto=None,q=84):
    if alto and o.height>alto:o=o.resize((round(o.width*alto/o.height),alto),Image.LANCZOS)
    o.save(IMG+f,quality=q,method=4);return [o.width,o.height]
med={}
with ThreadPoolExecutor(6) as ex:
    fuera={'chat','libreta','tienda','anaquel','una','etiqueta','mostrador','corporal','chile'}
    for n,o in ex.map(pinta,[f for f in glob.glob(CRUDO+'/*.png') if os.path.basename(f)[:-4] not in fuera]):
        n={'té':'te-helado'}.get(n,n)
        med[n]=guarda(o,f'p/{n}.webp',600 if n=='calle' else 340 if n.startswith('pasillo') or n in('surtido','camioneta','cajas') else 200,74)
json.dump(med,open(IMG+'p/medidas.json','w'),separators=(',',':'),sort_keys=True)
r=M.crop(M.getchannel('A').getbbox());print('rubi',guarda(r,'rubi.webp',620,76))
print('escena',guarda(esc.crop((582,0,1774,692)),'escena.webp',None,76))
print('escena-cel',guarda(esc.crop((690,0,1660,692)),'escena-cel.webp',None,70))
t=esc.crop((30,40,530,540));m=Image.new('RGB',(1000,1000));e=ImageOps.mirror(t)
m.paste(t,(0,0));m.paste(e,(500,0));m.paste(ImageOps.flip(t),(0,500));m.paste(ImageOps.flip(e),(500,500));print('muro',guarda(m,'muro.webp',None,60))
print(len(med),'dibujos',sum(os.path.getsize(f) for f in glob.glob(IMG+'p/*.webp'))//1024,'KB')
