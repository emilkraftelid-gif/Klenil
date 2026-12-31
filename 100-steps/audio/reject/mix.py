"""SFX + stems for 'What if every rejection doubled your money'. usage (project root): python audio/reject/mix.py work_dir
Everything ringing past the last frame is folded back to the start, so the audio loops as cleanly as the picture."""
import sys, json, numpy as np, soundfile as sfile
sys.path.insert(0,'audio')
from synth import *
from scipy.signal import resample_poly
W=sys.argv[1]; VO='audio/reject/vo'; OUT='public/audio/reject'; END=40; E=END*SR
V={l['id']:l for l in json.load(open('src/reject/vo.json'))}
def clack(f=300): d=.13; return np.sin(2*np.pi*f*T(d))*env(d,.001,42)+.6*np.sin(2*np.pi*f*2.7*T(d))*env(d,.001,60)+filt(noise(d),[900,5000],'band')*env(d,.0006,75)*.9
def pop(f=420): t=T(.11); return np.sin(2*np.pi*np.cumsum(f*(1+2.2*(t/.11)**2))/SR)*env(.11,.002,16)
def boing(f=170,d=.7): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-t*5)*np.sin(2*np.pi*13*t)))/SR+1.5*np.sin(2*np.pi*f*2*t)*np.exp(-t*7))*env(d,.002,5)
def squeak(f=900,d=.14): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.sin(np.pi*t/d)))/SR)*env(d,.01,10)
def metal(f=140,d=.9): t=T(d); return sum(a*np.sin(2*np.pi*f*m*t+m)*np.exp(-t*p) for m,a,p in ((1,1,5),(2.76,.7,7),(5.4,.5,10),(8.93,.35,14)))*np.minimum(1,t/.001)+filt(noise(d),2500,'high')*env(d,.001,30)*.5
def tape(d=.4,f0=420,f1=40): t=T(d); f=f0*(f1/f0)**(t/d); ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)+.5*np.sin(2.01*ph)+.3*np.sin(3.98*ph))*.5*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.05)
def scratch(d=.34): t=T(d); f=np.interp(t/d,[0,.25,.45,.7,1],[900,2600,500,1900,160]); return (np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.35+filt(noise(d),[700,5200],'band')*.8)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)*(.6+.4*np.sin(2*np.pi*19*t))
def coins(t0,n,span,g=.06):
    for k in range(n): put(sum(np.sin(2*np.pi*f*T(.13))*env(.13,.0008,30) for f in (rng.uniform(3200,4200),rng.uniform(5200,7000))),t0+rng.uniform(0,1)**1.4*span,g*rng.uniform(.6,1.2),rng.uniform(-.7,.7))
def flutter(t0,n,span,g=.1):
    for k in range(n): put(filt(noise(.05),[1500,7000],'band')*env(.05,.004,55),t0+rng.uniform(0,span),g*rng.uniform(.5,1.2),rng.uniform(-.7,.7))
def kaching(t,g=1.,up=1.):
    """drawer clunk, bell, coins, bills"""
    put(clack(210),t-.06,.45*g); put(clack(420),t-.02,.4*g); b=lambda f,d:sum(a*np.sin(2*np.pi*f*m*T(d))*np.exp(-T(d)*p) for m,a,p in ((1,1,5),(2.0,.5,7),(3.01,.4,9),(4.2,.25,13)))*np.minimum(1,T(d)/.001)
    put(b(2093*up,.7),t,.3*g,-.15); put(b(2637*up,1.1),t+.09,.36*g,.15); put(metal(150,.35),t+.02,.3*g); put(thud(),t,.35*g); put(whoosh(.5,500,7000,.2),t,.4*g); coins(t+.05,int(26*g),.9,.055); flutter(t+.05,22,.9,.12*g)
def bell(f,d=1): return sum(a*np.sin(2*np.pi*f*m*T(d))*np.exp(-T(d)*p) for m,a,p in ((1,1,4),(2.7,.35,8),(5.2,.2,13)))*np.minimum(1,T(d)/.002)
def recorder(f,d,v=.03,over=0):
    """a recorder in the wrong hands: breathy, wobbling, overblown"""
    t=T(d); w=f*(1+v*np.sin(2*np.pi*rng.uniform(6,9)*t+rng.uniform(0,6))+.05*np.exp(-t*30)); ph=2*np.pi*np.cumsum(w)/SR; x=np.sin(ph)+.22*np.sin(2*ph)+.3*np.sin(3*ph)+.1*np.sin(5*ph)
    if over: x=x*.5+np.sin(ph*2.02)*.9+np.sin(ph*3.05)*.5+.3*np.sign(np.sin(ph*2.02+2*np.sin(2*np.pi*70*t)))
    return (x+filt(noise(d),[f*.8,min(9000,f*5)],'band')*.45)*np.minimum(1,t/.018)*np.minimum(1,(d-t)/.02)
def buzz(d): t=T(d); return (np.tanh(np.sin(2*np.pi*172*t)*3)*.6+filt(noise(d),[300,2500],'band')*.25)*(np.sin(2*np.pi*23*t)>-.4)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.02)
def crinkle(d,n=30):
    x=np.zeros(int(d*SR)); 
    for _ in range(n): s=filt(noise(.03),[2200,9000],'band')*env(.03,.0006,rng.uniform(80,180))*rng.uniform(.2,1); k=int(rng.uniform(0,max(.01,d-.04))*SR); x[k:k+len(s)]+=s
    return x
def rain(d): return filt(noise(d),[1200,8000],'band')*np.minimum(1,T(d)/.1)*np.minimum(1,(d-T(d))/.1)
# 1 hook
put(whoosh(.34,300,6000,.6),.16,.55)
for t0,f in ((.44,1),(.66,.8)): put(thud(),t0+.12,.6); put(metal(190*f,.5),t0+.12,.22); put(whoosh(.2,300,4000,.8),t0-.04,.35)
put(chime((1568,2093,2637),.04,.7),.58,.12); put(blip(220,.2),.8,.35); put(blip(165,.25),.9,.3)
for t0 in (1.46,2.06,2.38): put(heart(),t0,.75)
put(whoosh(.6,200,2500,.9),1.4,.3); put(tape(.55,180,620),2.1,.12); put(squeak(700,.2),2.05,.1); put(boom(1.2),2.8,.6); put(bell(3136,1.0),2.98,.14); put(bell(3951,.9),3.06,.12)
t=T(.86); chat=np.concatenate([filt(noise(.03),[600+90*(k%7),4200],'band')*env(.03,.002,40) for k in range(29)])[:len(t)]; chat=np.pad(chat,(0,len(t)-len(chat)))
put(clack(260),3.5,.7); put(np.sin(2*np.pi*np.cumsum(np.interp(t,[0,.2,.7,.86],[300,1500,2300,500])*(1+.25*np.sign(np.sin(2*np.pi*17*t))))/SR)*np.interp(t,[0,.05,.8,.86],[0,1,1,0]),3.52,.14); put(chat,3.52,.5); put(tape(.8,90,900),3.52,.22); put(clack(200),4.3,.6)
# 2 coffee shop
for k in range(6): put(filt(noise(.05),[300,2600],'band')*env(.05,.001,60),4.34+k*.075,.35)
put(filt(noise(1.4),[250,1400],'band')*np.interp(T(1.4),[0,.1,1.2,1.4],[0,1,1,0]),4.35,.035); put(bell(2637,.6),4.4,.1); put(pop(500),4.66,.4)
put(scratch(),6.46,.5); put(thud(),6.52,.7); put(metal(120,.5),6.52,.25); put(whoosh(.18),5.8,.3); put(rain(1.3),6.88,.09); put(boom(.7),6.9,.35)
for t0 in (7.15,7.5,7.9): put(pop(rng.uniform(700,1000)),t0,.12)
put(thud(),7.5,.55); kaching(8.18,1.1); put(chime((1047,1319,1568,2093),.05,.9),8.2,.16)
put(boom(1),8.72,.5); 
for t0 in (8.88,9.21): put(thud(),t0,.6); put(metal(170,.5),t0,.2)
put(boom(1.6),9.6,.75); put(filt(noise(.9),[300,5200],'band')*env(.9,.08,3.4),9.6,.4); put(tape(.6,420,50),9.6,.3)
# 3 montage
for k in range(24): put(blip(700+k*70,.035),9.98+k*.02,.13)
put(pop(380),10.08,.3); put(whoosh(.2),10.0,.35)
for k,t0 in enumerate((10.74,10.9,11.06)): put(blip(1319+k*220,.07),t0,.14)
put(blip(392,.12),11.72,.3); put(blip(294,.2),11.86,.3)
put(scratch(.2),12.14,.3); kaching(12.36,1.0)
put(whoosh(.2),12.8,.4)
q=[659.3,659.3,698.5,784,784,698.5,659.3,587.3]   # Ode to Joy, more or less (public domain)
for k,f in enumerate(q): put(recorder(f*(1+rng.uniform(-.045,.045)),.135,.035,k in (3,4,7)),12.94+k*.145,.24,.05)
put(recorder(1244,.13,.09,1),14.02,.26)
put(clack(150),14.14,.9); put(clack(170),14.18,.9); put(thud(),14.16,.8); kaching(14.26,1.05,1.06)
put(squeak(500,.1),14.42,.12); put(whoosh(.2),14.8,.4); put(crinkle(.3,14),14.95,.3); put(pop(300),15.1,.35)
put(whoosh(.2,300,4000,.7),15.68,.4); put(boing(240,.35),15.74,.2); kaching(15.98,1.1,1.12)
put(whoosh(.2),16.3,.4)
def cluck(f,d=.09): t=T(d); return np.tanh(np.sin(2*np.pi*np.cumsum(f*(1+.9*np.exp(-((t-.035)/.02)**2)))/SR)*2+.7*np.sin(4*np.pi*np.cumsum(f*(1+.9*np.exp(-((t-.035)/.02)**2)))/SR))*env(d,.004,14)
for k,t0 in enumerate((16.4,16.5,16.6,16.72,16.98,17.08,17.18)): put(cluck(520+30*(k%3) if k!=3 else 760,.09 if k!=3 else .26),t0,.22)
for k in range(5): put(filt(noise(.09),[200,1600],'band')*env(.09,.02,16),16.42+k*.19,.35)
kaching(17.36,1.35,1.19); kaching(17.56,.9,1.33); coins(17.5,40,.7,.06)
# 4 slow motion
put(tape(.6,500,42),17.86,.5); put(boom(1.6),18.0,.4); put(whoosh(1.1,200,4000,.35),18.0,.25)
for k in range(16): put(bell(rng.choice([2349,2794,3136,3520,4186]),.7),18.1+k*.075+rng.uniform(0,.03),.035,rng.uniform(-.7,.7))
for t0 in (18.16,18.62): put(clack(480),t0,.2)
for t0,g in ((19.3,1.0),(19.84,1.0),(20.32,.8)): put(heart(),t0,1.0*g); put(boing(90,.3),t0,.3)
put(scratch(.26),20.46,.4)
for k in range(5): put(whoosh(.1,300,2600,.5),20.5+k*.09,.4)
put(squeak(620,.12),20.62,.12); put(pop(330),20.96,.4); put(thud(),21.14,.5); put(bell(2093,.7),21.16,.14)
put(whoosh(.2),22.58,.35); put(crinkle(.25,12),23.78,.25); put(pop(300),23.82,.4); put(whoosh(.24,300,5000,.7),24.1,.5); put(crinkle(.4,26),24.3,.35); put(boom(.7),24.3,.4); put(bell(2637,.6),24.32,.12)
# 5 silence … heartbeats … handbag … ketchup
for t0,g in ((25.12,.95),(25.98,1.05),(26.78,1.15),(27.5,1.05),(28.14,1.1)): put(heart(),t0,g)
put(whoosh(.35,150,900,.5),25.0,.22); put(squeak(900,.05),25.33,.05); put(squeak(760,.05),25.45,.05); put(squeak(300,.16),26.3,.05)
z=np.concatenate([filt(noise(.011),[1800+60*k,8000],'band')*env(.011,.0008,160) for k in range(22)]); put(z,26.98,.35); put(clack(620),26.96,.25)
put(crinkle(.55,26),27.22,.22)
for k in range(3): put(clack(rng.uniform(500,900)),27.3+k*.13,.1)
put(crinkle(.4,34),27.74,.4); put(bell(3136,1.1),28.04,.16); put(bell(3951,1),28.1,.13); put(squeak(1300,.07),28.13,.08)
put(boom(2.2),29.42,1.0); put(shatter(),29.44,.4); put(tape(.8,900,38),29.44,.55)
for k in range(36): put(blip(1900*(1-.022*k),.03),29.46+k*.021,.14)
flutter(29.5,30,.9,.16); coins(29.5,26,.8,.07)
put(boom(2.2),30.2,1.0); put(metal(88,1.1),30.2,.4)
for t0,g in ((30.52,1),(30.66,.6),(30.8,.4),(30.87,.25)): put(metal(1180,.6),t0,.34*g,-.3); put(clack(700),t0,.4*g,-.3)
put(tape(.4,300,130),30.12,.14); wind=filt(noise(3.4),[180,900],'band')*np.interp(T(3.4),[0,.5,2.6,3.4],[0,1,1,0])*(1+.5*np.sin(2*np.pi*.6*T(3.4))); put(wind,30.35,.16)
# 6
put(bell(1568,1.2),31.4,.07); put(bell(2093,1.2),31.46,.06)
t=T(.9); put(np.sign(np.sin(2*np.pi*31*t))*filt(noise(.9),[400,2400],'band')*np.interp(t,[0,.05,.7,.9],[0,1,.7,0]),33.05,.1,.3); put(clack(900),33.02,.12)
put(whoosh(.9,250,7000,.35),33.5,.5); put(chime((1047,1319,1568,2093,2637),.05,1.3),33.6,.15); put(heart(),33.6,.5)
for k in range(7): f0=rng.uniform(2900,4200); [put(np.sin(2*np.pi*np.cumsum(np.linspace(f0,f0*1.2,int(.06*SR)))/SR)*env(.06,.01,12),34.0+k*.28+j*.085,.022,rng.uniform(-.8,.8)) for j in range(3)]
for t0 in (36.06,36.24): put(buzz(.13),t0,.62)
put(whoosh(.4,200,7000,.9),36.04,.7); put(blip(1760,.12),36.44,.2); put(blip(2349,.16),36.52,.2)
for t0 in (36.54,36.66,36.9,37.02): put(clack(420),t0,.4); put(thud(),t0,.3)
put(whoosh(.3,400,8000,.95),37.04,.5); kaching(37.36,1.5,1.0); kaching(37.5,.8,1.26); put(boom(1.4),37.36,.55); coins(37.4,36,.7,.06)
put(boing(130,.6),38.02,.5); put(metal(300,.4),38.12,.3); put(thud(),38.12,.7); put(squeak(420,.3),38.0,.12); put(whoosh(.3),38.4,.3); put(metal(1480,.35),38.75,.14,-.2); put(bell(2794,.9),38.77,.13,-.2)
for k in range(12): put(bell(rng.choice([2349,2794,3136,3520]),.8),38.6+k*.12,.03,rng.uniform(-.7,.7))
put(whoosh(.55,200,3000,.8),39.32,.3); put(bell(3136,1.2),39.9,.1); put(bell(3951,1.2),39.96,.08)
# ---- space, gates, fold the tail into the start
h=[filt(noise(1.5),[250,5500],'band')*np.exp(-T(1.5)*4.6) for _ in (0,1)]
for c in (0,1): fx[:,c]+=.14*conv(fx[:,c],h[c]/np.sqrt((h[c]**2).sum()))
tt=np.arange(N)/SR; fx*=np.interp(tt,[0,24.93,24.99,25.0,25.01,45],[1,1,.05,.05,1,1])[:,None]
def fold(x): y=x[:E].copy(); r=x[E:]; y[:len(r)]+=r; return y
S_=np.tanh(fold(fx)*.55)*.9
vo=np.zeros((N,2)); duck=np.ones(N); room=filt(noise(.35),[300,5000],'band')*np.exp(-T(.35)*16); room/=np.sqrt((room**2).sum()); hall=[filt(noise(1.3),[400,5000],'band')*np.exp(-T(1.3)*4) for _ in (0,1)]
for i,l in V.items():
    a,sr=sfile.read(f"{VO}/{i}.wav"); he=i[0] in 'na'; a=filt(resample_poly(a,SR,sr),50 if he else 90,'high'); a=a+(.28 if he else .2)*filt(a,3200,'high'); a/=np.sqrt((a[np.abs(a)>.02]**2).mean()); a=np.tanh(a*.17*1.5)/1.5*(.8 if i=='y3' else 1)
    a=np.concatenate([a,np.zeros(int(1.2*SR))]); wet=.05 if i[0]=='n' else .09; L,R=a+wet*conv(a,room),a+wet*conv(a,np.roll(room,170))
    if i in ('y1','y3'): L,R=[x+.12*conv(a,b/np.sqrt((b**2).sum())) for x,b in zip((L,R),hall)]
    if i[0]=='r' or i=='w1': L,R=L*.88,R*1.08
    q=int(l['at']*SR); m=min(len(a),N-q); vo[q:q+m,0]+=L[:m]; vo[q:q+m,1]+=R[:m]; duck[max(0,q-3000):q+int(l['d']*SR)+2400]=.42
k=int(.09*SR); duck=np.convolve(duck,np.ones(k)/k,'same'); vos=fold(vo); D_=duck[:E]
m,_=sfile.read(W+'/score.wav'); m=np.vstack([m,np.zeros((max(0,N-len(m)),2))])[:N]
e=np.sqrt(np.maximum(np.convolve((m**2).mean(1)[::480],np.ones(150)/150,'same'),1e-9)); m*=np.interp(np.arange(N),np.arange(len(e))*480,np.clip((.16/e)**.7,0,9))[:,None]; m/=np.percentile(np.abs(m),99.8)
g=np.interp(tt,[0,.4,2.7,2.8,3.46,3.5,4.33,4.36,6.5,6.53,6.84,6.88,8.1,8.2,12.12,12.15,12.3,12.36,15.68,15.7,15.92,15.98,17.86,17.95,20.44,20.48,20.9,24.9,24.97,29.38,29.42,30.9,31.05,33.0,33.5,36.0,37.3,38.4,38.5,40,41.5,45],
 [.7,.85,.95,1,1,0,0,.72,.72,0,0,.6,.6,.95,.9,.05,.05,1,.92,.1,.1,1,1,.8,.85,0,.65,.75,0,0,1,.8,.5,.5,.8,.8,1,1,.8,.8,.6,0])
m=fold(np.tanh(m*.75*g[:,None])*.62)*np.interp(D_,[.42,1],[.5,1])[:,None]; S_*=D_[:,None]
S_*=np.interp(tt[:E],[24.95,25,28.65,28.7,29.35,29.4,31,31.2],[1,.62,.62,1,1,.72,.72,1])[:,None]; m*=np.interp(tt[:E],[29.3,29.4,31,31.2,33,33.4],[1,.8,.8,1.5,1.5,1])[:,None]
for n,x in (('narration',vos),('music',m),('sfx',S_)): sfile.write(f'{OUT}/{n}.wav',np.clip(x,-1,1).astype(np.float32),SR,subtype='PCM_16')
db=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1)
for i,l in V.items(): a=slice(int(l['at']*SR),int((l['at']+l['d'])*SR)); print(i,[db(x[a]) for x in (vos,m,S_)],end='  ')
print('\nloudest non-voice',sorted(((db((m+S_)[k:k+SR//2]),k/SR) for k in range(0,E-SR//2,SR//2)),reverse=True)[:6])
print('silence 25-28.7',[ (round(k/SR,2),db((m+S_+vos)[k:k+SR//4])) for k in range(25*SR,int(28.7*SR),SR//4)])
j=(m+S_+vos).mean(1); print('loop join step',abs(j[0]-j[-1]).round(4),'typical',np.abs(np.diff(j)).max().round(3))
