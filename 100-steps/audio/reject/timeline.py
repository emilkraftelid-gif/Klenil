"""Places every voice line, times every subtitle word and exports loudness envelopes (60 Hz, 0-99) for lip-sync. usage (project root): python audio/reject/timeline.py
Subtitle markup: | = new subtitle card, / = second row, ^1.2 = next word starts 1.2 s into the clip, g: r: y: = green, red, yellow word."""
import json, re, numpy as np, soundfile as sf
L=dict(
n1=(.1,"I was r:ONE r:REJECTION / away|from becoming / a g:BILLIONAIRE.|^2.32 THEN|^2.7 y:SHE y:SMILED."),
a1=(4.5,"COFFEE? / WITH ME?"), w1=(5.8,"r:ABSOLUTELY / ^.72 r:NOT."),
n2=(6.95,"Every time a girl / r:REJECTED me,|^.82 my money / g:DOUBLED!|^1.79 But one r:YES,|^2.33 and I'd lose / r:EVERYTHING."),
a2=(10.15,"Are you WI-FI?|^.98 Because I feel / ^1.54 r:NO r:CONNECTION."), r1=(12.2,"r:NO."),
n3=(12.86,"For the FIRST TIME / in my life,|^1.17 being y:TERRIBLE / at dating|was ^2.38 g:PAYING g:OFF!"),
r3=(15.72,"r:EW! r:NO!"), r2=(16.72,"r:NOPE!"), r4=(17.16,"r:GET r:OUT!"),
n4=(20.0,"ONE more / r:REJECTION.|^.96 How HARD / ^1.58 could it|^1.8 possibly ^2.3 be?"),
a3=(22.7,"Wanna go out / with me?|^1.08 I come / with ^1.6 y:FRIES."),
y1=(28.72,"r:YES."), y2=(31.2,"Do you y:STILL / want to|go out / with me?"),
a4=(33.55,"g:YES.|^.4 Even if all / I ^1.1 can afford|^1.78 is a y:WALK."), y3=(38.5,"Let's take / the y:LONG y:WAY."))
out=[]
for i,(at,txt) in L.items():
    a,sr=sf.read(f'audio/reject/vo/{i}.wav'); h=sr//60; e=np.sqrt(np.convolve(a**2,np.ones(h*2)/(h*2),'same'))[::h]; env=np.clip(e/np.percentile(e,95),0,1)
    talk=np.convolve(e>.018,np.ones(3),'same')>0; idx=np.where(talk)[0]   # frames with sound: words are laid out over these only
    words=[]; card=0; row=0; anchor=0.; seg=[[0.,[]]]
    for tok in txt.replace('|',' | ').split():
        if tok=='|': card+=1; row=0; continue
        if tok=='/': row=1; continue
        if tok[0]=='^': seg.append([float(tok[1:]),[]]); continue
        c='w'
        m=re.match(r'([gry]):(.*)',tok)
        if m: c,tok=m.groups()
        x=dict(w=tok.upper().rstrip(','),c=c,k=card,r=row); words.append(x); seg[-1][1].append(x)
    for n,(a0,ws) in enumerate(seg):
        a1=seg[n+1][0] if n+1<len(seg) else len(a)/sr
        ix=[f for f in idx if a0*60-1<=f<a1*60] or [int(a0*60)]
        wt=[len(re.sub(r'\W','',x['w']))+1.4 for x in ws]; tot=sum(wt) or 1; q=0
        for x,w in zip(ws,wt): x['t']=round(at+(a0 if q==0 else ix[min(len(ix)-1,int(q/tot*len(ix)))]/60),3); q+=w
    out.append(dict(id=i,at=at,d=round(len(a)/sr,3),words=words,env=[int(v*99) for v in env])); print(i,at,round(at+len(a)/sr,2),' '.join(f"{x['w']}@{x['t']}" for x in words))
json.dump(out,open('src/reject/vo.json','w'),separators=(',',':'))
