"""usage: narrate.py model_dir out_dir   (narrator, enraged narrator, deep-voiced StacheMan)"""
import sys, os, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M,O=sys.argv[1:3]; k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin')
N,H='am_michael','am_onyx'
DEEP=f"rubberband=pitch={2**(-2.5/12)},bass=g=4:f=160,treble=g=-2:f=5000,volume=-3dB"
MAD=f"rubberband=pitch={2**(-3.5/12)},bass=g=5:f=140,volume=5dB,asoftclip=type=tanh:param=1.6,treble=g=2:f=3500,volume=-5dB"
L=[('n1',N,"In three seconds, a piano will crush Stash-man.",1.12,''),
('n2',N,"Wait. Thirty seconds? That's not what I said!",1.15,''),
('s1',H,"If I change the words... I change reality.",1.05,DEEP),
('n3',N,"Stash-man was completely broke.",1.12,''),('n3b',N,"Rich?!",.95,''),
('n4',N,"He was also very, very weak.",1.15,''),('n4b',N,"Strong?!",.95,''),
('n5',N,"But he could never fly!",1.1,''),('n5b',N,"Hey! Stop that!",1.1,''),
('n6',N,"Enough! This is my story!",.98,MAD),
('n7',N,"Stash-man will be permanently deleted.",.92,MAD),
('s2',H,"Uh oh.",.95,DEEP),
('n8',N,"The narrator, will be permanently, deleted?",1.0,''),('n9',N,"No. No, no, no, no!",1.2,''),
('s3',H,"In three seconds, a piano will crush Stash-man.",1.05,DEEP),('s4',H,"Wait. What?",.95,DEEP)]
trim=lambda a:(lambda w:a[max(0,w[0]-300):w[-1]+1500])(np.where(abs(a)>.012)[0]); d={}
for i,v,t,s,fx in L:
    a,sr=k.create(t,voice=v,speed=s,lang='en-us'); a=trim(a); sf.write(f'{O}/{i}.wav',a,sr)
    if fx: subprocess.run(['ffmpeg','-v','error','-y','-i',f'{O}/{i}.wav','-af',fx,'-ar',str(sr),f'{O}/_.wav'],check=True); os.replace(f'{O}/_.wav',f'{O}/{i}.wav'); a,sr=sf.read(f'{O}/{i}.wav')
    e=np.sqrt(np.convolve(a**2,np.ones(480)/480,'same')); q=e<.018; g=[];j=0
    while j<len(q):
        if q[j]:
            m=j
            while m<len(q) and q[m]: m+=1
            if (m-j)/sr>.07 and j>0 and m<len(q): g.append((round(j/sr,2),round(m/sr,2)))
            j=m
        else: j+=1
    d[i]=round(len(a)/sr,2); print(i,d[i],'gaps',g)
print('total',round(sum(d.values()),2))
