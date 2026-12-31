"""Places every voice line on the timeline and exports loudness envelopes (60 Hz, 0-99) for lip-sync. usage (project root): python audio/subs/timeline.py"""
import json, numpy as np, soundfile as sf
AT=dict(n1=.06,n2=5.3,s1=7.95,n3=10.72,n3b=13.4,n4=14.42,n4b=17.12,n5=18.12,n5b=20.5,n6=23.2,n7=25.15,s2=28.0,n8=31.4,n9=33.98,s3=38.1,s4=41.35)
o=[]
for i,t in AT.items():
    a,sr=sf.read(f'audio/subs/vo/{i}.wav'); h=sr//60; e=np.sqrt(np.convolve(a**2,np.ones(h*2)/(h*2),'same'))[::h]; e=np.clip(e/np.percentile(e,95),0,1)
    o.append(dict(id=i,at=t,d=round(len(a)/sr,3),env=[int(v*99) for v in e]))
json.dump(o,open('src/subs/vo.json','w'),separators=(',',':'))
