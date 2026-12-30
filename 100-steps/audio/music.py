"""Orchestral score -> MIDI -> FluidSynth (FluidR3 GM soundfont). usage: music.py out_dir soundfont"""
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
# 1 hook 0-4: rising tremolo cluster, driving low ostinato
swell('trem',0,3.7,60,127)
for p in (50,57,62,65): n('trem',0,3.72,p,92)
for p in (74,77): n('trem',1.8,1.9,p,88)
for i in range(14): n('celli',i*.25+.05,.2,38 if i%4 else 50,98); n('bass',i*.25+.05,.2,26,90)
for t in (0,1.35,2.45,3.2): n('timp',t+.02,.6,38,118); n('brass',t+.02,.5,38,96); n('brass',t+.02,.5,45,88)
# 2 rule 5-9.9: playful pizz + marimba, C major
prog=[(48,(60,64,67)),(45,(60,64,69)),(41,(60,65,69)),(43,(59,62,67))]
def groove(t0,t1,full):
    t=t0;b=0
    while t<t1-.05:
        r,ch=prog[(b//4)%4]
        n('pizz',t,.2,r-(12 if b%2==0 else 5),96)
        for p in ch: n('pizz',t+.25,.15,p,74)
        a=ch+(ch[0]+12,)
        for k in range(2): n('mar',t+k*.25,.2,a[(b*2+k*3)%4]+12,86 if full else 70)
        if full:
            n('dr',t,.1,36,108 if b%2==0 else 70)
            if b%2: n('dr',t,.1,39,92); n('dr',t,.1,38,70)
            for k in range(4): n('dr',t+k*.125,.05,42,62 if k%2 else 40)
            for p in ch: n('brass',t+.25,.12,p,62)
            if b%4==3: n('glock',t+.25,.3,ch[2]+24,70)
        else:
            n('dr',t+.25,.05,70,50); n('dr',t,.05,37,48)
        t+=.5;b+=1
n('glock',5.27,.5,84,90); n('glock',5.35,.5,88,90); n('glock',5.43,.9,91,96)
for i,p in enumerate((60,64,67,72,76,79,84)): n('harp',5.25+i*.045,1,p,82)
groove(5.6,9.9,False)
for p in (73,74,79,80): n('trem',9.95,1.75,p,56)
n('timp',9.95,.7,36,96); n('pizz',10.55,.2,55,80); n('pizz',10.8,.2,54,80); n('pizz',11.05,.2,53,80); n('tuba',11.35,.4,40,86)
# 3 montage 11.9-16.35
mt=12.0; groove(mt,16.3,True)
for i,p in enumerate((67,69,72,76,74,72,69,67, 72,74,76,79,81,79,76,74)): n('vln',mt+i*.25,.23,p+12,68); n('glock',mt+i*.25,.2,p+12,46)
# 4 choice 17-26 : D minor suspense build
swell('trem',16.9,21.5,40,95)
for p in (50,57,62): n('trem',16.9,4.6,p,72)
for i in range(18): n('celli',17.5+i*.25,.2,(38,38,41,38,45,38,41,40)[i%8],64+i*2)
for t in (19.6,20.3,20.85): n('brass',t,.5,38,104); n('tuba',t,.5,26,104); n('timp',t,.6,38,112)
swell('str',21.4,26,45,120)
for t,cs in ((21.5,(50,57,65)),(23.05,(46,58,62)),(24.4,(43,55,62)),(25.3,(45,57,61))):
    d={21.5:1.55,23.05:1.35,24.4:.9,25.3:.72}[t]
    for p in cs: n('str',t,d,p,80); n('choir',t,d,p+12,52)
for i in range(18): n('piano',21.5+i*.25,.4,(62,65,69,65)[i%4]+12,46+i)
for i in range(6): n('timp',25.25+i*.125,.12,45,60+i*9)
# 5 three steps 26-28.25 then suspended
for i in range(18): n('celli',26+i*.125,.1,38 if i%3 else 50,108); n('bass',26+i*.125,.1,26,100)
for k in range(3):
    t=26.5+k*.75
    for p in (26,38,45,50+k): n('brass',t,.35,p,118)
    n('timp',t,.6,38,124); n('dr',t,.3,36,122); n('dr',t,.5,49,84)
swell('trem',28.3,33.35,22,124); swell('str',29.8,33.3,30,110)
for p in (81,82): n('trem',28.3,5.05,p,60)
for i,(p,d) in enumerate(((69,.7),(65,.5),(64,.5),(62,1.1))): n('piano',29.95+sum(x[1] for x in ((69,.7),(65,.5),(64,.5),(62,1.1))[:i]),d+.5,p,76)
for t,p,d in ((29.9,57,1.1),(31.0,58,1.0),(32.0,60,.7),(32.7,62,.65)): n('str',t,d,p,84); n('str',t,d,p-12,84); n('choir',t,d,p+12,70)
n('celli',29.9,3.4,38,80)
for i in range(16): n('timp',32.35+i*.0625,.06,45,40+i*5)
# 6 climax 34.4 : D major heroic
T=34.4
for p in (26,38,50,57,62,66,69,74): n('brass',T,1.7,p,122)
for p in (62,66,69,74,78): n('choir',T,1.8,p,112); n('str',T,1.8,p+(0),112)
n('dr',T,2,49,124); n('dr',T,2,57,118); n('timp',T,1,38,127); n('tuba',T,1.5,26,120)
bars=[(36.2,(43,55,59,62,67)),(37.05,(45,57,61,64,69)),(38.1,(50,57,62,66,69)),(39.1,(47,59,62,66,71)),(40.1,(43,55,59,62,67)),(41.1,(45,57,61,64,69)),(42.1,(45,57,61,64,69)),(42.7,(38,50,57,62,66))]
for i,(t,c) in enumerate(bars):
    d=(bars[i+1][0] if i+1<len(bars) else 45.3)-t
    for p in c[1:]: n('str',t,d,p,98); n('horn',t,d,p,80)
    for p in c[2:]: n('choir',t,d,p+12,78)
    n('bass',t,d,c[0]-12,100); n('celli',t,d,c[0],96); n('timp',t,.6,c[0] if c[0]>40 else 38,100)
    a=[c[1],c[2],c[3],c[4],c[2]+12,c[4],c[3],c[2]]; k=0
    while k*.125<d-.02 and t+k*.125<44.2: n('harp',t+k*.125,.5,a[k%8]+12,58); k+=1
mel=((36.2,71,.45),(36.65,74,.4),(37.05,76,.6),(37.65,73,.45),(38.1,78,.7),(38.8,76,.3),(39.1,74,.6),(39.7,78,.4),(40.1,79,.6),(40.7,78,.4),(41.1,76,.55),(41.65,73,.45),(42.1,76,.6),(42.7,78,1.0),(43.7,81,.6),(44.2,86,1.1))
for t,p,d in mel: n('vln',t,d,p,112); n('str',t,d,p,108); n('horn',t,d,p-12,104)
for t in (38.1,42.7): n('dr',t,2,49,96)
for i,p in enumerate((86,90,93,98)): n('glock',42.75+i*.12,1,p,78)
ev.sort(key=lambda e:(e[0],e[1])); m=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(BPM)))
last=0
for t,_,msg in ev: k=int(t*TPB*2); msg.time=max(0,k-last); last=max(last,k); tr.append(msg)
m.save(out+'/score.mid')
subprocess.run(['fluidsynth','-ni','-q','-g','0.55','-R','1','-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.6','-o','synth.polyphony=512','-r','48000','-F',out+'/score.wav',sf,out+'/score.mid'],check=True)
