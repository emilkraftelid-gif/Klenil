"""usage: narrate.py model_dir out_dir"""
import sys, os, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M,O=sys.argv[1:3]; k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin')
N,H,MO='am_michael','am_onyx','af_heart'
L=[('h1',H,"Mom... I don't love you.",.88),('n1',N,"But why was she smiling?",1.1),
('n2',N,"In this world, every lie makes you shorter.",1.2),('n2b',N,"And the bigger the lie, the smaller you become.",1.2),
('n3',N,"You've never told a single lie.",1.15),('n3b',N,"Until today.",1.0),
('n4',N,"The only button that could save your mom, was behind a hole just one centimeter wide.",1.36),
('s1',H,"I hate pizza!",1.05),('s2',H,"I hate my mom's cooking!",1.1),('s3',H,"And I hate my mustache!",1.0),
('n5',N,"Even after three lies, you still couldn't fit.",1.15),
('m1',MO,"It's okay, sweetheart. I love you.",.95),
('n6',N,"That's when you realized, there was one lie bigger than anything else.",1.15),
('m2',MO,"I love you too.",.9),('n7',N,"She knew it was a lie, because she'd never seen anyone shrink that much.",1.12)]
# StacheMan: deep voice, pitched down further and warmed up. Lengths are fixed so lips and captions stay in sync.
FIT={'h1':1.26,'s1':.97,'s2':1.19,'s3':1.20}
def trim(a): w=np.where(abs(a)>.012)[0]; return a[max(0,w[0]-400):w[-1]+1800]
def dark(a,sr,i):
    t,o=f'{O}/{i}.tmp.wav',f'{O}/{i}.wav'; sf.write(t,a,sr); T=FIT[i]
    subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-af',f'rubberband=pitch={2**(-2.5/12)}:tempo={len(a)/sr/T},bass=g=4:f=160,treble=g=-2:f=5000,volume=-3dB,apad','-t',str(T),'-ar',str(sr),o],check=True); os.remove(t)
d={}
for i,v,t,s in L:
    a,sr=k.create(t,voice=v,speed=s,lang='en-us'); a=trim(a)
    if v==H: # speak at close to the target length first, so little stretching is needed
        a,sr=k.create(t,voice=v,speed=float(np.clip(s*len(a)/sr/FIT[i],.6,1.9)),lang='en-us'); a=trim(a); print(i,'stretch',round(len(a)/sr/FIT[i],2)); dark(a,sr,i); d[i]=FIT[i]
    else: sf.write(f'{O}/{i}.wav',a,sr); d[i]=round(len(a)/sr,2)
print(d, sum(d.values()))
