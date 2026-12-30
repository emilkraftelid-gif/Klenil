"""SFX + stems for 'What if every lie made you shorter'. usage (from project root): python audio/lies/mix.py work_dir"""
import sys, json, numpy as np, soundfile as sfile
sys.path.insert(0,'audio')
from synth import *
from scipy.signal import resample_poly
W=sys.argv[1]; VO='audio/lies/vo'; OUT='public/audio/lies'; duck=np.ones(N)
def shrink(d=.5): 
    t=T(d); f=1500*(120/1500)**(t/d)*(1+.05*np.sin(2*np.pi*26*t)); return (np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sign(np.sin(2*np.pi*np.cumsum(f*.5)/SR)))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)*.7
def digits(t0,n,d=.03,f0=1500,f1=420,g=.16):
    for i in range(n): put(blip(f0*(f1/f0)**(i/max(1,n-1)),.05),t0+i*d,g)
def metal(f=140,d=.9): t=T(d); return sum(a*np.sin(2*np.pi*f*m*t+m)*np.exp(-t*p) for m,a,p in ((1,1,5),(2.76,.7,7),(5.4,.5,10),(8.93,.35,14)))*np.minimum(1,t/.001)+filt(noise(d),2500,'high')*env(d,.001,30)*.5
def roar(d=1.0): t=T(d); f=np.interp(t,[0,.2,d],[70,130,52]); ph=2*np.pi*np.cumsum(f)/SR; return np.tanh(sum(np.sin(ph*m+3*np.sin(ph*.5))/m**.5 for m in range(1,10))*.9)*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.25)*(1+.4*np.sin(2*np.pi*31*t))*.6
def fire(d,a,b): return filt(noise(d),[60,1100],'band')*np.linspace(a,b,int(d*SR))*np.minimum(1,T(d)/.1)*np.minimum(1,(d-T(d))/.06)
def alarm(d=.22,f=880): t=T(d); return np.sign(np.sin(2*np.pi*f*t))*.35*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.02)
def squeak(f=900,d=.14): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.sin(np.pi*t/d)))/SR)*env(d,.01,10)
# 1
for t in (.02,.72,1.42): put(heart(),t,.6)
put(chime((988,1318),.08,1),1.88,.12); put(roar(.8),2.7,.55); put(boom(.8),2.7,.4); put(whoosh(.6,400,7000,.95),2.85,.5)
rw=filt(noise(.58),[1200,6000],'band')*.6+np.sin(2*np.pi*np.cumsum(700+1900*T(.58)/.58+500*np.sign(np.sin(2*np.pi*23*T(.58))))/SR)*.35; put(rw,3.42,.42)
# 2
put(chime((784,1047,1319),.05),4.05,.16)
for k in range(5): put(thud()[:7000],4.1+k*.18,.12)
put(squeak(700,.1),4.98,.16); put(shrink(.55),5.75,.42); digits(5.78,14); put(thud(),6.15,.3); put(filt(noise(.3),1500)*env(.3,.02,10),6.05,.35)
for t,g in ((7.45,.26),(7.8,.3),(8.1,.36)): put(shrink(.34),t,g); digits(t+.02,8,.03,g=.12)
put(whoosh(.2),8.4,.3); put(squeak(1100,.16),8.7,.14); put(chime((2093,2637,3136),.05,.9),9.1,.12); put(squeak(1300,.16),9.6,.12)
put(np.sin(2*np.pi*np.cumsum(np.linspace(900,140,int(1.2*SR)))/SR)*np.linspace(0,1,int(1.2*SR))**1.5,10.22,.2); put(engine(1.2,40,70,.1,.8),10.2,.4)
# 3
put(boom(2.2),11.42,.95); put(metal(90,1.4),11.42,.5); put(shatter(),11.46,.35); put(roar(.7),11.6,.5)
for k in range(3): put(metal(180,.4),12.05+k*.16,.22)
put(whoosh(.5),12.15,.45); put(metal(260,.7),12.95,.55); put(thud(),12.95,.6); put(blip(400,.2),13.0,.3)
for k in range(3): put(alarm(.13,880),13.05+k*.22,.32)
put(fire(4.8,.4,.75),13.05,.5)
for k in range(8): put(thud()[:8000],13.72+k*.13,.42); put(filt(noise(.12),[1500,4000],'band')*env(.12,.001,40),13.72+k*.13,.3)
put(whoosh(.9,250,2500,.8),14.7,.3); put(chime((1175,1568),.06,.8),15.78,.2); put(blip(1400,.08),15.75,.2); put(blip(900,.1),16.8,.18); put(chime((1047,1319,1568,2093),.055,1),17.4,.24)
# 4
for i,h in enumerate((18.98,20.82,22.55)): put(shrink(.5+.08*i),h,.5+.05*i); digits(h+.02,16+3*i,.022,1700,360,.17); put(boom(.6),h,.35); put(chime((1760-i*220,),.01,.5),h+.36,.16)
put(fire(7.8,.5,.8),17.9,.38); put(whoosh(.3),19.4,.3); put(whoosh(.3),21.2,.3); put(squeak(500,.3),20.32,.2)
t=T(.6); put(np.sin(2*np.pi*np.cumsum(np.linspace(520,170,len(t))*(1+.04*np.sin(2*np.pi*9*t)))/SR)*env(.6,.02,2.5),23.2,.3)
for k in range(7): put(squeak(620+60*(k%3),.13),24.0+k*.22,.15); put(filt(noise(.12),900)*env(.12,.01,14),24.0+k*.22,.25)
# 5
for k in range(3): put(alarm(.3,740),25.7+k*.5,.5); put(boom(.5),25.7+k*.5,.45)
put(fire(1.5,.8,1.2),25.7,.6); put(whoosh(.35,300,6000,.95),26.85,.4)
for t in (27.25,28.15,29.05,29.85,30.6,31.25,32.0,32.75): put(heart(),t,.62 if t<29.6 else .42)
put(thud()[:9000],27.28,.25)
for t in (31.4,32.4): put(whoosh(.3,800,5000,.3),t-.08,.18)
put(zap(.55),35.05,.75); put(shrink(.55),35.05,.5); put(whoosh(.55,300,9000,.97),35.05,.75); digits(35.12,18,.024,2000,240,.2)
# 6
put(boom(1),35.6,.55)
for k in range(9): put(squeak(1500,.05),35.65+k*.075,.11); put(filt(noise(.04),3000,'high')*env(.04,.001,60),35.65+k*.075,.25)
put(whoosh(.7,300,5000,.8),35.75,.4); put(whoosh(.6,300,4000,.85),36.35,.5); put(boom(1.4),36.95,.8); put(metal(320,.5),36.95,.35); put(blip(180,.3),36.96,.5)
put(chime((784,988,1175,1568),.08,1.4),37.25,.26); t=T(1.0); put(filt(noise(1.0),[60,1100],'band')*np.exp(-t*4),37.2,.4); put(np.sin(2*np.pi*np.cumsum(np.linspace(180,40,len(t)))/SR)*np.exp(-t*2),37.25,.3)
put(filt(noise(.6),[2500,9000],'band')*env(.6,.03,4),37.65,.3); put(whoosh(.45,500,4000,.9),38.15,.35); put(squeak(700,.22),38.62,.2); put(chime((1175,1480,1760),.05,1.2),38.63,.2)
put(chime((1760,2349,2960),.07,1.3),39.15,.07); put(squeak(1900,.09),42.72,.28); put(blip(1500,.04),42.73,.2); put(chime((1480,1760,2349,2960),.06,1.4),42.78,.13)
for k in range(9): put(chime((rng.choice([1760,2349,2960,3520]),),.01,.9),40.6+k*.48,.025,rng.uniform(-.7,.7))
# reverb, then real silence before the final lie
h=[filt(noise(1.6),[250,5000],'band')*np.exp(-T(1.6)*4.2) for _ in (0,1)]
for c in (0,1): fx[:,c]+=.16*conv(fx[:,c],h[c]/np.sqrt((h[c]**2).sum()))
tt=np.arange(N)/SR; gate=np.interp(tt,[0,27.12,27.2,33.38,33.45,35.04,35.05,45],[1,1,1,1,0,0,1,1]); fx*=gate[:,None]
vo=np.zeros(N)
for l in json.load(open('src/lies/vo.json')):
    a,sr=sfile.read(f"{VO}/{l['id']}.wav"); a=filt(resample_poly(a,SR,sr),50 if l['id'] in ('h1','s1','s2','s3') else 80,'high'); a=a+.25*filt(a,3200,'high'); a/=np.sqrt((a[np.abs(a)>.02]**2).mean()); a=np.tanh(a*.17*1.5)/1.5; i=int(l['at']*SR); a=a[:N-i]; vo[i:i+len(a)]+=a; duck[max(0,i-3000):i+len(a)+3000]=.42
k=int(.09*SR); duck=np.convolve(duck,np.ones(k)/k,'same'); r=filt(noise(.35),[300,5000],'band')*np.exp(-T(.35)*16); r/=np.sqrt((r**2).sum()); vos=np.stack([vo+.05*conv(vo,r),vo+.05*conv(vo,np.roll(r,170))],1)
m,_=sfile.read(W+'/score.wav'); m=np.vstack([m,np.zeros((max(0,N-len(m)),2))])[:N]
e=np.sqrt(np.maximum(np.convolve((m**2).mean(1)[::480],np.ones(150)/150,'same'),1e-9)); m*=np.interp(np.arange(N),np.arange(len(e))*480,np.clip((.16/e)**.8,0,14))[:,None]; m/=np.percentile(np.abs(m),99.8)
g=np.interp(tt,[0,3.38,3.42,3.98,4,10.2,11.4,17.9,25.7,27.15,27.2,29.6,29.7,33.35,33.42,34.98,35,38.1,39,44.2,45],[.7,.8,0,0,.6,.6,.85,.75,.9,.95,0,0,.55,.6,0,0,.95,.85,.75,.8,.1])
m=np.tanh(m*.75*g[:,None])*.62*np.interp(duck,[.42,1],[.5,1])[:,None]; S=np.tanh(fx*duck[:,None]*.55)*.9
for n,x in (('narration',vos),('music',m),('sfx',S)): sfile.write(f'{OUT}/{n}.wav',np.clip(x,-1,1).astype(np.float32),SR,subtype='PCM_16')
db=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1)
for l in json.load(open('src/lies/vo.json')): a=slice(int(l['at']*SR),int((l['at']+l['d'])*SR)); print(l['id'],[db(x[a]) for x in (vos,m,S)],end='  ')
