# Música original del documental. Un solo tema, «No se olvida», vestido de seis maneras.
import numpy as np, tinysoundfont as tsf
SR=44100
GTR,CEL,CBJ,TREM,PIZZ,TIMP,STR,CORO,TROM,CLAR,PNO,MAR,TAI,OCA,VLN,ACO,TBN,VIB=24,42,43,44,45,47,49,52,59,71,0,12,116,79,40,21,57,11
# tema en grados de la escala menor (0 = tónica), duraciones en pulsos
TEMA=[(4,1.5),(4,.5),(5,1),(4,1),(2,3),(None,1),(3,1.5),(3,.5),(4,1),(3,1),(1,3),(None,1),(2,1.5),(2,.5),(3,1),(2,1),(0,2),(1,1),(2,1),(1,1.5),(0,.5),(-1,2),(0,3),(None,1)]
PROG=[[0,5,3,4],[0,3,5,4],[0,6,5,4],[0,0,3,4]]
MEN=[0,2,3,5,7,8,10]; MAY=[0,2,4,5,7,9,11]
class Pista:
    def __init__(s,sf,coro):
        s.y=tsf.Synth(gain=0,samplerate=SR); s.a=s.y.sfload(sf); s.b=s.y.sfload(coro) if coro else None; s.ev=[]; s.ch={}
    def canal(s,prog,pan=64,vol=100):
        k=(prog,pan)
        if k not in s.ch:
            c=len(s.ch); c=c if c<9 else c+1
            if prog=='bat': c=9; s.y.program_select(9,s.a,128,0,True)
            else: s.y.program_select(c,s.a,0,prog)
            s.y.control_change(c,10,pan); s.y.control_change(c,7,vol); s.ch[k]=c
        return s.ch[k]
    def n(s,c,t,d,k,v):
        if t<0: t=0
        k=int(k); v=int(max(1,min(127,v))); s.ev+=[(t,1,c,k,v),(t+d,0,c,k,0)]
    def cc(s,c,t,q,v): s.ev.append((t,2,c,q,int(max(0,min(127,v)))))
    def suena(s,dur):
        out=[];p=0
        for t,q,c,k,v in sorted(s.ev,key=lambda e:(e[0],e[1])):
            i=min(int(t*SR),int(dur*SR))
            if i>p: out.append(np.frombuffer(bytes(s.y.generate(i-p)),np.float32).reshape(-1,2).copy()); p=i
            if t>dur: break
            if q==1: s.y.noteon(c,k,v)
            elif q==0: s.y.noteoff(c,k)
            else: s.y.control_change(c,k,v)
        i=int(dur*SR)
        if i>p: out.append(np.frombuffer(bytes(s.y.generate(i-p)),np.float32).reshape(-1,2).copy())
        return np.concatenate(out) if out else np.zeros((i,2),np.float32)

def pieza(m,dur,sem,sf,coro=None,entrada=0.):
    """una pieza de `dur` segundos con ánimo `m`; crece por capas y termina en silencio"""
    r=np.random.default_rng(sem); P=Pista(sf,coro)
    bpm={'tension':84,'marcha':90,'dinero':102,'duelo':58,'silencio':50,'esperanza':86}[m]*(1+r.uniform(-.03,.03)); b=60/bpm
    ton={'tension':38,'marcha':40,'dinero':43,'duelo':38,'silencio':36,'esperanza':38}[m]+int(r.integers(0,3)); esc=MAY if m=='esperanza' else MEN
    prog=PROG[int(r.integers(0,4))] if m!='esperanza' else [[0,4,5,3],[0,3,5,4],[5,3,0,4]][int(r.integers(0,3))]
    g=lambda d,o=0: ton+12*o+12*(d//7)+esc[d%7]; comp=4*b; N=int(np.ceil(dur/comp))
    fin=dur-min(3.5,dur*.25); hum=lambda: r.normal(0,.008)
    capa=lambda i,q: i*comp>=min(q*comp,dur*q/12)   # la capa q entra al compás q (antes, si la pieza es corta)
    def ac(d,o): 
        x=[g(d,o),g(d+2,o),g(d+4,o)]
        if m!='esperanza' and d==4: x[1]=ton+12*o+7+4   # dominante mayor
        return x
    def tema(prog_,vol,oct,t0,paso=1.,pan=64,maxi=999):
        c=P.canal(prog_,pan); t=t0
        for d,q in TEMA:
            q*=b*paso
            if t+q>min(fin+1,t0+maxi): break
            if d is not None: P.n(c,t+hum(),q*.96,g(d,oct),vol+r.integers(-5,6))
            t+=q
        return t
    for i in range(N):
        t=i*comp; d=prog[i%4]
        if t>fin: break
        A=lambda x:min(1,.55+.45*i/max(3,N*.6))*x
        if m=='tension':
            c=P.canal(TREM,50); [P.n(c,t,comp*1.02,k,A(44)) for k in ac(d,1)[:2]]; [P.n(P.canal(STR,60),t,comp*1.02,k,A(40)) for k in (g(d,1),g(d+4,1))]
            if i or 1: [P.n(P.canal(CEL,76),t+k*b/2+hum(),b*.42,g(d,1)+(12 if k in(3,6) else 0),A(64 if k%4==0 else 46)) for k in range(8)]
            if capa(i,2): P.n(P.canal(CBJ,64),t,comp*.95,g(d,0),A(72))
            if capa(i,3): P.n(P.canal(TAI,64),t,1.5,38,A(88)); P.n(P.canal(TAI,64),t+2.5*b,1,43,A(50)); P.n(P.canal(TAI,64),t+3*b,1,38,A(62))
            if capa(i,5) and i%2==0: P.n(P.canal(PNO,64),t,comp*1.6,g(d,-1)+12,A(74)); P.n(P.canal(PNO,64),t,comp*1.6,g(d,0),A(66))
        elif m=='marcha':
            c=P.canal(GTR,54)
            for k,j in enumerate([0,1,2,3,2,1,2,1]):
                x=ac(d,1)+[g(d,2)]; P.n(c,t+k*b/2+hum(),b*1.3,x[j]+12*(j<3 and 0),A(66 if k%4==0 else 50)+r.integers(-6,6))
            P.n(P.canal(CBJ,70),t,b*1.8,g(d,0),A(74)); P.n(P.canal(CBJ,70),t+2*b,b*1.7,g(d+4,-1) if d<4 else g(d-3,0),A(60))
            if capa(i,2):
                s=P.canal('bat')
                for q,v in [(0,46),(1,30),(1.5,24),(2,42),(3,30),(3.25,18),(3.5,26),(3.75,20)]: P.n(s,t+q*b+hum(),.1,38,A(v))
                P.n(s,t,.2,36,A(60)); P.n(s,t+2*b,.2,36,A(46))
            if capa(i,4): [P.n(P.canal(STR,84),t,comp,k,A(42)) for k in ac(d,2)]
        elif m=='dinero': # danzón torcido
            mm=P.canal(MAR,46)
            for q,j in [(0,0),(.75,1),(1.5,2),(2,1),(2.5,2),(3,3),(3.5,1)]: x=ac(d,2)+[g(d,3)]; P.n(mm,t+q*b+hum(),b*.6,x[j],A(62)+r.integers(-7,7))
            pz=P.canal(PIZZ,70); [P.n(pz,t+q*b,b*.7,k,A(78)) for q,k in [(0,g(d,0)),(1.5,g(d+4,0)),(3,g(d,0)+12)]]
            s=P.canal('bat')
            for q in (0,1,1.5,2,3,3.5): P.n(s,t+q*b,.1,73 if q%1 else 74,A(38))
            if capa(i,2): [P.n(s,t+q*b,.1,75,A(48)) for q in ((0,1.5,3) if i%2 else (1,2))]
            if capa(i,4): [P.n(P.canal(ACO,86),t+q*b,b*.4,k,A(34)) for q in (1,3) for k in ac(d,2)]
        elif m=='duelo':
            c=P.canal(PNO,60); x=ac(d,1); [P.n(c,t+k*b+hum()*2,b*3,y,A(v)) for k,(y,v) in enumerate([(g(d,0),52),(x[1],38),(x[2],42),(x[1]+12,34)])]
            if capa(i,2): [P.n(P.canal(CORO,64),t,comp*1.03,k,A(44)) for k in ac(d,2)[:3]]
            if capa(i,1): P.n(P.canal(CBJ,64),t,comp,g(d,0),A(44))
        elif m=='silencio':
            [P.n(P.canal(CORO,64),t,comp*1.04,k,A(30)) for k in (g(d,1),g(d+4,1))]
            if i%2==0: P.n(P.canal(PNO,58),t+hum(),comp*1.8,g([4,2,3,1][(i//2)%4],3),44); P.n(P.canal(VIB,84),t+1.5*b,comp,g([0,4,5,2][(i//2)%4],3),30)
        else:
            c=P.canal(GTR,50)
            for k,j in enumerate([0,2,3,1,2,3,1,2]): x=ac(d,1)+[g(d,2)]; P.n(c,t+k*b/2+hum(),b*1.2,x[j],A(68 if k%4==0 else 52)+r.integers(-6,6))
            P.n(P.canal(CBJ,70),t,b*2.8,g(d,0),A(70)); P.n(P.canal(CBJ,70),t+3*b,b*.9,g(d+4,-1),A(56))
            if capa(i,2): [P.n(P.canal(STR,82),t,comp*1.02,k,A(46)) for k in ac(d,2)]
            if capa(i,3): s=P.canal('bat'); [P.n(s,t+q*b,.1,n,A(v)) for q,n,v in [(0,36,64),(1,76,34),(1.5,36,44),(2,36,58),(3,76,36),(3.5,77,28)]]
            if capa(i,5): [P.n(P.canal(CORO,64),t,comp*1.02,k,A(46)) for k in ac(d,2)]
    # la melodía aparece ya empezada la pieza
    voz={'tension':(CEL,2),'marcha':([TROM,GTR,ACO][int(r.integers(0,3))],3),'dinero':(CLAR,3),'duelo':([CEL,VLN,OCA][int(r.integers(0,3))],[2,3,3][int(r.integers(0,3))]),'silencio':(OCA,3),'esperanza':([VLN,GTR,OCA][int(r.integers(0,3))],3)}[m]
    t=comp*(2 if m in('duelo','esperanza') else 4); k=0
    while t+comp*2<fin:
        t=tema(voz[0],{'tension':58,'marcha':56,'dinero':58,'duelo':62,'silencio':42,'esperanza':62}[m],voz[1],t,1. if m!='silencio' else 1.5,72)+comp*2; k+=1
    c0=prog[0]; [P.n(P.canal(PNO,64),fin,4,k,40) for k in (g(0,0),g(4,1))]
    a=P.suena(dur+2.5); n=len(a); e=np.ones(n,np.float32); q=int((2.5+min(3.,dur*.2))*SR); e[-q:]=np.cos(np.linspace(0,np.pi/2,q))**1.3; f=int(.02*SR); e[:f]=np.linspace(0,1,f)
    a*=e[:,None]; rms=np.sqrt((a**2).mean())+1e-9; return a*(.075/rms)
if __name__=='__main__':
    import sys,soundfile as sf
    for m in ('tension','marcha','dinero','duelo','silencio','esperanza'):
        a=pieza(m,45,3,sys.argv[1]); print(m,abs(a).max()); sf.write(f'{sys.argv[2]}/m_{m}.wav',a,SR)
