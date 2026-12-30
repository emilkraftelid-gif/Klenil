"""Orchestral score -> MIDI -> FluidSynth (FluidR3 GM soundfont). usage: lies/music.py out_dir soundfont"""
import sys, subprocess, mido, random
out, sf = sys.argv[1], sys.argv[2]
random.seed(4); TPB=480; BPM=120; ev=[]   # 120bpm: 1 beat = .5s
PROG=dict(trem=44,str=48,pizz=45,celli=42,brass=61,horn=60,choir=52,timp=47,harp=46,mar=12,glock=9,piano=0,bass=43,vln=40,tuba=58,epno=11)
CH={k:(i if i<9 else i+1) for i,k in enumerate(list(PROG)[:15])}
def n(inst,t,d,p,v=90):
    ch=9 if inst=='dr' else CH[inst]; t+=random.uniform(0,.006)
    ev.append((t,1,mido.Message('note_on',channel=ch,note=p,velocity=max(1,min(127,int(v)))))); ev.append((t+d,0,mido.Message('note_off',channel=ch,note=p)))
def cc(inst,t,c,v): ev.append((t,-1,mido.Message('control_change',channel=CH[inst],control=c,value=int(max(0,min(127,v))))))
def swell(inst,a,b,v0,v1):
    for i in range(25): cc(inst,a+(b-a)*i/24,11,v0+(v1-v0)*i/24)
for k in CH: ev.append((0,-2,mido.Message('program_change',channel=CH[k],program=PROG[k]))); cc(k,0,11,115); cc(k,0,91,70)
for k,p in dict(vln=40,harp=88,pizz=76,horn=48,celli=80,glock=90,mar=44).items(): cc(k,0,10,p)
# 1 hook: lonely piano + dread, stab, rewind gap
swell('trem',0,3.4,50,127)
for p in (50,57,61): n('trem',0,3.4,p,80)
for i,(p,d) in enumerate(((69,.5),(65,.5),(64,.5))): n('piano',.1+i*.5,1,p,84)
for t in (1.5,2.7): n('timp',t,.6,38,110); n('brass',t,.5,38,92); n('brass',t,.4,44,84)
for p in (62,66,69): n('choir',1.9,1.1,p,70)
for i in range(6): n('celli',2.7+i*.125,.1,38,90+i*5)
# 2 the rule: bouncy
prog=[(48,(60,64,67)),(41,(60,65,69)),(45,(60,64,69)),(43,(59,62,67))]
t=4.0;b=0
while t<10.1:
    r,ch=prog[(b//4)%4]; n('pizz',t,.2,r-(12 if b%2==0 else 5),98); n('dr',t,.1,36 if b%2==0 else 39,86)
    for p in ch: n('pizz',t+.25,.14,p,78)
    a=ch+(ch[0]+12,)
    for k in range(2): n('mar',t+k*.25,.2,a[(b*3+k)%4]+12,84)
    for k in range(4): n('dr',t+k*.125,.05,42,56 if k%2 else 36)
    if b%4==3: n('glock',t+.25,.3,ch[2]+24,72)
    t+=.5;b+=1
for i,p in enumerate((79,76,72,67,64,60,55)): n('mar',5.78+i*.05,.1,p,100)
for i,p in enumerate((67,72,76,79)): n('brass',8.5+i*.25,.2 if i<3 else .7,p,84)
swell('trem',10.2,11.4,40,125)
for p in (38,45,51,57,63): n('trem',10.2,1.2,p,96)
n('tuba',10.2,1.2,26,96)
# 3 robot attack: industrial ostinato
T0=11.42
for p in (26,32,38,44,50,56): n('brass',T0,1.0,p,124)
n('dr',T0,2,49,124); n('timp',T0,1,38,127); n('tuba',T0,1.2,26,122)
def drive(a,b,root,v0,v1,step=.125):
    k=0; tt=a
    while tt<b-.02:
        v=v0+(v1-v0)*(tt-a)/(b-a); n('celli',tt,step*.8,root+(0,0,12,0,1,0,12,3)[k%8],v); 
        if k%2==0: n('bass',tt,step*1.6,root-12,v-4)
        if k%4==0: n('dr',tt,.1,36,v); n('timp',tt,.2,root,v-14)
        if k%8==4: n('dr',tt,.1,38,v-6)
        tt+=step;k+=1
drive(12.0,14.7,38,98,108); 
for t in (12.0,12.95,13.7): 
    for p in (38,45,50,53): n('brass',t,.4,p,110)
swell('trem',14.7,17.4,40,100)
for p in (57,58,62): n('trem',14.7,2.7,p,74)
for i in range(11): n('pizz',14.7+i*.25,.2,(50,53,51,50)[i%4],70+i*2)
for i,p in enumerate((62,66,69,74,78,81)): n('harp',17.4+i*.06,.6,p,92); n('glock',17.4+i*.06,.5,p+12,66)
# 4 lies: cartoon chase, up a tone each lie, falling run on each shrink
for k,(a,h,b) in enumerate(((17.9,18.98,19.5),(19.5,20.82,21.3),(21.3,22.55,23.15))):
    drive(a,h,38+k*2,90+k*7,100+k*8); t=a
    while t<h-.1: 
        for p in (62+k*2,65+k*2,69+k*2): n('pizz',t+.125,.1,p,80+k*6)
        t+=.25
    for i in range(12): n('mar',h+i*.032,.08,96-i*(2+k),108); n('pizz',h+i*.032,.08,84-i*(2+k),90)
    for p in (38+k*2,44+k*2,50+k*2): n('brass',h,.35,p,116)
for i,p in enumerate((55,54,53,52)): n('tuba',23.2+i*.17,.16 if i<3 else .4,p-12,100); n('pizz',23.2+i*.17,.15,p,84)
drive(23.95,25.7,41,92,112)
for p in (57,60,65): n('trem',23.95,1.75,p,92)
# 5 countdown then silence, solo piano for mum
for i in range(3):
    for p in (26,38,44+i,50+i,57+i): n('brass',25.7+i*.5,.4,p,120)
    n('timp',25.7+i*.5,.4,38,124); n('dr',25.7+i*.5,.6,49,96)
drive(25.7,27.15,38,112,126,.0625*2)
for i,(t,p) in enumerate(((29.7,62),(30.1,65),(30.5,69),(30.95,67),(31.4,66),(31.75,69),(32.1,74),(32.45,73),(32.8,71),(33.1,69))): n('piano',t,1.0,p,72)
swell('str',29.7,33.4,30,95)
for t,c,d in ((29.7,(50,57,65),1.7),(31.4,(43,55,59,62),1.0),(32.4,(45,57,61,64),1.0)):
    for p in c: n('str',t,d,p,80)
    n('piano',t,d,c[0],62)
for i in range(10): n('timp',35.0+i*.055,.05,38,60+i*7)
for p in (50,57,62,69,74): n('trem',35.0,.6,p,100+0)
# 6 dash, slam, warm finale in D
drive(35.65,36.9,38,104,122)
for i in range(10): n('str',35.65+i*.125,.12,62+i,104)
for p in (38,50,57,62,66,69,74): n('brass',36.95,1.1,p,120); n('str',36.95,1.1,p+(12 if p<60 else 0),108)
n('dr',36.95,2,49,122); n('timp',36.95,1,38,126)
for i,p in enumerate((74,78,81,86,90)): n('glock',37.27+i*.07,.8,p,92)
for i in range(10): n('harp',38.15+i*.045,.5,98-i*3,84)
for i,p in enumerate((62,66,69,74)): n('harp',38.62+i*.04,1,p,90)
bars=[(39.1,(43,50,59,62,67)),(40.45,(45,52,61,64,69)),(41.4,(47,54,62,66,71)),(42.1,(43,50,59,62,67)),(42.85,(45,52,61,64,69)),(43.55,(38,50,57,62,66))]
for i,(t,c) in enumerate(bars):
    d=(bars[i+1][0] if i+1<len(bars) else 45.2)-t
    for p in c[1:]: n('str',t,d,p,84)
    for p in c[3:]: n('choir',t,d,p+12,62)
    n('bass',t,d,c[0]-12 if c[0]>40 else c[0],84); a=[c[0],c[1],c[2],c[3],c[4],c[3],c[2],c[1]]; k=0
    while k*.17<d-.02: n('piano',t+k*.17,.6,a[k%8]+12,62); k+=1
for t,p,d in ((39.1,71,.6),(39.7,74,.7),(40.45,76,.5),(40.95,73,.45),(41.4,74,.7),(42.1,79,.4),(42.5,78,.35),(42.85,76,.7),(43.55,78,.5),(44.05,81,.4),(44.45,86,1)): n('piano',t,d+.4,p,96); n('vln',t,d,p,88)
ev.sort(key=lambda e:(e[0],e[1])); m=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(BPM)))
last=0
for t,_,msg in ev: k=int(t*TPB*2); msg.time=max(0,k-last); last=max(last,k); tr.append(msg)
m.save(out+'/score.mid')
subprocess.run(['fluidsynth','-ni','-q','-g','0.55','-R','1','-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.6','-o','synth.polyphony=512','-r','48000','-F',out+'/score.wav',sf,out+'/score.mid'],check=True)
