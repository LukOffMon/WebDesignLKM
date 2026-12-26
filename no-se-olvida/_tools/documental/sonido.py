# Mezcla completa. python sonido.py linea.json carpeta-voces gu.sf2 coro.sf2 salida.wav
import json,sys,glob,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,resample_poly
from concurrent.futures import ProcessPoolExecutor
import musica
SR=44100
lj,dv,SF,COR,sal=sys.argv[1:6]; L=json.load(open(lj)); NT=int(L['dur']*SR)
r=np.random.default_rng(7)
def filt(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x).astype(np.float32)
def seg(d): return np.arange(int(d*SR),dtype=np.float32)/SR
def ruido(d): return r.standard_normal(int(d*SR)).astype(np.float32)
def norm(x,p=1.): return x*(p/(np.abs(x).max()+1e-9))
def borde(x,a=.01,b=.05):
    x=x.copy(); n=min(int(a*SR),len(x)//2); m=min(int(b*SR),len(x)//2)
    if n: x[:n]*=np.linspace(0,1,n)
    if m: x[-m:]*=np.linspace(1,0,m)
    return x
def lento(d,vel,a=0.,b=1.): # curva aleatoria suave
    n=max(3,int(d*vel)+3); return np.interp(np.arange(int(d*SR))/SR*vel,np.arange(n),r.uniform(a,b,n)).astype(np.float32)
# ---------- golpes ----------
def brocha(d=.5,ag=1.):
    x=filt(ruido(d),900*ag,5200*ag)+.5*filt(ruido(d),250,900); t=np.linspace(0,1,len(x)); return norm(borde(x*(np.sin(np.pi*t)**.7)*(.6+.4*lento(d,40)),.02,.08),.5)
def golpe(f=52,d=1.8): t=seg(d); return norm(np.sin(2*np.pi*(f*t+26*(1-np.exp(-t*22))/22*2))*np.exp(-t*3.2)+.35*filt(ruido(d),None,220)*np.exp(-t*9),.9)
def sello(): t=seg(.5); return norm(np.sin(2*np.pi*88*t)*np.exp(-t*22)+.6*filt(ruido(.5),300,2600)*np.exp(-t*60),.9)
def tac(f=1900,d=.05): t=seg(d); return norm((np.sin(2*np.pi*f*t)+.6*ruido(d))*np.exp(-t*140),.5)
def raspa(d=.45): x=filt(ruido(d),1800,8200)*(lento(d,90)**2); return norm(borde(x,.02,.06),.55)
def cerillo(): t=seg(1.); return norm(filt(ruido(1.),2500,9000)*(np.exp(-t*26)+.12*np.exp(-t*3)),.35)
def clic(): t=seg(.12); return norm(filt(ruido(.12),700,3000)*np.exp(-t*90),.5)
def tono(f,d,a=.01,b=.2): t=seg(d); return borde(np.sin(2*np.pi*f*t).astype(np.float32),a,b)
def campana(f=310,d=5): t=seg(d); return norm(sum(a*np.sin(2*np.pi*f*q*t)*np.exp(-t*k) for q,a,k in [(.5,.5,.5),(1,1,.8),(1.19,.6,1.1),(1.5,.4,1.4),(2,.5,1.7),(2.74,.3,2.6),(4.1,.15,4)]),.6)
# ---------- ambientes: cada uno regresa d segundos ----------
def mete(y,x,t,g=1.):
    i=int(t*SR)
    if i<0 or i>=len(y): return
    n=min(len(x),len(y)-i); y[i:i+n]+=x[:n]*g
BAL=None
def gente(d,ag=1.):  # murmullo hecho con pedazos de nuestras propias voces
    y=np.zeros(int(d*SR),np.float32)
    for k in range(int(d*9)+14):
        v=BAL[r.integers(0,len(BAL))]; q=int(r.uniform(.5,1.4)*SR); i=r.integers(0,max(1,len(v)-q)); x=borde(v[i:i+q][::r.choice([1,-1])],.12,.2); u=r.integers(7,13); x=resample_poly(x,10,int(u)).astype(np.float32); mete(y,x,r.uniform(-.2,d))
    return norm(filt(y,220,3400),.5)
def viento(d): return norm(filt(ruido(d),180,800)*lento(d,.7,.15,1),.4)
def mar(d): t=seg(d); return norm(filt(ruido(d),120,2600)*(.18+.82*np.clip(np.sin(2*np.pi*t/7.5-1.2),0,1)**1.6),.5)
def fuego(d):
    y=filt(ruido(d),60,420)*lento(d,6,.4,1)*.5
    for _ in range(int(d*16)): mete(y,filt(ruido(.02),1200,6000)*np.exp(-seg(.02)*260),r.uniform(0,d),r.uniform(.3,2.2))
    return norm(y,.5)
def grillos(d):
    t=seg(d); return norm(sum(np.sin(2*np.pi*f*t)*(np.sin(2*np.pi*q*t)>0.2)*(np.sin(2*np.pi*w*t+p)>.1) for f,q,w,p in [(4200,28,.9,0),(4650,31,.7,1.4),(3900,25,1.1,3)]).astype(np.float32),.16)
def motor(d,f=38,g=.5): t=seg(d); w=lento(d,1.2,.97,1.05); ph=2*np.pi*np.cumsum(f*w)/SR; return norm(filt((np.sin(ph)+.6*np.sin(2*ph)+.4*np.sin(3.02*ph)+.5*filt(ruido(d),None,300)).astype(np.float32),None,420),g)
def cada(d,p,x,j=.03,t0=0.,g=(.7,1.)):
    y=np.zeros(int(d*SR),np.float32); t=t0
    while t<d: mete(y,x() if callable(x) else x,t+r.uniform(-j,j),r.uniform(*g)); t+=p
    return y
def tren(d):
    t=seg(d); return norm(filt(ruido(d),200,1800)*(np.abs(np.sin(np.pi*t*2.1))**6)+.7*motor(d,46)+1.3*cada(d,.95,lambda:filt(ruido(.09),400,1500)*np.exp(-seg(.09)*40)),.5)
def temblor(d): return norm(filt(ruido(d),None,110,3)*lento(d,9,.3,1)*np.interp(seg(d),[0,.8,d*.6,d],[0,1,.6,.15]),.95)
def timbre(d):
    t=seg(d); return norm((np.sin(2*np.pi*620*t)+np.sin(2*np.pi*780*t)+.4*np.sin(2*np.pi*1900*t))*(np.sin(2*np.pi*20*t)>0)*((t%3)<1.6),.28)
def costura(d): t=seg(d); return norm(cada(d,.075,tac(700,.03),.004)*((t%4)<2.7)+.3*motor(d,95),.35)
def estatica(d): return norm(ruido(d)*lento(d,14,.2,1)*.5+.4*filt(ruido(d),2000,6000),.22)
def reloj(d): return norm(cada(d,1.,tac(2300,.03),0)+.8*cada(d,1.,tac(1500,.03),0,.5),.45)
def teclas(d): return norm(cada(d,.17,lambda:tac(r.uniform(900,1600),.04),.06,0,(.3,1))+cada(d,4.2,lambda:np.pad(campana(2100,.6)*.5,(0,0)),.1,3.4),.4)
def pasos(d,p=.52): return norm(cada(d,p,lambda:filt(ruido(.1),90,700)*np.exp(-seg(.1)*45),.03)+.6*cada(d,p,lambda:filt(ruido(.1),200,1600)*np.exp(-seg(.1)*50),.06,.05),.5)
def palas(d): return norm(cada(d,2.1,lambda:borde(filt(ruido(.42),900,5200)*lento(.42,60),.03,.2),.3)+.8*cada(d,2.1,lambda:filt(ruido(.35),150,1400)*np.exp(-seg(.35)*9),.3,.8)+.5*viento(d),.45)
def cajita(d,f=1.): # caja de música: el tema, despacio
    y=np.zeros(int(d*SR),np.float32);t=.4
    while t<d:
        for g,q in musica.TEMA:
            if g is not None and t<d: k=74+musica.MAY[g%7]+12*(g//7); fr=440*2**((k-69)/12); s=seg(1.6); mete(y,(np.sin(2*np.pi*fr*s)+.35*np.sin(2*np.pi*fr*3.01*s)*np.exp(-s*6))*np.exp(-s*3.4),t)
            t+=q*.55*f
    return norm(y,.3)
def sirena(d): t=seg(d); return norm(filt(np.sin(2*np.pi*np.cumsum(690+240*np.sin(2*np.pi*t*.42))/SR).astype(np.float32),None,1400),.14)
def monedas(d): return norm(cada(d,.16,lambda:campana(r.uniform(2300,4200),.25),.09,0,(.1,.8)),.2)
def barco(d): y=motor(d,33,.3)+.5*mar(d); t=seg(2.6); mete(y,borde((np.sin(2*np.pi*98*t)+.7*np.sin(2*np.pi*147*t)+.4*np.sin(2*np.pi*196*t)).astype(np.float32),.25,.7),.8,.16); return norm(y,.4)
def bengala(d): # sube, silba y se queda la luz. No hay disparos.
    y=.25*gente(d); t=seg(1.7); mete(y,borde(np.sin(2*np.pi*np.cumsum(900+900*t)/SR).astype(np.float32)*.2+.3*filt(ruido(1.7),2000,7000)*np.exp(-t*1.2),.05,.5),.1); y[int(3.3*SR):]*=np.exp(-seg(d)[:max(0,len(y)-int(3.3*SR))]*1.4); mete(y,temblor(min(5,d)),3.3,.5); return norm(y,.5)
def metro(d): y=np.zeros(int(d*SR),np.float32); mete(y,borde(tren(min(3.3,d)),.8,.05),0); mete(y,golpe(38,3),3.2,1.1); mete(y,temblor(4),3.2,.9); t=seg(1.4); mete(y,borde(np.sin(2*np.pi*np.cumsum(420+90*np.sin(2*np.pi*5*t)+260*t)/SR).astype(np.float32),.1,.3),2.5,.07); return y*.8
def grieta(d): y=np.zeros(int(d*SR),np.float32); mete(y,golpe(34,3.5),.05,1.1); mete(y,temblor(min(7,d)),0,1.); mete(y,cada(min(5,d),.12,lambda:filt(ruido(.12),200,1800)*np.exp(-seg(.12)*34),.08,.6,(.05,.35)),0,.8); return y*.85
def caida(d): y=grieta(d); return y
def choque(d): y=np.zeros(int(d*SR),np.float32); mete(y,borde(motor(1.3,60,.5),.3,.02),0); mete(y,golpe(44,2.5),1.3,1.); mete(y,filt(ruido(1.2),200,2400)*np.exp(-seg(1.2)*5),1.3,.4); return y*.8
def cortina(d): y=np.zeros(int(d*SR),np.float32); mete(y,borde(cada(2.4,.085,lambda:filt(ruido(.07),500,3000)*np.exp(-seg(.07)*50),.01),.05,.1),3.,.6); mete(y,golpe(70,1),5.4,.7); mete(y,sello(),5.8,.6); return y
def gota(d): return norm(cada(d,1.7,lambda:tono(r.uniform(900,1500),.12,.002,.1)*np.exp(-seg(.12)*30),.5)+.25*cada(d,2.6,lambda:campana(r.uniform(1300,1700),.4),.4,1)+.35*viento(d),.3)
def oxigeno(d): t=seg(d); return norm(filt(ruido(d),500,3500)*np.clip(np.sin(2*np.pi*t/4),0,1)**1.4+.35*cada(d,1.05,tono(980,.1),0),.25)
def flujo(d): return norm(filt(ruido(d),700,7000)*.8+.4*gente(d),.36)
def onda_radio(d): return norm(estatica(d)*lento(d,2,0,1)+.5*viento(d)+.25*grillos(d),.22)
def eco(d): return norm(gente(d)*.7+viento(d)*.5,.3)
def nada(d): return np.zeros(int(d*SR),np.float32)
def goteo_grano(d): return norm(filt(ruido(d),2500,9000)*lento(d,24,.1,1),.22)
AMB=dict(tren=tren,henequen=viento,mina=gota,fabrica=lambda d:norm(motor(d,48)+.7*cada(d,.8,lambda:filt(ruido(.16),250,1800)*np.exp(-seg(.16)*26),.01),.45),faroles=viento,milpa=lambda d:norm(viento(d)+1.2*grillos(d),.35),hacienda=lambda d:pasos(d,.6),ciudad=lambda d:norm(motor(d,52)+.6*gente(d),.35),mitin=gente,rejas=gota,casa=lambda d:norm(grillos(d)*1.4+pasos(d,.7)*.5,.3),marcha=lambda d:norm(gente(d)+.9*pasos(d,.5),.5),plaza=gente,bengalas=bengala,guante=nada,plazalimpia=lambda d:norm(filt(ruido(d),900,6000)*(np.abs(np.sin(np.pi*seg(d)*.55))**3),.25),halcones=lambda d:norm(pasos(d,.34)+.6*gente(d),.55),guitarra=viento,reten=lambda d:motor(d,36,.4),silla=lambda d:tono(60,d,.5,.5)*.12,sillas=viento,atardecer=mar,avion=lambda d:norm(motor(d,74)+.4*mar(d),.45),periodico=teclas,paginablanca=lambda d:norm(teclas(d)*np.exp(-seg(d)*1.1),.35),petroleo=lambda d:motor(d,42,.4),partenon=mar,rio=mar,maquina=teclas,barrio=grillos,fuego=fuego,reloj=reloj,derrumbe=caida,costura=costura,cadena=lambda d:norm(gente(d)+.5*palas(d),.45),urna=eco,estatica=estatica,quema=fuego,telefono=timbre,coladera=gota,grieta=grieta,selva=grillos,camion=lambda d:motor(d,40,.45),video=estatica,ermita=lambda d:norm(grillos(d)+.4*viento(d),.24),cuna=cajita,banco=monedas,fiesta=gente,cruces=viento,escritorio=lambda d:reloj(d)*.6,grabadora=estatica,casco=gota,flores=eco,television=lambda d:norm(estatica(d)*.5+gente(d)*.6,.25),guarderia=cajita,camioneta=choque,globos=lambda d:norm(gente(d)*np.interp(seg(d),[0,6,8.5,d+9],[1,1,0,0]),.35),camino=viento,casademolida=lambda d:norm(motor(d,44)+.6*palas(d),.5),mansion=grillos,bodega=grillos,autobuses=lambda d:motor(d,39,.45),patrullas=sirena,fantasma=viento,celular=lambda d:norm(cada(d,1.7,lambda:np.concatenate([tono(1300,.07),np.zeros(2000,np.float32),tono(1300,.07)]),0),.12),sombrero=viento,ducto=flujo,radio=onda_radio,costal=goteo_grano,oxigeno=oxigeno,metro=metro,rejafuego=fuego,ventanilla=cortina,palas=palas,zapatos=viento,barco=barco,ofrenda=lambda d:norm(gente(d)*.6+grillos(d)*.6,.28),trencaido=metro,onu=eco,buscadoras=palas,catedral=lambda d:norm(cada(d,5.5,lambda:campana(262,5),.02,.4)+.25*gente(d),.4),fogatas=lambda d:norm(fuego(d)+.5*grillos(d),.4))
def leevoz(v):
    x,_=sf.read(f"{dv}/{v['id']}.wav",dtype='float32'); return x
def pistas():
    global BAL
    vs=L['voces']; X=[leevoz(v) for v in vs]; BAL=[x for x,v in zip(X,vs) if len(x)>2*SR and v['voz']!='O']
    voz=np.zeros((NT+SR,2),np.float32); cor=np.zeros(NT+SR,np.float32); fx=np.zeros((NT+SR,2),np.float32)
    # sala chica
    q=int(.5*SR); sala=(r.standard_normal((q,2))*np.exp(-np.arange(q)/SR*11)[:,None]).astype(np.float32); sala[:int(.012*SR)]=0; sala/=np.sqrt((sala**2).sum(0))
    for v,x in zip(vs,X):
        i=int(v['t0']*SR)
        if v['voz']=='O':
            x=filt(x,340,3300,3); x=np.tanh(x*4.2/(np.abs(x).max()+1e-6)*.8)*.27; h=x+.006*filt(ruido(len(x)/SR+.001)[:len(x)],800,4000); st=np.stack([h,h],1); d=len(x)/SR
            e=borde(estatica(min(.35,d))*.55,.01,.2); fx[max(0,i-int(.1*SR)):][:len(e)]+=e[:,None]*.5; e=clic(); j=i+len(x); fx[j:j+len(e)]+=e[:len(fx[j:j+len(e)]),None]*.35
        else:
            x=filt(x,75); b=filt(x,None,220)*.18; p=filt(x,2600,6500)*.16; x=x+b+p; m=np.abs(x).max()+1e-9; x=np.tanh(x/m*1.7)/np.tanh(1.7)*m*.93; w=np.stack([fftconvolve(x,sala[:,k])[:len(x)+q-1] for k in(0,1)],1)*.075; st=np.concatenate([np.stack([x,x],1),np.zeros((q-1,2),np.float32)])+w
        k=st[:len(voz)-i]; voz[i:i+len(k)]+=k; cor[i:i+len(X[vs.index(v)])]=1
    def pon(x,t,g,pan=0.):
        i=int(t*SR)
        if i<0 or i>=len(fx): return
        k=x[:len(fx)-i]; fx[i:i+len(k),0]+=k*g*(1-max(0,pan)); fx[i:i+len(k),1]+=k*g*(1+min(0,pan))
    E=L['esc']; amb0=None
    for n,e in enumerate(E):
        t,d,v=e['t0'],e['t1']-e['t0'],e['v']; ant=E[n-1]['v'] if n else ''
        if v=='ilu':
            pon(brocha(.55,r.uniform(.8,1.2)),t,.34,r.uniform(-.4,.4)); x=borde(AMB[e['n']](d),.35,min(.9,d*.3)); w=np.roll(x,int(.011*SR)); i=int(t*SR); k=min(len(x),len(fx)-i); fx[i:i+k,0]+=x[:k]*.42; fx[i:i+k,1]+=w[:k]*.42
        elif v=='cap': [pon(brocha(.6,a),t+j*.32,.5,p) for j,(a,p) in enumerate([(.8,-.5),(1.1,.5),(.9,-.3),(1.2,.3)])]; pon(golpe(41,3),t+.5,.75); [pon(raspa(.3),t+1.5+j*.3,.12) for j in range(4)]
        elif v in('lema','caso'): pon(brocha(.55),t,.5,-.3); pon(golpe(48 if v=='caso' else 55,2.2),t+.62,.62); pon(brocha(.6,1.3),t+1.2,.25,.4)
        elif v=='portada': [pon(brocha(.5,a),t+j*.27,.42,p) for j,(a,p) in enumerate([(.8,-.6),(1.,.6),(1.2,-.4),(.9,.4),(1.1,0)])]; pon(golpe(36,4),t+.8,.85); pon(golpe(36,4),t+2.4,.7)
        elif v=='tx':
            l=e['l']; ya=0
            if ant=='tx' and all(a==b for a,b in zip(E[n-1]['l'],l)): ya=len(E[n-1]['l'])
            tot=len(' '.join(l)); hab=sum(p.get('dv',0) for p in e['pasos']) or 2; c=0
            for j,w in enumerate(l):
                if j>=ya: pon(golpe(62,.5),t+.1+(0 if ya else c/tot*hab*.92),.3)
                c+=len(w)+1
        elif v=='fin': p=e['pasos'][0]; x=max(.7,min(d-1.6,p.get('dv',2)*.45)); pon(sello(),t+x+.08,.8); pon(golpe(40,2.6),t+x+.08,.6)
        elif v=='num': [pon(tac(2100,.03),t+1.5*(1-(1-j/22)**(1/3)),.16) for j in range(22)]; pon(golpe(50,1.8),t+1.5,.45)
        elif v=='tarda': D=min(3.2,d*.7); [pon(raspa(.09),t+.2+D*j/e['n'],.3,r.uniform(-.5,.5)) for j in range(1,int(e['n'])+1)]
        elif v=='barda':
            lar=sum(p.get('dv',p['d']) for p in e['pasos']); t1=min(3,lar*.3); t2=min(4.5,lar*.52); [pon(brocha(t1/4,.7),t+j*t1/5,.42,(-.5,.5)[j%2]) for j in range(5)]; [pon(brocha(t2/6,1.3),t+t1*.92+j*t2/7,.32,(-.5,.5)[j%2]) for j in range(7)]; pon(golpe(44,2),t+t1+t2,.35)
        elif v=='rasca': D=max(3,d*.82); [pon(raspa(r.uniform(.2,.5)),t+D*(j/40)**(1/1.5),.2+.25*j/40,r.uniform(-.7,.7)) for j in range(40)]
        elif v=='nom': q=max(3,d-1)/len(e['l']); [(pon(brocha(.3,1.2),t+q*(j-.2),.26,(-.4,.4)[j%2]),pon(golpe(56,.7),t+q*j,.3)) for j in range(len(e['l']))]
        elif v=='nomfijo': D=e['pasos'][0].get('dv',d)/len(e['l']); [pon(golpe(45,1.6),t+.2+j*D,.4) for j in range(len(e['l']))]
        elif v=='bandas': D=e['pasos'][0].get('dv',d)/4; [pon(brocha(.9,.9),t+j*D*.95,.45,(-.5,.5)[j%2]) for j in range(4)]
        elif v=='velas': [pon(cerillo(),t+.3+(0 if e['n']==1 else r.uniform(0,min(d*.6,5.5))),.3 if e['n']<2 else .1,r.uniform(-.8,.8)) for _ in range(1 if e['n']==1 else 24)]; pon(borde(fuego(d),1,1),t,.05)
        elif v=='mapa': [(pon(golpe(58,.9),t+.5+j*1.1,.4),pon(tac(),t+.5+j*1.1,.2)) for j in range(len(e['e']))]
        elif v=='barras': [pon(golpe(64-j*8,1.8),t+.8+j*1.1+.5,.4+.12*j) for j in range(4)]
        elif v=='puntos' and e.get('n',0)>0:
            N=e['n']; D=min(d*.75,7 if N>5000 else 2.2)
            if N>1:
                y=np.zeros(int((D+2.5)*SR),np.float32); m=int(min(N,900))
                for j in range(m): f=440*2**(r.choice([0,3,7,12,15,19,24])/12)*2; mete(y,np.sin(2*np.pi*f*seg(.18))*np.exp(-seg(.18)*26),D*(j/m)**(.6),.5/np.sqrt(1+j*.05))
                pon(norm(y,.3),t+.2,.7); pon(borde(temblor(D+2),1.5,1.5),t,.22 if N<20000 else .5); pon(golpe(33,4),t+D,.7)
            else: pon(campana(880,4),t+.3,.3)
        elif v=='man': pon(sello(),t+.05,.6); pon(brocha(.4,1.3),t+.35,.25); pon(golpe(50,1.2),t+.05,.35)
        elif v=='cuadros': [pon(tac(1500,.03),t+.5+j/68*(d*.6),.2,(j%17)/8.5-1) for j in range(68)]
        elif v=='tel': [pon(tono(a,.16,.005,.02)+tono(b,.16,.005,.02),t+d*.3+j*.24,.06) for j,(a,b) in enumerate([(852,1336),(941,1336),(941,1336),(941,1336),(697,1336),(852,1336),(852,1209),(852,1209),(852,1336),(697,1477)])]
        elif v=='of' and ant!='of': pon(sello(),t,.25)
        elif v=='muro' and ant!='muro': pon(brocha(.6,.8),t,.3)
        elif v=='frase': [pon(brocha(.32,1.1),p['t0'],.15,(-.4,.4)[j%2]) for j,p in enumerate(e['pasos'])]
        if v in('caso','cap','lema') : pass
    return voz,cor,fx
def piezas():
    """parte el documental en piezas: cambian con cada caso, cada capítulo y cada lema; las escenas mudas se respetan"""
    P=[]; cap=[c['m'] for c in L['ind']]
    for e in L['esc']:
        m=cap[e['cap']]; corte=e['v'] in('caso','cap','lema','portada','creditos') or (e['v']=='negro' and e['t0']>20); 
        if e['v'] in('velas','puntos','nomfijo') and (not P or P[-1][2]!='silencio'): corte=True; m='silencio' if e['v']!='nomfijo' else 'duelo'
        elif P and P[-1][3]=='calla' and e['v'] not in('velas','puntos','nomfijo','negro'): corte=True
        if e['v']=='negro' and e['t0']>20: m='silencio'
        if e['v']=='creditos': m='esperanza'
        if e['v']=='portada': m='tension' if e['t0']<300 else 'duelo'
        if corte or not P: P.append([e['t0'],0,m,'calla' if e['v'] in('velas','puntos','nomfijo') else ''])
        P[-1][1]=e['t1']
    Q=[]
    for p in P: # las muy cortas se juntan con la siguiente
        if Q and Q[-1][1]-Q[-1][0]<9: Q[-1][1]=p[1]; Q[-1][2]=p[2]; Q[-1][3]=p[3]
        else: Q.append(p)
    # cortes largos: si una pieza pasa de 80 s, se parte en dos con otra variación
    R=[]
    for a,b,m,_ in Q:
        k=max(1,round((b-a)/62)) if b-a>85 else 1
        for i in range(k): R.append((a+(b-a)*i/k,a+(b-a)*(i+1)/k,m))
    # el tono cambia para que no canse: cada tercera pieza respira
    alt={'tension':['tension','tension','duelo','tension','marcha'],'marcha':['marcha','tension','marcha','duelo'],'dinero':['dinero','tension','dinero','marcha','duelo'],'duelo':['duelo','tension','duelo','silencio'],'silencio':['silencio']*2,'esperanza':['esperanza','duelo','esperanza','marcha']}
    return [(a,b,m if (b>=L['dur']-1 or m=='silencio') else alt[m][i%len(alt[m])],i) for i,(a,b,m) in enumerate(R)]
def toca(p): a,b,m,i=p; return musica.pieza(m,b-a,1000+i,SF,None)
if __name__=='__main__':
    P=piezas(); print(len(P),'piezas de música', {m:round(sum(b-a for a,b,k,_ in P if k==m)) for m in set(p[2] for p in P)},flush=True)
    voz,cor,fx=pistas(); print('voces y efectos',flush=True)
    mus=np.zeros((NT+4*SR,2),np.float32)
    with ProcessPoolExecutor(3) as ex:
        for (a,b,m,i),x in zip(P,ex.map(toca,P)): j=int(a*SR); k=x[:len(mus)-j]; mus[j:j+len(k)]+=k
    mus=mus[:NT+SR]; print('música',flush=True)
    # la música y los efectos se agachan cuando alguien habla
    k=np.ones(int(.55*SR),np.float32); c=cor[::441]; n=len(c); s=np.zeros(n,np.float32); y=0.
    for i in range(n):
        q=max(c[min(n-1,i+18)],c[i]); y+=(q-y)*(.055 if q>y else .012); s[i]=y
    duck=np.interp(np.arange(len(mus)),np.arange(n)*441,s).astype(np.float32)[:,None]
    for q in (0,1): mus[:,q]=np.tanh(filt(mus[:,q],35)*1.5)/1.5
    mus*=1.25-.93*duck; fx*=1.-.62*duck; mez=voz; mez+=mus; mez+=fx; del mus,fx,duck,cor
    m=mez[:NT]; f=int(.6*SR); m[-f:]*=np.linspace(1,0,f)[:,None]; pico=np.abs(m).max(); np.divide(m,.9,out=m); np.tanh(m,out=m); m*=.9; print('pico antes',pico); sf.write(sal,m,SR,subtype='PCM_16')
