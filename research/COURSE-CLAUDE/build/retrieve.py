"""Mine a large subtitle collection for what people say about each interest. No topic is programmed.
Usage: retrieve.py WORK topics.json [N per topic]  ->  WORK/topical.pkl {topic: [(similarity, es, fr)]}"""
import sys,os,re,json,pickle,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..'); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from multiprocessing import Pool
from corpus import norm,ok
W,tf=sys.argv[1:3]; N=int(sys.argv[3]) if len(sys.argv)>3 else 2500
Q=json.load(open(tf)); names=list(Q); K=4*N
def work(j):
    from demand import embed
    q=[embed(Q[t]).mean(0) for t in names]; q=np.array([x/np.linalg.norm(x) for x in q]); best=[[] for _ in names]; seen=set(); es=[];fr=[]
    def flush():
        E=embed(es); S=E@q.T
        for a in range(len(names)):
            s=S[:,a]; th=best[a][-1][0] if len(best[a])>=K else .3
            best[a]+=[(float(s[i]),es[i],fr[i]) for i in np.flatnonzero(s>th)]
            if len(best[a])>2*K: best[a].sort(key=lambda t:-t[0]); del best[a][K:]
        es.clear(); fr.clear()
    with open(W+'/dl/os.es',encoding='utf8',errors='ignore') as a,open(W+'/dl/os.fr',encoding='utf8',errors='ignore') as b:
        for i,(x,y) in enumerate(zip(a,b)):
            if i%8!=j: continue
            x,y=norm(x),norm(y); h=hash(x.lower().strip('.!?¡¿ '))
            if h in seen or not ok(x,3,11) or re.search(r'[.!?]\s',x) or not ok(y,2,14): continue
            seen.add(h); es.append(x); fr.append(y)
            if len(es)>=20000: flush()
    flush(); return best,len(seen)
if __name__=='__main__':
    t0=time.time()
    with Pool(4) as p: R=p.map(work,range(8),chunksize=1)
    out={}
    for a,t in enumerate(names):
        c=sorted((x for r,_ in R for x in r[a]),key=lambda t:-t[0]); o=[];s=set()
        for x in c:
            h=x[1].lower().strip('.!?¡¿ ')
            if h not in s: s.add(h); o.append(x)
            if len(o)>=N: break
        out[t]=o
    pickle.dump(out,open(W+'/topical.pkl','wb')); print('sentences searched',sum(n for _,n in R),round(time.time()-t0),'s')
    for t in names[:3]: print(t,[x[1] for x in out[t][:6]],[x[1] for x in out[t][-3:]])
