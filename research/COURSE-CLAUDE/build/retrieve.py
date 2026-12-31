"""Mine a large subtitle collection for what people say about each interest. No topic is programmed.
Usage: retrieve.py WORK topics.json [N per topic]  ->  WORK/topical.pkl {topic: [(similarity, es, fr)]}"""
import sys,os,re,json,pickle,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..'); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from multiprocessing import Pool
from corpus import norm,ok
W,tf=sys.argv[1:3]; N=int(sys.argv[3]) if len(sys.argv)>3 else 2500
Q=json.load(open(tf)); names=list(Q); K=4*N
# A phrase alone is matched by spelling: "course à pied" found curso, pedir and pie. Sentences imagined for the interest
# carry its meaning, so they are the query whenever they exist.
I=json.load(open(W+'/imagined.json')) if os.path.exists(W+'/imagined.json') and 'phrase' not in sys.argv else {}
Q={t:(I[t]*1 if t in I else Q[t]) for t in names}; OUT=W+('/topical2.pkl' if I else '/topical.pkl')
if I: names=[t for t in names if t in I]
def work(j):
    from demand import embed
    from sklearn.cluster import KMeans
    # several centres per interest: asking for a time and telling a story are different regions
    q=[];own=[]
    for a,t in enumerate(names):
        v=embed(Q[t]); c=KMeans(min(8,len(v)),n_init=2,random_state=0).fit(v).cluster_centers_; q+=list(c/np.linalg.norm(c,axis=1,keepdims=True)); own+=[a]*len(c)
    q=np.array(q,np.float32); own=np.array(own); best=[[] for _ in names]; seen=set(); es=[];fr=[]
    def flush():
        E=embed(es); S=E@q.T
        for a in range(len(names)):
            s=S[:,own==a].max(1); th=best[a][-1][0] if len(best[a])>=K else .3
            best[a]+=[(float(s[i]),es[i],fr[i]) for i in np.flatnonzero(s>th)]
            if len(best[a])>2*K: best[a].sort(key=lambda t:-t[0]); del best[a][K:]
        es.clear(); fr.clear()
    with open(W+'/dl/os.es',encoding='utf8',errors='ignore') as a,open(W+'/dl/os.fr',encoding='utf8',errors='ignore') as b:
        for i,(x,y) in enumerate(zip(a,b)):
            if i%(8*int(os.environ.get("STEP","1")))!=j: continue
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
    pickle.dump(out,open(OUT,'wb')); print('sentences searched',sum(n for _,n in R),round(time.time()-t0),'s')
    for t in names[:3]: print(t,[x[1] for x in out[t][:6]],[x[1] for x in out[t][-3:]])
