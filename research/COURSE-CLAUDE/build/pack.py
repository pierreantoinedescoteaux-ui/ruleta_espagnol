"""Compile everything the offline engine needs into one small file. No subtitle or generated text is shipped, only
sets of item numbers. Example sentences come from Tatoeba (CC BY 2.0 FR) with their French sentence number.
Usage: pack.py WORK OUT.json.gz [mined messages per topic]"""
import sys,os,re,json,gzip,hashlib,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
import numpy as np
from bench import World,checked
W,out=sys.argv[1:3]; per=int(sys.argv[3]) if len(sys.argv)>3 else 350
w=World(W); w.lean(); T=sorted({t for t in w.tag if t.startswith('t:')}); ti={t:i for i,t in enumerate(T)}
M=[(j,0) for j in np.flatnonzero(w.w>0)]
for t in T:
    i=np.flatnonzero(w.tag==t); mined=np.array([j for j in i if j<w.n0+w.nr][:1500],int); mined=checked(w,t,mined,.5); h=sorted(mined.tolist(),key=lambda j:hashlib.md5(w.train[j]['es'].encode()).digest())[:per]
    M+=[(j,2*ti[t]+1) for j in h]+[(j,2*ti[t]+2) for j in i if j>=w.n0+w.nr]
far=lambda it:any('2PL' in w.names[i] or w.names[i]=='W:os|f' for i in it); M=[(j,g) for j,g in M if not far(w.train[j]['it'])]
use=collections.Counter(i for j,_ in M for i in w.train[j]['it']); E=w.S['inv']; need={i for e in E for i in e['it']}
stops=[(u['id'],u['title'],u['kind'],sorted({int(i) for *_,g in u['teaches'] for i in g})) for u in w.S['course']]
keep=sorted({i for i,c in use.items() if c>=2}|need|{i for s in stops for i in s[3]},key=lambda i:-use[i]); at={i:n for n,i in enumerate(keep)}
M=[(j,g) for j,g in M if all(i in at for i in w.train[j]['it'])]; fam={}
ex=[]; seen=set()
for m in sorted(w.S['data']['tat'],key=lambda m:hashlib.md5(m['es'].encode()).digest()):
    if m['es'] in seen or not 2<=len(m['it'])<=9 or far(m['it']) or any(use[i]<8 for i in m['it']): continue
    if any(x[:1].isupper() for x in re.findall(r'\w+',m['es'])[1:]) or '. ' in m['es']: continue   # names make a sentence look easier than it is
    seen.add(m['es']); ex.append(dict(es=m['es'],fr=m['fr'],id=int(m['g']),items=[at[i] for i in m['it']]))
    if len(ex)>=9000: break
gl=w.S['gloss']; P=dict(version=1,names=[w.names[i] for i in keep],fr=[(gl.get(w.names[i]) or [''])[0] for i in keep],cost=[round(float(w.cost[i]),2) for i in keep],
    topics=[t[2:] for t in T],msgs=[[at[i] for i in w.train[j]['it']] for j,_ in M],tag=[g for _,g in M],fam=[fam.setdefault(w.train[j]['key'],len(fam)) for j,_ in M],
    examples=ex,entries=[dict(id=e['id'],es=e['es'],fr=e['fr'],topic=e['topic'],items=[at[i] for i in e['it']]) for e in E],stops=[dict(id=a,title=b,kind=c,items=[at[i] for i in d]) for a,b,c,d in stops])
s=json.dumps(P,ensure_ascii=False,separators=(',',':')); gzip.GzipFile(out,'wb',9,mtime=0).write(s.encode())
print('items',len(keep),'messages',len(M),'examples',len(ex),'entries',len(E),'topics',len(T),'size MB',round(len(s)/1e6,2),'gz',round(os.path.getsize(out)/1e6,2))
none=[e['es'] for e in E if any(use[i]<3 for i in e['it'])]; print('inventory entries with an item seen fewer than 3 times:',len(none),none[:12])
