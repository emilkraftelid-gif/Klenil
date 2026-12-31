"""SFX + stems for 'What if you could control the subtitles'. usage (project root): python audio/subs/mix.py work_dir
Everything ringing past the last frame is folded back to the start, so the audio loops as cleanly as the picture."""
import sys, json, numpy as np, soundfile as sfile
sys.path.insert(0,'audio')
from synth import *
from scipy.signal import resample_poly
W=sys.argv[1]; VO='audio/subs/vo'; OUT='public/audio/subs'; END=43; E=END*SR
V={l['id']:l for l in json.load(open('src/subs/vo.json'))}; at=lambda i,o=0: V[i]['at']+o
def clack(f=300,g=1): d=.13; return (np.sin(2*np.pi*f*T(d))*env(d,.001,42)+.6*np.sin(2*np.pi*f*2.7*T(d))*env(d,.001,60)+filt(noise(d),[900,5000],'band')*env(d,.0006,75)*.9)*g
def pop(f=420): t=T(.11); return np.sin(2*np.pi*np.cumsum(f*(1+2.2*(t/.11)**2))/SR)*env(.11,.002,16)
def boing(f=170,d=.7): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-t*5)*np.sin(2*np.pi*13*t)))/SR+1.5*np.sin(2*np.pi*f*2*t)*np.exp(-t*7))*env(d,.002,5)
def squeak(f=900,d=.14): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.sin(np.pi*t/d)))/SR)*env(d,.01,10)
def metal(f=140,d=.9): t=T(d); return sum(a*np.sin(2*np.pi*f*m*t+m)*np.exp(-t*p) for m,a,p in ((1,1,5),(2.76,.7,7),(5.4,.5,10),(8.93,.35,14)))*np.minimum(1,t/.001)+filt(noise(d),2500,'high')*env(d,.001,30)*.5
def strings(d,ps,g=1,decay=2.2):
    t=T(d); x=0
    for p in ps: f=440*2**((p-69)/12); x=x+sum(np.sin(2*np.pi*f*m*(1+.0004*m*m)*t+p*m)/m**1.1*np.exp(-t*(decay+m*.7)) for m in range(1,9))
    return x*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.02)*g/len(ps)**.6
def pixels(d,up=False):
    n=int(d*SR); x=np.zeros(n); q=0
    while q<n-600:
        f=rng.choice([330,440,660,880,1320,1760,2640])*(1+(q/n if up else -.4*q/n)); L=int(rng.uniform(.006,.022)*SR); s=np.sign(np.sin(2*np.pi*f*np.arange(L)/SR))*np.linspace(1,0,L)*rng.uniform(.2,1); e=min(n,q+L); x[q:e]+=s[:e-q]; q+=int(rng.uniform(.004,.026)*SR)
    return filt(x,6500)
def tape(d=.4,f0=420,f1=40): t=T(d); f=f0*(f1/f0)**(t/d); ph=2*np.pi*np.cumsum(f)/SR; return (np.sin(ph)+.5*np.sin(2.01*ph)+.3*np.sin(3.98*ph))*.5*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.05)
def laser(d): t=T(d); return np.tanh(sum(np.sin(2*np.pi*f*t+2.5*np.sin(2*np.pi*55*t)) for f in (110,220.7,663,1330))*.8)*np.minimum(1,t/.015)*np.minimum(1,(d-t)/.05)+filt(noise(d),3000,'high')*.12
def word(t,w=300,g=.3,n=1):
    for k in range(n): put(clack(w*(1+.05*k)*rng.uniform(.94,1.06)),t+.09+k*.022,g*.5,rng.uniform(-.3,.3))
    put(thud()[:7000],t+.1,g*.55)
# ---- falling-piano whistle, runs through the loop point
d=2.2; t=T(d); f=2500*(620/2500)**(t/d); wh=(np.sin(2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*6.5*t)))/SR)+.18*np.sin(4*np.pi*np.cumsum(f)/SR))*np.interp(t,[0,.5,1.7,2.12,2.2],[0,.45,1,.9,0]); air=filt(noise(d),[300,1800],'band')*np.interp(t,[0,1,2.2],[0,.35,.9])
put(wh,42.0,.2); put(air,42.0,.3)
# 1
for i,(o,k) in enumerate(((.0,2),(.15,1),(.42,6))): word(at('n1',o),340-i*30,.4,k)
put(whoosh(.96,200,2600,.95),1.18,.6); put(whoosh(.25),1.05,.35); word(at('n1',1.2),280,.35,5); word(at('n1',1.6),260,.3,3); word(at('n1',1.76),220,.42,4)
put(whoosh(.75,120,900,.95),2.14,.6); put(thud(),2.16,.45)
for k in range(4): put(heart(),2.2+k*.17,.25)
# 2 slow motion: tape stop, held breath
put(tape(.55,500,38),2.86,.5); put(boom(1.2),2.9,.45); put(filt(noise(1.8),[180,700],'band')*np.sin(np.pi*T(1.8)/1.8),2.95,.12)
for k in range(4): put(heart(),3.0+k*.45,.32)
put(boing(150,.8),3.48,.42); put(chime((1568,2093),.05,1),3.5,.1); put(whoosh(.2),3.74,.3)
for k in range(5): put(squeak(500+k*60,.05),3.9+k*.028,.14)
put(pop(300),4.05,.65); put(boing(260,.35),4.07,.2); put(whoosh(.32,300,4000,.8),4.42,.5)
put(boom(1.4),4.72,.7); put(metal(220,.7),4.72,.4); put(chime((784,988,1175,1568,1976),.045,1.4),4.74,.24); put(zap(.3),4.72,.35); put(tape(.35,60,520),4.74,.35); put(boing(110,.8),4.85,.3); put(chime((1319,1760),.06,.6),4.98,.14)
# 3
for o,k in ((0,4),(.33,2),(.6,8)): word(at('n2',o),320,.28,k)
for o,k in ((1.33,6),(1.58,3),(1.85,4),(2.12,5)): word(at('n2',o),300,.26,k)
for i,(f,dd) in enumerate(((1568,.14),(1760,.12),(1976,.22),(1760,.12))): tt=T(dd); put(np.sin(2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*7*tt)))/SR)*np.minimum(1,tt/.02)*np.minimum(1,(dd-tt)/.03),6.66+sum((.18,.16,.26,.16)[:i]),.09)
put(whoosh(.22),7.7,.35); put(whoosh(.3,500,5000,.5),8.52,.3); put(chime((1175,1480,1760,2349),.05,1.2),8.66,.17)
for o,k in ((0,2),(.28,6),(.62,3),(.74,5)): word(at('s1',o),330,.24,k)
put(whoosh(1.3,200,5200,.95),9.24,.42); word(at('s1',1.52),300,.24,6); word(at('s1',1.9),240,.4,7); put(chime((1319,1661,1976,2637),.045,1.4),9.86,.16)
# 4 broke -> rich
for o,k in ((0,9),(.62,3),(.8,10)): word(at('n3',o),330,.22,k)
put(boom(.7),at('n3',1.42),.55); word(at('n3',1.32),190,.6,5); put(squeak(300,.3),11.15,.1); put(whoosh(.2,300,4000,.8),12.44,.45); put(filt(noise(.16),[900,6000],'band')*env(.16,.0008,34),12.62,.8); put(thud(),12.62,.4)
for k in range(13): put(blip(700+k*90,.04),12.64+.4*(1-(1-k/13)**.6),.2)
put(boom(1.1),13.02,.6); put(chime((2093,2637,3136),.03,1.6),13.02,.24); put(metal(1250,.5),13.04,.28); put(metal(1680,.6),13.13,.3)
for k in range(40): put(sum(np.sin(2*np.pi*f*T(.13))*env(.13,.0008,30) for f in (rng.uniform(3200,4200),rng.uniform(5200,7000))),13.1+rng.uniform(0,1.15)**1.1,.06,rng.uniform(-.7,.7))
put(blip(520,.09),13.4,.3); put(metal(900,.2),13.4,.1); word(at('n3b'),260,.38,5)
# 5 weak -> strong
for o,k in ((0,2),(.12,3),(.3,4),(.58,5),(1.04,4)): word(at('n4',o),330,.22,k)
for k in range(8): put(squeak(420+30*(k%2),.05),14.7+k*.13,.07)
put(tape(.35,240,70),at('n4',1.42),.3); put(boom(.6),at('n4',1.52),.4); put(metal(1400,.2),16.3,.16); put(whoosh(.18,300,4500,.8),16.36,.45); put(thud(),16.52,.65); put(shatter(),16.52,.4); put(filt(noise(.5),900)*env(.5,.002,8),16.52,.7)
put(boom(1.6),16.86,.85); put(metal(95,.9),16.86,.35); t=T(.35); put(np.sin(2*np.pi*np.cumsum(np.linspace(110,420,len(t))*(1+.06*np.sin(2*np.pi*24*t)))/SR)*env(.35,.02,4),16.9,.35)
for k in range(4): put(filt(noise(.14),700)*env(.14,.01,18),17.12+k*.24,.4); put(squeak(260,.1),17.12+k*.24,.1)
word(at('n4b'),220,.42,8)
# 6 never fly
for o,k in ((0,3),(.16,2),(.28,5),(.52,5)): word(at('n5',o),320,.24,k)
word(at('n5',.95),200,.5,4); put(whoosh(.24,300,4500,.8),19.46,.5); put(thud(),19.66,.85); put(filt(noise(.12),[700,5000],'band')*env(.12,.0008,40),19.66,.8); put(whoosh(.6,400,6000,.1),19.66,.5); put(chime((1175,1480,1760,2349),.05,1.1),19.72,.2)
put(tape(.3,90,420),19.86,.3); put(boom(1.5),20.12,.8); put(whoosh(.5,300,8000,.3),20.1,.6); put(filt(noise(1.15),[250,2400],'band')*np.interp(T(1.15),[0,.1,1,1.15],[0,1,1,.2]),20.38,.32); put(whoosh(.35),20.32,.4); put(whoosh(.3),21.36,.4)
for o,k in ((0,4),(.36,4),(.6,5)): word(at('n5b',o),300,.24,k)
put(laser(.42),21.6,.34); put(chime((2637,3520),.03,.4),21.58,.12)
put(boom(2.4),22.02,1.0); put(shatter(),22.03,.3); put(strings(2.2,[33,40,45,46,52,57,58,61,64,68,70,73,77,80]),22.02,.75); put(filt(noise(.8),1600)*env(.8,.001,6),22.02,.8)
for k in range(16): put(strings(.5,[rng.integers(48,92)],1,6),22.15+rng.uniform(0,.85),.16,rng.uniform(-.6,.6))
# 7 anger
put(filt(noise(2.4),220)*env(2.4,.02,1.3),23.0,1.0); put(boom(2),23.22,.85); put(zap(.3),23.16,.3)
for t0 in (23.72,24.5,25.17): put(filt(noise(.9),[80,3200],'band')*env(.9,.001,6),t0,.5); put(zap(.22),t0,.22)
put(filt(noise(4.9),[1400,6000],'band')*np.interp(T(4.9),[0,.4,4.5,4.9],[0,1,1,0]),23.0,.035)
word(at('n6',.46),280,.25,4); word(at('n6',.84),200,.4,2); word(at('n6',1.08),200,.35,6)
put(tape(.45,600,60),25.3,.3); put(metal(1300,.4),25.42,.16); put(thud(),25.36,.35)
for w,g in ((0,.7),(.62,.6),(1.05,.7)): put(boom(.8),at('n7',w),g); put(metal(105,.6),at('n7',w),.35)
put(boom(2.2),at('n7',1.72),1.0); put(metal(70,1.3),at('n7',1.72),.55)
# 8 deletion
put(pixels(3.0),27.92,.13); word(at('s2'),260,.3,2); word(at('s2',.3),220,.3,3)
for k in range(16): put(blip(880 if k%2 else 740,.05),28.9+k*.128,.09+.006*k)
put(whoosh(.35,300,4000,.7),28.84,.35); put(chime((1760,2349,2960),.05,1.2),29.0,.2); put(whoosh(.3),29.5,.3)
for t0 in (29.32,29.67,29.97): put(boing(330,.22),t0,.26); put(thud()[:8000],t0+.28,.3)
put(filt(noise(.25),[600,5000],'band')*np.repeat(rng.random(25),480),30.12,.35); put(metal(700,.4),30.26,.35); put(pop(240),30.24,.4); put(whoosh(.34,300,5000,.85),30.6,.6)
put(boom(1.8),30.94,1.0); put(metal(150,.9),30.94,.5); put(shatter(),30.95,.25); put(chime((523,659,784,1047),.07,.9),31.0,.2)
# 9
for o in (0,.88,1.0,1.12,1.9): put(clack(420),at('n8',o),.12)
put(blip(1200,.06),33.12,.12); put(tape(.5,300,120),33.2,.18); put(zap(.25),33.86,.3); put(pixels(1.1,True),34.05,.2); put(whoosh(1.1,300,9000,.97),34.0,.5)
for i,o in enumerate((0,.32,.5,.68,.86)): put(thud(),at('n9',o),.35)
put(tape(.3,900,30),34.92,.55); put(metal(500,.25),34.72,.18)
# 10 birdsong, microphone, idea
for k in range(9):
    f0=rng.uniform(2900,4300); t0=35.45+k*.29+rng.uniform(0,.12)
    for j in range(int(rng.integers(2,5))): put(np.sin(2*np.pi*np.cumsum(np.linspace(f0,f0*rng.uniform(1.08,1.3),int(.06*SR)))/SR)*env(.06,.01,12),t0+j*.085,.03,rng.uniform(-.8,.8))
put(pixels(.65,True),35.25,.09); put(chime((1047,1319,1568),.05,.9),35.9,.1); t=T(.5); put(np.sin(2*np.pi*np.cumsum(np.linspace(1500,620,len(t)))/SR)*np.minimum(1,t/.05)*np.minimum(1,(.5-t)/.02),36.16,.1)
put(filt(noise(.1),[400,3000],'band')*env(.1,.001,40),36.66,.6); put(thud()[:9000],36.66,.4); t=T(.45); put(np.sin(2*np.pi*2750*t)*np.interp(t,[0,.12,.3,.45],[0,.6,1,0]),36.74,.035)
for t0 in (37.52,37.74): put(np.tanh(sweep(.22,170,70)*env(.22,.002,16)*3),t0,.75); put(filt(noise(.05),[300,2000],'band')*env(.05,.001,60),t0,.5)
put(chime((1568,2093),.06,.8),37.28,.12)
for o,k in ((0,2),(.21,1),(.42,7),(.99,1),(1.08,5),(1.38,4),(1.68,5),(2.05,9)): word(at('s3',o),300 if o<2 else 200,.24 if o<2 else .5,k)
word(at('s4'),300,.22,4); word(at('s4',.36),260,.28,5); put(whoosh(.2),42.4,.25)
# ---- space, gates, fold the tail into the start
h=[filt(noise(1.5),[250,5500],'band')*np.exp(-T(1.5)*4.6) for _ in (0,1)]
for c in (0,1): fx[:,c]+=.14*conv(fx[:,c],h[c]/np.sqrt((h[c]**2).sum()))
tt=np.arange(N)/SR; fx*=np.interp(tt,[0,35.17,35.2,35.21,45],[1,1,.15,1,1])[:,None]
def fold(x): y=x[:E].copy(); r=x[E:]; y[:len(r)]+=r; return y
S_=np.tanh(fold(fx)*.55)*.9*np.interp(tt[:E],[21.9,22.0,22.9,23.0],[1,.68,.68,1])[:,None]   # piano explosion: big, but not louder than the ears can take
vo=np.zeros((N,2)); duck=np.ones(N); big=[filt(noise(1.5),[180,3600],'band')*np.exp(-T(1.5)*3.4) for _ in (0,1)]; room=filt(noise(.35),[300,5000],'band')*np.exp(-T(.35)*16); room/=np.sqrt((room**2).sum())
for i,l in V.items():
    a,sr=sfile.read(f"{VO}/{i}.wav"); deep=i[0]=='s' or i in('n6','n7'); a=filt(resample_poly(a,SR,sr),50 if deep else 80,'high'); a=a+.25*filt(a,3200,'high'); a/=np.sqrt((a[np.abs(a)>.02]**2).mean()); a=np.tanh(a*.17*1.5)/1.5
    if i in ('n8','n9'): pass
    if i=='n9': k=int((35.06-l['at'])*SR); a=a[:k]*np.minimum(1,np.arange(min(k,len(a)))[::-1]/400)
    a=np.concatenate([a,np.zeros(int(1.2*SR))]); L=R=a
    if i in ('n6','n7'): L,R=[a+.34*conv(a,b/np.sqrt((b**2).sum())) for b in big]
    elif i in ('s3',): p=filt(a,[220,5200],'band'); e=np.concatenate([np.zeros(int(.11*SR)),p])[:len(a)]; L=a*.8+p*.35+.16*e; R=a*.8+p*.35+.10*np.roll(e,900)
    else: L,R=a+.05*conv(a,room),a+.05*conv(a,np.roll(room,170))
    q=int(l['at']*SR); m=min(len(a),N-q); vo[q:q+m,0]+=L[:m]; vo[q:q+m,1]+=R[:m]; duck[max(0,q-3000):q+int(l['d']*SR)+3000]=.42
k=int(.09*SR); duck=np.convolve(duck,np.ones(k)/k,'same'); vos=fold(vo); D_=duck[:E]
m,_=sfile.read(W+'/score.wav'); m=np.vstack([m,np.zeros((max(0,N-len(m)),2))])[:N]
e=np.sqrt(np.maximum(np.convolve((m**2).mean(1)[::480],np.ones(150)/150,'same'),1e-9)); m*=np.interp(np.arange(N),np.arange(len(e))*480,np.clip((.16/e)**.7,0,9))[:,None]; m/=np.percentile(np.abs(m),99.8)
g=np.interp(tt,[0,2.84,2.92,4.7,4.72,7.8,9.2,10.6,22,22.95,25.1,27.8,30.9,31.3,33.8,35.0,35.12,35.6,35.7,36.7,38,40.7,41.2,42.0,43,45],[.85,.85,.5,.55,.9,.7,.7,.85,.95,.9,.95,.8,.95,.6,.65,.95,0,0,.4,.6,.55,.65,.0,0,.8,.8])
m=fold(np.tanh(m*.75*g[:,None])*.62)*np.interp(D_,[.42,1],[.5,1])[:,None]; S_*=D_[:,None]
for n,x in (('narration',vos),('music',m),('sfx',S_)): sfile.write(f'{OUT}/{n}.wav',np.clip(x,-1,1).astype(np.float32),SR,subtype='PCM_16')
db=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1)
for i,l in V.items(): a=slice(int(l['at']*SR),int((l['at']+l['d'])*SR)); print(i,[db(x[a]) for x in (vos,m,S_)],end='  ')
print('\nloudest non-voice', max((db((m+S_)[k:k+SR//2]),k/SR) for k in range(0,E-SR//2,SR//2)))
