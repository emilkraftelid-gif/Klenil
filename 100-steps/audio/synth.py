"""Shared SFX synthesis helpers (45 s stereo bus `fx`)."""
import numpy as np
from scipy.signal import butter, sosfilt
SR=48000; D=45; N=SR*D; rng=np.random.default_rng(3); fx=np.zeros((N,2))
def T(d): return np.arange(int(d*SR))/SR
def filt(x,f,k='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def noise(d): return rng.standard_normal(int(d*SR))
def put(x,t,g=1,pan=0):
    i=int(t*SR); x=np.asarray(x)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]; fx[i:i+len(x),0]+=x*g*min(1,1-pan); fx[i:i+len(x),1]+=x*g*min(1,1+pan)
def env(d,a=.005,p=4): t=T(d); return np.minimum(1,t/a)*np.exp(-p*t)*np.minimum(1,(d-t)/.01)
def sweep(d,f0,f1): t=T(d); f=f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)
def heart(g=1):
    x=np.zeros(int(.5*SR))
    for o,a in ((0,1),(.17,.75)): s=sweep(.24,95,38)*env(.24,.004,13); s=np.tanh(s*2.6)+filt(noise(.24),180)*env(.24,.002,40)*1.2; i=int(o*SR); x[i:i+len(s)]+=s*a
    return x*g
def whoosh(d,f0=300,f1=3000,p=.6):
    t=T(d); w=noise(d); lo=filt(w,f0); hi=filt(w,[f0,f1],'band'); e=np.where(t<d*p,(t/(d*p))**2,((d-t)/(d*(1-p)))**1.5); return (lo*.5+hi)*e
def blip(f,d=.09): t=T(d); s=np.sin(2*np.pi*f*t)+.35*np.sign(np.sin(2*np.pi*f*2*t))*.5; return s*env(d,.002,28)
def thud(): return np.tanh(sweep(.4,150,40)*env(.4,.002,9)*3)+filt(noise(.4),1400)*env(.4,.001,35)*.9
def boom(d=2.6): return np.tanh(sweep(d,110,24)*env(d,.003,1.7)*3.2)+filt(noise(d),420)*env(d,.003,2.6)*1.5
def chime(fs,gap=.07,d=1.2):
    x=np.zeros(int((d+gap*len(fs))*SR))
    for i,f in enumerate(fs):
        t=T(d); s=sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*p) for m,a,p in ((1,1,4),(2.01,.45,6),(3.98,.25,10),(5.4,.1,14)))*np.minimum(1,t/.002); k=int(i*gap*SR); x[k:k+len(s)]+=s
    return x
def horn(d,bend=1):
    t=T(d); b=np.linspace(1,bend,len(t)); x=0
    for f in (311,370,466): 
        ph=2*np.pi*np.cumsum(f*b)/SR; x=x+sum(np.sin(ph*m)/m**.8 for m in range(1,9))
    e=np.minimum(1,t/.03)*np.minimum(1,(d-t)/.09); return np.tanh(filt(x,3600)*.45)*e
def engine(d,f0,f1,g0,g1):
    t=T(d); f=np.linspace(f0,f1,len(t)); ph=2*np.pi*np.cumsum(f)/SR; x=sum(np.sin(ph*m+m)/m**.6 for m in range(1,12))*(1+.35*np.sin(ph*.5)); return (np.tanh(filt(x,900)*.5)+filt(noise(d),700)*.8)*np.linspace(g0,g1,len(t))
def shatter(): 
    x=filt(noise(1.1),2800,'high')*env(1.1,.001,9)
    for i in range(34): f=rng.uniform(2200,8200); s=np.sin(2*np.pi*f*T(.22))*env(.22,.001,rng.uniform(16,34))*.3; k=int(rng.uniform(0,.6)**1.4*SR); x[k:k+len(s)]+=s
    return x
def ice():
    x=filt(noise(.9),[1800,9000],'band')*env(.9,.004,7)
    for i in range(22): f=rng.uniform(3000,9000); s=np.sin(2*np.pi*f*T(.12))*env(.12,.001,40)*.45; k=int(rng.uniform(0,.6)*SR); x[k:k+len(s)]+=s
    return x
def zap(d=.5): t=T(d); return np.sign(np.sin(2*np.pi*np.cumsum(rng.choice([90,180,400,1200],int(d*30)+1).repeat(1600)[:len(t)])/SR))*.3*env(d,.003,3)+filt(noise(d),4000,'high')*.25*(rng.random(int(d*40)+1).repeat(1200)[:len(t)]>.5)*env(d,.003,2)
def conv(x,h): n=len(x)+len(h); return np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(h,n),n)[:len(x)]
