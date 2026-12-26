"""Genera las voces del documental con Supertonic (MIT / OpenRAIL-M). Uso: python voces.py lineas.json salida parte partes"""
import json,sys,re,os,numpy as np,soundfile as sf
from num2words import num2words
DICC={'PRD':'pe erre de','PRI':'pri','PAN':'pan','CIA':'sía','DEA':'dea','ONU':'onu','CEPAL':'sepal','ABC':'a be se','The Guardian':'de Gárdian','rangers':'réinyers','John Kenneth Turner':'Yon Kénet Térner','Odebrecht':'Odebrech','Florence Cassez':'Floráns Casés','Xochicalco':'Sochicalco','Ixhuatepec':'Ishuatepec','Atoyac':'Atoyák','Pemex':'Pémex','Segalmex':'Segalméx','me’phaa':'mepá'}
def lee(t):
    t=re.sub(r'\{[^|]*\|([^}]*)\}',r'\1',t)
    for a,b in DICC.items(): t=re.sub(r'\b'+a+r'\b',b,t)
    t=re.sub(r'\d[\d,]*',lambda m:num2words(int(m.group().replace(',','')),lang='es'),t)
    t=re.sub(r'[«»]','',t)
    # seseo: así se habla en México
    t=re.sub(r's(?=c[eiéí])','',t); t=re.sub(r'c(?=[eiéí])','s',t); t=re.sub(r'C(?=[eiéí])','S',t); t=t.replace('z','s').replace('Z','S')
    return t
if __name__=='__main__':
    import supertonic
    L=json.load(open(sys.argv[1])); sal,k,n=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); os.makedirs(sal,exist_ok=True)
    T=supertonic.TTS(intra_op_num_threads=2); est={'N':T.get_voice_style('M5'),'F':T.get_voice_style('F1'),'O':T.get_voice_style('M3')}; vel={'N':.93,'F':.93,'O':1.02}
    for i,(id,q,t) in enumerate(L):
        f=f'{sal}/{id}.wav'
        if i%n!=k or os.path.exists(f): continue
        w=np.asarray(T.synthesize(lee(t),est[q],total_steps=16,speed=vel[q],lang='es',silence_duration=.38)[0]).squeeze()
        # recorta silencios de los extremos y empareja el volumen
        e=np.abs(w)>.008; a,b=np.argmax(e),len(w)-np.argmax(e[::-1]); w=w[max(0,a-1300):min(len(w),b+4000)]
        w=w*(.085/np.sqrt(np.mean(w[np.abs(w)>.01]**2))); w=np.tanh(w*1.1)/1.1
        w[:400]*=np.linspace(0,1,400); w[-2000:]*=np.linspace(1,0,2000)
        sf.write(f,w.astype(np.float32),44100)
