"""A new knowledge type added without touching the engine: spelling bridges from French (nation -> nación).
Rules are discovered from the automatically aligned word pairs, never listed. Usage: bridges.py WORK"""
import sys,os,collections,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/build')
import numpy as np
from knowledge import strip
def discover(names,gloss,minwords=12,minprec=.4):
    """(french ending -> spanish ending): words it explains, and how often applying it blindly is right."""
    P=[(strip(g[0].lower()),strip(n[2:].split('|')[0]),n) for n in names if n[0]=='W' and n[-1]!='f' and (g:=gloss.get(n)) and len(g[0])>4]
    ex=collections.defaultdict(list); byfr=collections.defaultdict(list)
    for f,e,n in P:
        c=len(os.path.commonprefix([f,e]))
        if c<3: continue
        for k in range(c,max(c-3,2),-1):
            if len(f)-k<=5 and len(e)-k<=5 and len(f)-k>=2: ex[f[k:],e[k:]].append(n)
    for f,e,n in P:
        for k in range(2,6): byfr[f[-k:]].append((f,e))
    R={}
    for (a,b),v in ex.items():
        if len(v)<minwords or a==b: continue   # unchanged endings teach nothing (and are mostly names)
        t=byfr.get(a,[]); t=[(f,e) for f,e in t if f!=e]; prec=sum(f[:-len(a)]+b==e for f,e in t)/max(len(t),1)
        if prec>=minprec: R[a,b]=(v,prec)
    out={}; used=set()
    for (a,b),(v,p) in sorted(R.items(),key=lambda x:-len(x[1][0])*x[1][1]):
        v=[x for x in v if x not in used]
        if len(v)>=minwords: out[a,b]=(v,p); used|=set(v)
    return out
if __name__=='__main__':
    from bench import *
    w=World(sys.argv[1]); R=discover(w.names,w.S['gloss']); fs={k:w.fast(v) for k,v in w.sets['dev'].items()}
    for (a,b),(v,p) in list(R.items())[:25]: print(f'-{a} -> -{b}: {len(v)} words, right {p:.0%}',', '.join(x[2:-2] for x in v[:4]))
    print(len(R),'bridges,',sum(len(v) for v,_ in R.values()),'words')
    n=w.n; ids=list(R); br={w.id[x]:n+j for j,r in enumerate(ids) for x in R[r][0]}
    for left in(1.,.5,.3,.15):   # effort left for a word once its bridge is known, as a share of a normal word
        c=np.r_[w.cost,np.full(len(ids),1.5)]
        for x in br: c[x]=min(c[x],1.)*left if left<1 else c[x]
        ad=lambda ms:[np.unique(np.r_[m['it'],[br[i] for i in m['it'] if i in br]]).astype(np.int32) if left<1 else m['it'] for m in ms]
        o=plan(Space(ad(w.train[:w.n0]),n+len(ids),c,[m['key'] for m in w.train[:w.n0]]),np.zeros(n+len(ids),bool),w.w[:w.n0],3100,'soft',lam=.4,gamma=.5); cum=np.cumsum(c[o]); res=[]
        for k,ms in w.sets['dev'].items():
            u=np.unique([m['key'] for m in ms],return_inverse=True)[1]; sp=Space(ad(ms),n+len(ids),c,u)
            for b in B: kn=np.zeros(n+len(ids),bool); kn[o[:np.searchsorted(cum,b,side='right')]]=True; res.append(100*np.bincount(u,sp.missing(kn)==0,u.max()+1).astype(bool).mean())
        print(f'word effort after bridge x{left}: '+' '.join(f'{x:.1f}' for x in res),'| bridges taught by 800:',[ids[i-n] for i in o[:np.searchsorted(cum,800)] if i>=n][:12])
