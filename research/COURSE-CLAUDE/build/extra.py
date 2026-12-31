"""Add topical (retrieved) and imagined messages to the space without changing existing item ids.
Usage: extra.py WORK  ->  WORK/space2.pkl"""
import sys,os,json,pickle,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, knowledge
from multiprocessing import Pool
W=sys.argv[1]
def init():
    global nlp,V,vf; import spacy
    nlp=spacy.load('es_core_news_md',disable=['ner']); V=knowledge.Verbs(W+'/dl/unimorph.tsv'); n,vf=pickle.load(open(W+'/names.pkl','rb')); knowledge.NAMES.update(n)
def work(t):
    o=[]
    for s,d in zip(t,nlp.pipe(t,batch_size=256)):
        a=knowledge.analyse([(x.text,x.lemma_,x.pos_,x.dep_,x.head.i,str(x.morph)) for x in d],V,vf); o.append((s,a,knowledge.clause(a)))
    return o
if __name__=='__main__':
    kb=pickle.load(open(W+'/kb.pkl','rb')); vf=collections.Counter(t[2] for r in kb['R'] if r[0]=='os' for t in kb['A'][r[3]] if t[3]=='VERB')
    pickle.dump((kb['names'],vf),open(W+'/names.pkl','wb')); keep,ph,D=kb['keep'],kb['ph'],kb['D']; del kb
    S=pickle.load(open(W+'/space.pkl','rb')); idx={n:i for i,n in enumerate(S['names'])}
    T=pickle.load(open(W+'/topical.pkl','rb')) if os.path.exists(W+'/topical.pkl') else {}
    if os.path.exists(W+'/topical2.pkl'): T.update({'x'+t:v for t,v in pickle.load(open(W+'/topical2.pkl','rb')).items()})   # mined with imagined sentences as the query
    I=json.load(open(W+'/imagined.json')) if os.path.exists(W+'/imagined.json') else {}
    cache=W+'/extra_parse.pkl'; P=pickle.load(open(cache,'rb')) if os.path.exists(cache) else {}
    new=sorted({x[1] for v in T.values() for x in v}|{x for v in I.values() for x in v}-set(P)); new=[x for x in new if x not in P]; print('to parse',len(new),flush=True)
    if new:
        os.environ['OMP_NUM_THREADS']='1'
        with Pool(4 if len(new)>3000 else 1,init) as p:
            for r in p.imap_unordered(work,[new[i:i+2000] for i in range(0,len(new),2000)]): P.update((s,(a,c)) for s,a,c in r)
        pickle.dump(P,open(cache,'wb'),protocol=5)
    src=open(os.path.dirname(os.path.abspath(__file__))+'/space.py').read(); ns=dict(ph=ph,keep=keep,maxph=max(map(len,ph)),D=D,collections=collections,re=__import__('re'),difflib=__import__('difflib'),strip=knowledge.strip)
    exec(src[src.index('def items('):src.index('# --- parse course')],ns); exec(src[src.index('def cog('):src.index('costs=')],ns)
    g=lambda s:np.array(sorted(idx.setdefault(x,len(idx)) for x in s),dtype=np.int32); mem={}
    def msg(s,**k):
        if s not in mem: mem[s]=ns['items'](*P[s])
        it=mem[s]; return dict(it=g(it),es=s,key=ns['key'](it),n=1,**k) if it else None
    S['data']['ret']=[m for t,v in T.items() for sim,es,fr in v if (m:=msg(es,g=t,sim=sim))]
    S['data']['img']=[m for t,v in I.items() for es in v if (m:=msg(es,g=t))]
    S['names']=list(idx); S['cost']=np.array([ns['cost'](n) for n in S['names']]); S['gloss'].update({n:[f for p,f in D.get(n,[])[:3]] for n in S['names'] if n[0]=='W' and n not in S['gloss']})
    pickle.dump(S,open(W+'/space2.pkl','wb'),protocol=5); print(len(idx),len(S['data']['ret']),len(S['data']['img']))
