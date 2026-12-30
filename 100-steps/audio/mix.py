"""SFX synthesis + stems. usage: mix.py work_dir vo_dir public_audio_dir"""
import sys, json, numpy as np, soundfile as sfile
from scipy.signal import butter, sosfilt, resample_poly
W,VO,OUT=sys.argv[1:4]; SR=48000; D=45; N=SR*D; rng=np.random.default_rng(3)
fx=np.zeros((N,2)); duck=np.ones(N)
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
# ---- 1
for t in (.02,.75,1.4,2.0,2.55,3.05,3.45): put(heart(),t,.62)
put(engine(3.72,58,96,.10,.42),0,.5,.25); put(horn(.95,1.03),2.75,.26,.2); put(whoosh(.35),1.2,.35); put(whoosh(.7,500,6000,.95),3.05,.5)
put(boom(1.0),3.72,.5); put(heart(1.2),3.76,.8)
rw=np.zeros(int(.6*SR)); t=T(.6); rw+=np.sin(2*np.pi*np.cumsum(700+1900*(t/.6)+500*np.sign(np.sin(2*np.pi*23*t)))/SR)*.35+filt(noise(.6),[1200,6000],'band')*.6; put(rw*np.minimum(1,t/.02),4.0,.42)
# ---- 2
for k in range(3): put(blip(1760,.07),4.68+k*.11,.22)
put(whoosh(.3),4.9,.3); put(chime((784,1047,1319,1568),.05),5.25,.2); put(chime((1568,2093),.06,.8),5.8,.1)
put(whoosh(.35,250,2400),7.12,.2); put(thud(),7.55,.5); put(blip(880),7.56,.3); put(blip(660,.14),7.63,.28)
for k in range(5): put(thud()[:9000],8.55+k*.2,.12,(-1)**k*.4)
put(whoosh(.25),9.7,.3); put(ice(),9.95,.55); put(boom(.8),9.95,.35); put(blip(220,.3),9.97,.4); put(blip(165,.4),10.12,.4)
for t in (10.45,10.91,11.36): put(filt(noise(.05),3000,'high')*env(.05,.001,60),t,.4,.5); put(filt(noise(.05),3000,'high')*env(.05,.001,60),t+.07,.3,.5)
put(np.sin(2*np.pi*np.cumsum(520+90*np.sin(2*np.pi*20*T(.3)))/SR)*env(.3,.03,6),10.95,.13,.3)
# ---- 3 digital decrements
def dec(a,b,n0,n1):
    for i in range(n0-1,n1-1,-1):
        t=a+(b-a)*(n0-i)/(n0-n1); 
        if (n0-n1)<=22 or i%2==0: put(blip(520+i*9,.05),t,.15)
    put(chime((1318,1760),.05,.5),b,.13)
dec(12.05,12.9,100,78); dec(13.0,14.0,78,46); dec(14.1,15.05,46,12); dec(15.15,16.25,12,3)
for t in (11.8,12.9,14.0,15.05): put(whoosh(.24,400,5000),t,.38)
for k in range(5): put(filt(noise(.09),[900,3800],'band')*env(.09,.004,30),12.15+k*.18,.4)
for k in range(8): put(thud()[:7000],14.12+k*.125,.16)
for k in range(6): put(thud()[:7000],15.2+k*.18,.12)
t=T(.42); put(np.sin(2*np.pi*np.cumsum(900*np.exp(-t*6)+60)/SR)*env(.42,.004,3)+filt(noise(.42),[700,4000],'band')*env(.42,.004,6)*.6,16.33,.38)
put(blip(196,.5),16.27,.4); put(heart(),16.95,.6); put(heart(),17.35,.6)
# ---- 4
put(whoosh(.4),17.5,.2); put(thud(),17.92,.22); put(thud(),18.22,.12); put(blip(1200,.05),17.93,.08)
for k in range(8): put(thud()[:6000],18.6+k*.125,.12)
put(engine(8.4,42,74,.05,.42),17.6,.42,.15); put(whoosh(.45,300,6000,.9),19.2,.45); put(horn(.62),19.62,.3); put(engine(.6,100,130,.5,.6),20.28,.5); put(filt(noise(.55),[2200,5200],'band')*env(.55,.05,2),20.3,.2)
put(whoosh(.2),20.8,.3)
for k in range(4): put(chime(((880,988,1175)+(311,))[k:k+1],.05,.5),21.65+k*.27,.24)
put(boom(.6),22.46,.22)
for t in (21.0,21.7,22.4,23.1,23.75,24.35,24.9,25.35,25.7): put(heart(),t,.55)
put(whoosh(.6,400,6000,.95),25.4,.4)
# ---- 5
for k in range(3):
    t0=26+k*.75; put(whoosh(.45,300,3500,.85),t0+.05,.4); put(thud(),t0+.5,.95); put(boom(.7),t0+.5,.35); put(blip(660-k*150,.2),t0+.51,.4)
put(engine(2.3,80,110,.3,.6),26,.42,.3); put(ice(),28.22,.6); put(boom(2.4),28.25,.7); put(sweep(.9,420,60)*env(.9,.01,3),28.27,.3)
for t in (28.95,29.75,30.5,31.15,32.1,32.55,32.9,33.15): put(heart(),t,.8)
put(engine(5,34,46,.35,.5),28.4,.36); put(horn(1.15,.9),31.2,.42,.15)
put(filt(noise(1.3),[200,900],'band')*np.linspace(0,1,int(1.3*SR))**2,32.05,.5); put(sweep(1.3,180,1500)*np.linspace(0,1,int(1.3*SR))**2*np.minimum(1,(1.3-T(1.3))/.004),32.07,.16); put(shatter(),32.95,.42)
put(heart(1.3),33.72,1.1)
# ---- 6
put(boom(3),34.4,.95); put(whoosh(1.1,300,9000,.12),34.4,.7); put(chime((587,740,880,1175,1480,1760),.05,1.6),34.45,.17)
put(whoosh(.5,300,4200),35.25,.55); put(engine(1.05,120,84,.5,.9)*np.minimum(1,(1.05-T(1.05))/.3),35.45,.7,.5); put(horn(.7,.84),35.6,.34,.4); put(whoosh(.8,150,2500,.45),35.7,.9,.4)
for k in range(3): put(zap(.22),36.5+k*.18,.4)
put(shatter(),37.05,.6); put(chime((1175,1480,1760,2349),.055,1.5),37.12,.2); put(boom(.9),37.05,.3)
put(whoosh(.35),37.95,.35); put(chime((784,988,1175,1568),.085,1.4),38.15,.24); put(thud(),38.75,.35); put(chime((1568,1976,2349),.06,1.2),38.8,.16); put(chime((988,1318,1760,2637),.06,1.2),39.4,.17)
for k in range(16): put(chime((rng.choice([1760,2093,2349,2960,3520]),),.01,.9),39.8+k*.32,.03,rng.uniform(-.7,.7))
# simple stereo reverb tail for sfx
L=int(1.6*SR); 
def conv(x,h): n=len(x)+len(h); return np.fft.irfft(np.fft.rfft(x,n)*np.fft.rfft(h,n),n)[:len(x)]
for c in (0,1): h=filt(noise(1.6),[250,5000],'band')*np.exp(-T(1.6)*4.2); h/=np.sqrt((h**2).sum()); fx[:,c]+=.16*conv(fx[:,c],h)
b0,b1=int(33.4*SR),int(33.71*SR); fx[b0:b1]*=np.exp(-np.arange(b1-b0)/SR*22)[:,None]
# narration
vo=np.zeros(N)
for l in json.load(open('src/engine/vo.json')):
    a,sr=sfile.read(f"{VO}/{l['id']}.wav"); a=resample_poly(a,SR,sr); a=filt(a,75,'high'); a=a+.25*filt(a,3200,'high'); a/=np.sqrt((a[np.abs(a)>.02]**2).mean()); a=np.tanh(a*.17*1.5)/1.5
    i=int(l['at']*SR); a=a[:N-i]; vo[i:i+len(a)]+=a; duck[max(0,i-3000):i+len(a)+3000]=.42
k=int(.09*SR); duck=np.convolve(duck,np.ones(k)/k,'same')
h=filt(noise(.35),[300,5000],'band')*np.exp(-T(.35)*16); h/=np.sqrt((h**2).sum()); vos=np.stack([vo,vo],1)+.05*np.stack([conv(vo,h),conv(vo,np.roll(h,170))],1)
# music
m,sr=sfile.read(W+'/score.wav'); m=np.vstack([m,np.zeros((max(0,N-len(m)),2))])[:N]; tt=np.arange(N)/SR
r=np.sqrt(np.maximum(np.convolve((m**2).mean(1)[::480],np.ones(150)/150,'same'),1e-9)); lev=np.interp(np.arange(N),np.arange(len(r))*480,np.clip((.16/r)**.8,0,14)); m*=lev[:,None]  # slow leveller
m/=np.percentile(np.abs(m),99.8); g=np.interp(tt,[0,3.7,3.72,4.6,5.2,9.9,10,11.9,12,16.32,16.4,16.85,17,21,26,28.3,29.8,33.3,33.4,34.38,34.4,36.4,43,44.4,45],[.5,.75,0,0,.5,.5,.6,.6,.62,.62,0,0,.6,.7,.85,.7,.75,.95,0,0,.95,.85,.95,.9,0])
m=np.tanh(m*.75*g[:,None])*.62
save=lambda n,x: sfile.write(f'{OUT}/{n}.wav',np.clip(x,-1,1).astype(np.float32),SR,subtype='PCM_16')
save('narration',vos); save('music',m*np.interp(duck,[.42,1],[.5,1])[:,None]); save('sfx',np.tanh(fx*np.interp(duck,[.42,1],[.42,1])[:,None]*.55)*.9)
for n,x in (('vo',vos),('mus',m*np.interp(duck,[.42,1],[.5,1])[:,None]),('sfx',fx*.55)): print(n,'peak',np.abs(x).max().round(2),'rms',np.sqrt((x**2).mean()).round(3))
