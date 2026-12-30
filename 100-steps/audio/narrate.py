import soundfile as sf, numpy as np, json
from kokoro_onnx import Kokoro
import sys
MODELS,S=sys.argv[1:3]  # model dir, output dir
k=Kokoro(MODELS+'/kokoro-v1.0.onnx',MODELS+'/voices-v1.0.bin')
L=[("a1","You have three steps left.",1.08),("a2","But saving her life... will take four.",1.05),
("b1","In this world, everyone gets exactly one hundred steps a day.",1.18),("b2","Reach zero, and your entire body freezes until midnight.",1.18),
("c1","But you waste ninety-seven of them without even thinking.",1.08),
("d1","She's four steps away.",1.05),("d2","You only have three.",1.05),("d3","And nobody else is coming.",1.0),
("e1","Your body freezes.",1.0),("e2","But something inside you refuses to give up.",1.05),
("f1","Because the system had one secret rule.",1.15),("f2","Anyone willing to give up everything for someone else, earns unlimited steps.",1.15),
("f3","Would you have taken that last step?",1.0)]
out={}
for id,t,sp in L:
    a,sr=k.create(t,voice="am_michael",speed=sp,lang="en-us")
    i=np.where(np.abs(a)>.012)[0]; a=a[max(0,i[0]-400):i[-1]+1800]
    sf.write(f"{S}/{id}.wav",a,sr); out[id]=dict(t=t,d=round(len(a)/sr,3)); print(id,out[id])
json.dump(out,open(S+'/d.json','w'))
