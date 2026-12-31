"""usage: narrate.py model_dir out_dir   StacheMan tells the story himself (deep voice), plus the women he asks out."""
import sys, os, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M,O=sys.argv[1:3]; k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin')
H='am_onyx'; DEEP=f"rubberband=pitch={2**(-2.5/12)},bass=g=4:f=160,treble=g=1:f=4200,volume=-3dB"
L=[('n1',H,"I was ONE rejection away from becoming a billionaire. Then, she smiled.",1.3,DEEP),
('a1',H,"Coffee? With me?",1.15,DEEP),('w1','af_bella',"Absolutely not.",1.0,''),
('n2',H,"Every time a girl rejected me, my money doubled! But one yes, and I'd lose EVERYTHING.",1.34,DEEP),
('a2',H,"Are you Wi-Fi? Because I feel no connection.",1.32,DEEP),
('r1','af_nova',"No.",1.0,''),('r2','bf_emma',"Nope!",1.05,''),('r3','af_sarah',"Ew! No!",1.1,''),('r4','af_kore',"Get out!",1.15,''),
('n3',H,"For the first time in my life, being terrible at dating was paying off!",1.3,DEEP),
('n4',H,"One more rejection. How hard could it possibly be?",1.16,DEEP),
('a3',H,"Wanna go out with me? I come with fries.",1.08,DEEP),
('y1','af_heart',"Yes.",.82,''),
('y2','af_heart',"Do you still want to go out with me?",.9,''),
('a4',H,"Yes. Even if all I can afford, is a walk.",1.02,DEEP),
('y3','af_heart',"Let's take the long way.",.92,'')]
only=sys.argv[3:]; trim=lambda a:(lambda w:a[max(0,w[0]-300):w[-1]+1500])(np.where(abs(a)>.012)[0]); d={}
for i,v,t,s,fx in L:
    if only and i not in only: continue
    a,sr=k.create(t,voice=v,speed=s,lang='en-us'); a=trim(a); sf.write(f'{O}/{i}.wav',a,sr)
    if fx: subprocess.run(['ffmpeg','-v','error','-y','-i',f'{O}/{i}.wav','-af',fx,'-ar',str(sr),f'{O}/_.wav'],check=True); os.replace(f'{O}/_.wav',f'{O}/{i}.wav'); a,sr=sf.read(f'{O}/{i}.wav')
    e=np.sqrt(np.convolve(a**2,np.ones(480)/480,'same')); q=e<.018; g=[]; j=0
    while j<len(q):
        if q[j]:
            m=j
            while m<len(q) and q[m]: m+=1
            if (m-j)/sr>.07 and j>0 and m<len(q): g.append((round(j/sr,2),round(m/sr,2)))
            j=m
        else: j+=1
    d[i]=round(len(a)/sr,2); print(i,d[i],'gaps',g)
print('total',round(sum(d.values()),2))
