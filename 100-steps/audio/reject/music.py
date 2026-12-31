"""Score for 'What if every rejection doubled your money' -> MIDI -> FluidSynth (FluidR3 GM soundfont). usage: reject/music.py out_dir soundfont"""
import sys, subprocess, mido, random
out, sf = sys.argv[1], sys.argv[2]
random.seed(7); TPB=480; ev=[]   # written in seconds; exported at 120 bpm
PROG=dict(trem=44,str=48,pizz=45,slap=36,brass=61,choir=52,timp=47,harp=46,glock=9,piano=0,clav=7,gtr=24,sax=65,celli=42,banjo=105)
CH={k:(i if i<9 else i+1) for i,k in enumerate(PROG)}
def n(inst,t,d,p,v=90):
    ch=9 if inst=='dr' else CH[inst]; t+=random.uniform(0,.006)
    ev.append((t,1,mido.Message('note_on',channel=ch,note=p,velocity=max(1,min(127,int(v)))))); ev.append((t+d,0,mido.Message('note_off',channel=ch,note=p)))
def cc(inst,t,c,v): ev.append((t,-1,mido.Message('control_change',channel=CH[inst],control=c,value=int(max(0,min(127,v))))))
def swell(inst,a,b,v0,v1):
    for i in range(25): cc(inst,a+(b-a)*i/24,11,v0+(v1-v0)*i/24)
for k in CH: ev.append((0,-2,mido.Message('program_change',channel=CH[k],program=PROG[k]))); cc(k,0,11,112); cc(k,0,91,72)
for k,p in dict(harp=86,pizz=76,celli=80,glock=90,clav=84,gtr=46,banjo=78,sax=58).items(): cc(k,0,10,p)
def chord(inst,t,d,ps,v=80):
    for p in ps: n(inst,t,d,p,v)
def hit(t,ch,v=120,d=.5,cym=True):
    chord('brass',t,d,ch,v); n('timp',t,.8,ch[0]-12 if ch[0]>45 else ch[0],v); n('dr',t,.1,36,122)
    if cym: n('dr',t,2,49,v)
def gliss(t,ps,step=.03,d=.8,v=78,inst='harp'):
    for i,p in enumerate(ps): n(inst,t+i*step,d,p,v+i*.8)
def funk(a,b,st,ch,v=1.):
    """disco-funk pattern, st = length of a 16th"""
    k=0;t=a
    while t<b-.03:
        r,cs=ch[(k//8)%len(ch)]; s=k%16
        if s%4==0: n('dr',t,.1,36,114*v)
        if s in (4,12): n('dr',t,.1,38,108*v); n('dr',t,.1,39,86*v)
        n('dr',t,.05,46 if s%4==2 else 42,(66,44,86,44)[s%4]*v)
        bl={0:0,2:12,3:0,6:12,8:0,10:12,11:7,14:12}.get(s)
        if bl is not None: n('slap',t,st*.9,r+bl,106*v)
        if s in (2,5,8,10,13): chord('clav',t,st*.6,cs,84*v)
        if s in (0,6): chord('brass',t,st*1.1,[p+12 if p<58 else p for p in cs],78*v)
        t+=st;k+=1
def bossa(a,b,st,ch,v=1.):
    k=0;t=a
    while t<b-.03:
        r,cs=ch[(k//8)%len(ch)]; s=k%16
        if s in (0,3,4,7,8,11,12,15): n('slap',t,st*1.6,r+(7 if s%8 in (4,7) else 0),66*v)
        if s in (0,3,6,10,13): chord('gtr',t,st*1.8,cs,82*v)
        n('dr',t,.05,42,(54,34,44,34)[s%4]*v)
        if s in (0,3,6,10,12): n('dr',t,.05,37,66*v)
        t+=st;k+=1
# 1 hook: the last chord of the film rings on, then dread
gliss(.0,(74,78,81,86),.05,1.0,58)
for t,c in ((.44,(38,50,57,62)),(.66,(37,49,55,61))): hit(t,c,112,.2)
swell('trem',.4,2.75,60,118); chord('trem',.4,1.02,(50,57,61,65),84); chord('trem',1.42,1.34,(51,58,62,66,69),92)
for i in range(18): n('celli',.75+i*.112,.08,(38,38,39,38)[i%4]+(0 if i<6 else 1),74+i*2)
for i,p in enumerate((62,63,64,65,66,67,68,69)): n('str',2.02+i*.09,.12,p+12,64+i*7)
for i in range(9): n('timp',2.3+i*.05,.06,39,50+i*8)
hit(2.8,(39,45,51,57,60,63),122,.66); chord('choir',2.8,.68,(63,69,72,75),108); chord('trem',2.8,.68,(75,81,84,87),112)
for i in range(6): n('glock',2.9+i*.05,.5,87+(0,3,6,9,12,15)[i],80)
# 2 coffee-shop bossa, record stop, tears, fanfare
bossa(4.36,5.78,.115,[(41,(57,60,64,67)),(38,(57,60,65))])
for t,p,d in ((4.5,72,.2),(4.73,76,.2),(4.96,79,.32),(5.32,77,.16),(5.48,76,.26)): n('sax',t,d,p,66)
swell('str',6.86,8.1,64,110)
for t,p,d in ((6.9,69,.42),(7.32,68,.2),(7.52,65,.3),(7.8,64,.34)): n('str',t,d,p,96); n('celli',t,d,p-12,88)
chord('piano',6.9,1.2,(38,50,57,65),56); chord('piano',7.52,.6,(37,49,55),52)
FF=((8.18,(48,55,60,64,67)),(8.36,(50,57,62,65,69)),(8.48,(52,59,64,67,71)),(8.58,(53,60,65,69,72)))
for i,(t,c) in enumerate(FF): chord('brass',t,.1 if i<3 else .16,c,112); n('dr',t,.05,38,96)
hit(8.18,(48,55,60,64,67),118,.14); gliss(8.2,(84,88,91,96,100),.04,.7,94,'glock')
for t,c in ((8.72,(36,43,48,51)),(9.05,(35,42,47,50)),(9.6,(32,38,44,50,53))): hit(t,c,118,.26 if t<9.5 else .42); chord('choir',t,.34,[p+24 for p in c],96)
for i in range(8): n('celli',8.72+i*.11,.09,(36,36,37,36)[i%4],96)
# 3 montage: every gag is faster than the last
A=[(36,(58,60,63,67)),(36,(58,60,63,67)),(41,(57,60,63)),(43,(59,62,65))]; Cw=(48,55,60,64,67,72)
funk(10.0,12.12,.118,A,.92)
def win(t,up=0,v=122):
    hit(t,[p+up for p in Cw[:5]],v,.13); chord('brass',t+.16,.3,[p+up+5 for p in Cw[1:]],v); gliss(t,[p+up for p in (84,88,91,96)],.035,.6,96,'glock'); n('dr',t+.16,.1,36,118)
win(12.36); funk(12.62,12.86,.06,A,.7)
k=0;t=12.88
while t<14.1: # sneaky night music under the recorder
    n('pizz',t,.13,(36,43,39,43,36,42,38,43)[k%8],96); 
    if k%2: chord('pizz',t,.08,(60,63),70)
    n('dr',t,.05,37 if k%2 else 42,54); t+=.15;k+=1
win(14.24,2); funk(14.56,15.68,.104,[(r+2,tuple(p+2 for p in c)) for r,c in A])
win(15.98,4)
B=[(r+4,tuple(p+4 for p in c)) for r,c in A]; funk(16.36,17.3,.09,B)
for i,p in enumerate((76,76,79,76,83,83,79,76,71,74)): n('banjo',16.38+i*.09,.12,p,108); n('banjo',16.38+i*.09+.045,.08,p-12,88)
win(17.36,5,127); chord('brass',17.68,.2,(60,65,69,72,77),124); n('dr',17.68,.1,38,118); n('dr',17.68,1.2,49,110)
for i in range(7): n('dr',17.54+i*.02,.03,38,60+i*8)
# 4 slow motion: strings, harp and a very smooth saxophone
swell('str',17.9,20.4,78,122); gliss(18.0,(62,66,69,73,74,78,81,85,86,90),.045,1.5,70)
for t,d,c in ((18.0,1.3,(50,57,61,66,69,74)),(19.26,1.24,(43,50,59,62,66,71,78))): chord('str',t,d,c,84); n('celli',t,d,c[0]-12 if c[0]>48 else c[0],80); chord('piano',t,d,c[1:4],54)
for t,p,d in ((18.12,81,.5),(18.64,78,.18),(18.82,76,.18),(19.0,74,.3),(19.32,78,.62),(19.96,83,.2),(20.14,81,.34)): n('sax',t,d,p,104)
k=0;t=20.94
while t<22.6:
    n('pizz',t,.15,(38,45,37,45,36,45,35,34)[k%8],92)
    if k%2: chord('pizz',t,.09,(57,62),66)
    n('dr',t,.05,37 if k%2 else 42,52); t+=.21;k+=1
for i,p in enumerate((74,73,72,71)): n('glock',22.24+i*.09,.2,p+12,64)
bossa(22.66,24.2,.112,[(38,(57,60,66)),(43,(55,59,64))],.9)
for t,p,d in ((22.9,74,.16),(23.1,78,.16),(23.3,81,.3),(23.7,83,.14),(23.86,81,.3)): n('sax',t,d,p,72)
hit(24.3,(43,50,55,59,62),104,.12); chord('brass',24.48,.34,(50,57,62,66,69),108); gliss(24.48,(78,81,86,90),.04,.42,86,'glock'); n('dr',24.48,.4,49,84)
# 5 nothing at all … and then the floor goes
for i in range(27): p=86-i*2; n('trem',29.44+i*.029,.05,p,108); n('piano',29.44+i*.029,.05,p+12-(i%2),100); n('brass',29.44+i*.029,.04,max(36,p-14),84)
hit(29.44,(41,47,53,59),118,.2); hit(30.2,(29,35,41,47,53),127,.5); chord('choir',30.2,.8,(53,59,62,65),92); n('piano',30.2,1.6,24,112); n('piano',30.2,1.6,25,104)
# 6 one hand
for t,p,d in ((31.06,72,.6),(31.4,76,.6),(31.75,79,.9),(32.12,77,.5),(32.42,76,.5),(32.72,74,.9)): n('piano',t,d,p,62)
for t,c in ((31.06,(45,52,60)),(32.12,(41,48,57))): chord('piano',t,1.05,c,46); chord('str',t,1.05,[p+12 for p in c],40)
for t,p in ((33.04,43),(33.2,42),(33.36,41)): n('pizz',t,.12,p,74)
gliss(33.56,(60,64,67,71,72,76,79,83,84,88),.04,1.6,80); swell('str',33.56,36.0,76,122)
for t,d,c in ((33.58,1.0,(48,55,60,64,67,72)),(34.55,.78,(45,52,60,64,69,76)),(35.3,.76,(41,53,57,60,65,72,79))): chord('str',t,d,c,82); n('celli',t,d,c[0],84); chord('piano',t,d,c[1:4],56)
for t,p,d in ((34.55,76,.3),(34.85,79,.3),(35.3,84,.36),(35.62,83,.16),(35.78,79,.3)): n('str',t,d,p+12,88)
swell('trem',36.08,36.42,60,122); chord('trem',36.08,.34,(67,70,74,79),96)
for i,(t,c) in enumerate(((36.5,(48,55,60,64,67)),(36.62,(50,57,62,65,69)),(36.86,(52,59,64,67,71)),(36.98,(53,60,65,69,72)))): chord('brass',t,.14,c,106+i*3); gliss(t,(c[-1]+12,c[-1]+17,c[-1]+24),.03,.5,88,'glock'); n('timp',t,.2,c[0]-12,96); n('dr',t,.05,38,84)
for i in range(6): n('timp',37.08+i*.04,.05,43,60+i*9)
hit(37.34,(48,55,60,64,67,72),127,.6); chord('choir',37.34,.66,(60,67,72,76,79),116); chord('str',37.34,.66,(72,76,79,84,88),112); gliss(37.36,(84,88,91,96,100,103),.05,.7,100,'glock')
hit(38.0,(44,50,56,59,62,65),120,.4)
for i in range(5): n('dr',38.0+i*.07,.05,38,100-i*10)
swell('str',38.46,40.9,84,112); gliss(38.46,(62,66,69,74,78,81,86,90),.04,1.5,76)
for t,d,c in ((38.48,.78,(43,50,59,62,66,71)),(39.24,.72,(45,52,57,61,64,67,73)),(39.94,1.5,(38,50,57,61,62,66,69,74))): chord('str',t,d,c,82); n('celli',t,d,c[0],84); chord('piano',t,d,c[1:4],52)
for t,p,d in ((38.52,83,.3),(38.84,81,.3),(39.24,79,.34),(39.6,76,.3),(39.94,78,.9)): n('sax',t,d,p,84)
ev.sort(key=lambda e:(e[0],e[1])); m=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(120)))
last=0
for t,_,msg in ev: k=int(t*TPB*2); msg.time=max(0,k-last); last=max(last,k); tr.append(msg)
m.save(out+'/score.mid')
subprocess.run(['fluidsynth','-ni','-q','-g','0.55','-R','1','-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.6','-o','synth.polyphony=512','-r','48000','-F',out+'/score.wav',sf,out+'/score.mid'],check=True)
