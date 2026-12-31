"""Orchestral score -> MIDI -> FluidSynth (FluidR3 GM soundfont). usage: subs/music.py out_dir soundfont"""
import sys, subprocess, mido, random
out, sf = sys.argv[1], sys.argv[2]
random.seed(4); TPB=480; BPM=120; ev=[]   # 120bpm: 1 beat = .5s
PROG=dict(trem=44,str=48,pizz=45,slap=36,brass=61,choir=52,timp=47,harp=46,mar=12,glock=9,piano=0,clav=7,gtr=30,organ=19,celli=42)
CH={k:(i if i<9 else i+1) for i,k in enumerate(list(PROG)[:15])}
def n(inst,t,d,p,v=90):
    ch=9 if inst=='dr' else CH[inst]; t+=random.uniform(0,.006)
    ev.append((t,1,mido.Message('note_on',channel=ch,note=p,velocity=max(1,min(127,int(v)))))); ev.append((t+d,0,mido.Message('note_off',channel=ch,note=p)))
def cc(inst,t,c,v): ev.append((t,-1,mido.Message('control_change',channel=CH[inst],control=c,value=int(max(0,min(127,v))))))
def swell(inst,a,b,v0,v1):
    for i in range(25): cc(inst,a+(b-a)*i/24,11,v0+(v1-v0)*i/24)
for k in CH: ev.append((0,-2,mido.Message('program_change',channel=CH[k],program=PROG[k]))); cc(k,0,11,115); cc(k,0,91,70)
for k,p in dict(harp=88,pizz=76,celli=80,glock=90,mar=44,clav=84,gtr=46).items(): cc(k,0,10,p)

def hit(t,ch,v=120,d=.5,cym=True):
    for p in ch: n('brass',t,d,p,v)
    n('timp',t,.8,ch[0]-12 if ch[0]>45 else ch[0],v); n('dr',t,.1,36,122)
    if cym: n('dr',t,2,49,v)
def beat(a,b,ch,skip=(),lead=None):
    """120 bpm funk bar pattern, 16ths = .125 s"""
    k=0; t=a
    while t<b-.03:
        if not any(x<=t<y for x,y in skip):
            r,cs=ch[(k//16)%len(ch)]; s=k%16
            if s in (0,6,10): n('dr',t,.1,36,112)
            if s in (4,12): n('dr',t,.1,38,108); n('dr',t,.1,39,84)
            n('dr',t,.05,46 if s==14 else 42,(82,44,64,44)[s%4])
            bl={0:0,3:12,6:0,7:10,10:7,11:12,14:10}.get(s)
            if bl is not None: n('slap',t,.11,r+bl,108)
            if s in (2,5,8,13): 
                for p in cs: n('clav',t,.07,p,88)
            if s in (0,):
                for p in cs: n('brass',t,.14,p+12 if p<60 else p,82)
        t+=.125;k+=1
# 1 the piano is falling
swell('trem',0,2.9,84,127)
for p in (50,56,62,68): n('trem',0,2.95,p,92)
for i in range(23): n('celli',i*.125,.09,(38,38,39,38)[i%4],88+i)
for i in range(6): n('timp',.0+i*.5,.3,38,96+i*4)
for t in (1.18,2.14): hit(t,(38,44,50,56),104,.3)
for i in range(8): n('piano',2.14+i*.09,.12,40+i*3,80+i*4)
# 2 slow motion
for i,(p) in enumerate((74,81,79,86,83,90,88,93)): n('harp',2.95+i*.11,1.2,p,64); n('glock',2.95+i*.11,.6,p,38)
for p in (57,64,69,73): n('choir',2.95,1.75,p,50)
for i in range(5): n('pizz',3.42+i*.25,.12,57,66)
for i,p in enumerate((69,71,73,76,78,81)): n('mar',4.42+i*.05,.1,p,88)
hit(4.72,(45,52,57,61,64),118,.7); 
for i,p in enumerate((81,85,88,93)): n('glock',4.74+i*.05,.9,p,92); n('harp',4.74+i*.05,.9,p,84)
# 3 sneaky walk
t=5.3;k=0
while t<7.8:
    n('pizz',t,.16,(45,52,44,52,43,52,42,41)[k%8],96)
    if k%2: 
        for p in (61,64): n('pizz',t,.1,p,70)
    n('dr',t,.05,37 if k%2 else 42,60)
    if k%4==3: n('mar',t+.125,.1,76,76)
    t+=.25;k+=1
for i,p in enumerate((76,75,74,73)): n('mar',7.36+i*.09,.1,p,84)
swell('str',7.85,10.6,36,125); swell('trem',7.85,10.6,30,125)
for t,c,d in ((7.85,(45,57,60,64),1.4),(9.24,(41,53,60,65,69),.75),(9.98,(43,55,59,65,67,71),.62)):
    for p in c: n('str',t,d,p,88); n('trem',t,d,p+12,62)
for i in range(22): n('harp',7.9+i*.125,.4,(69,72,76,81)[i%4]+(0 if i<11 else 5),58+i*2)
for i in range(8): n('dr',9.9+i*.0875,.05,38,50+i*9)
# 4-6 funk while he edits
PROGR=[(33,(57,60,64)),(29,(57,60,65)),(31,(55,59,62)),(28,(56,59,62))]
beat(10.6,20.35,PROGR,skip=((12.5,13.02),(16.42,16.86),(19.52,19.68)))
for i in range(14): n('clav',12.62+i*.029,.03,57+(i*5)%19,70+i*3)
hit(13.02,(45,52,57,61,64,69),124,.55)
for i,p in enumerate((69,73,76,81,85,88,93)): n('glock',13.04+i*.045,.7,p,96)
for i in range(6): n('pizz',15.0+i*.12,.08,48-i,60)
hit(16.86,(40,47,52,56,59,64),126,.6)
for t,p in ((16.86,40),(17.1,40),(17.23,43),(17.35,45),(17.6,40),(17.73,47),(17.85,45)):
    for q in (0,7,12): n('gtr',t,.22 if t>17 else .24,p+q,104)
for i,p in enumerate((57,60,64,69,72,76)): n('brass',19.68+i*.06,.12 if i<5 else .4,p,108)
swell('str',20.05,22,70,127)
for i in range(10): n('dr',20.08+i*.03,.03,38,50+i*7)
FL=((20.38,.36,69),(20.75,.12,69),(20.88,.12,71),(21.0,.36,73),(21.38,.12,76),(21.5,.5,81))
for t,d,p in FL:
    for o in (0,-12,-5): n('brass',t,d,p+o,116)
    n('str',t,d,p+12,100)
for k in range(13): n('celli',20.38+k*.125,.1,(45,52,57,52)[k%4],108); n('dr',20.38+k*.125,.05,42,70); 
for t in (20.38,20.88,21.38,21.88): n('dr',t,.1,36,118)
for t in (20.63,21.13,21.63): n('dr',t,.1,38,112)
hit(22.02,(45,52,57,61,64,69),127,.8)
for p in (69,73,76,81): n('str',22.02,.85,p,104)
# 7 the narrator snaps
for p in (26,33,38,39,45): n('organ',22.98,2.05,p,100)
swell('choir',22.98,25,80,127)
for t,c in ((22.98,(50,56,57,62)),(24.0,(51,57,60,63))):
    for p in c: n('choir',t,1.02,p,104); n('trem',t,1.02,p+12,96)
hit(23.23,(26,32,38,44,50),124,.6)
for i in range(16): n('timp',23.6+i*.09,.08,38,60+i*4)
A=25.15
for i,w in enumerate((0,.62,1.05)): hit(A+w,(26+i,33+i,38+i,44+i,50+i),116+i*3,.36); [n('choir',A+w,.4,p+i,112) for p in (50,57,62,65)]
hit(A+1.72,(26,32,38,44,50,56),127,1.0)
for p in (38,44,50,56,62,68): n('choir',A+1.72,1.1,p,118); n('organ',A+1.72,1.0,p-12,100)
# 8 deletion
k=0;t=27.9
while t<30.6:
    r=38+int((t-27.9)/.68); v=88+(t-27.9)*11
    n('celli',t,.08,r+(0,0,12,0,1,0,13,12)[k%8],v); n('pizz',t,.07,r+24,v-26)
    if k%4==0: n('timp',t,.15,r,v-4); n('dr',t,.1,36,v)
    if k%4==2: n('dr',t,.05,37,v-20)
    t+=.115;k+=1
swell('trem',28.86,30.9,40,127)
for p in (62,68,74): n('trem',28.86,2.0,p,92)
for i in range(9): n('harp',30.22+i*.03,.3,62+i*3,84)
hit(30.94,(41,48,53,57,60,65),124,.5)
for i,p in enumerate((77,81,84,89)): n('glock',30.96+i*.05,.7,p,88)
# 9 he reads it out
for i,(t,p) in enumerate(((31.4,41),(31.65,48),(32.0,41),(32.28,40),(32.5,47),(32.9,39),(33.15,38))): n('pizz',t,.15,p,92); n('mar',t,.1,p+24,66)
for i,p in enumerate((62,61,60,59)): n('brass',33.3+i*.13,.12 if i<3 else .22,p,76)
swell('trem',33.9,35.1,70,127)
for i in range(38): n('trem',33.95+i*.03,.06,86-(i*7)%31,100); n('piano',33.95+i*.03,.05,96-i*2,86)
# 10 calm, then the new narrator
for t,p,d in ((35.75,72,.7),(36.0,76,.8),(36.25,79,.9)): n('piano',t,d,p,54)
for i,p in enumerate((74,79,83,86,91)): n('harp',36.68+i*.05,1.0,p,84); n('glock',36.68+i*.05,.8,p,66)
for p in (55,62,67,71): n('str',36.72,1.1,p,64)
t=38.1;k=0
while t<40.75:
    n('pizz',t,.16,(45,52,44,52,43,52,42,41)[k%8],92)
    if k%2:
        for p in (61,64): n('pizz',t,.1,p,72)
    n('dr',t,.05,37 if k%2 else 42,58); n('slap',t,.12,(33,33,32,32,31,31,30,29)[k%8],70)
    t+=.25;k+=1
for i,p in enumerate((64,63,62)): n('brass',40.86+i*.13,.12 if i<2 else .3,p-12,72)
swell('trem',42.05,43,20,84)
for p in (50,56,62,68): n('trem',42.05,.97,p,92)
for i in range(7): n('celli',42.125+i*.125,.09,(38,38,39,38)[(i+1)%4],62+i*4)
ev.sort(key=lambda e:(e[0],e[1])); m=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(BPM)))
last=0
for t,_,msg in ev: k=int(t*TPB*2); msg.time=max(0,k-last); last=max(last,k); tr.append(msg)
m.save(out+'/score.mid')
subprocess.run(['fluidsynth','-ni','-q','-g','0.55','-R','1','-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.6','-o','synth.polyphony=512','-r','48000','-F',out+'/score.wav',sf,out+'/score.mid'],check=True)
