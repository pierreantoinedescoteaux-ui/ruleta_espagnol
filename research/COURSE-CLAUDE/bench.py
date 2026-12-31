"""Benchmarks on messages the planner never saw. Usage: bench.py WORK experiment [test]
Planning uses film subtitles only. Scoring uses other sources: everyday sentences (Tatoeba), requests to an assistant
(MASSIVE) and travel phrasebooks (Wikivoyage). `test` opens the half reserved for the end."""
import sys,json,pickle,hashlib,time,csv,os
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from engine import Space,plan
B=[100,200,400,800,1600,3000]
half=lambda s:int(hashlib.md5(('v1'+s).encode()).hexdigest(),16)%2
class World:
    def __init__(s,W):
        s.S=S=pickle.load(open(W+'/space.pkl','rb')); s.names=S['names']; s.id={n:i for i,n in enumerate(s.names)}; s.n=len(s.names); s.cost=S['cost']; s.W=W
        s.train=S['data']['os']; s.w=np.sqrt(np.array([m['n'] for m in s.train],float)); s.sp=Space([m['it'] for m in s.train],s.n,s.cost,[m['key'] for m in s.train])
        scen=sorted({m['g'].split('/')[0] for m in S['data']['mas']}); s.scen=scen; d=S['data']
        s.sets={}
        for part in(0,1):
            t='test' if part else 'dev'
            s.sets[t]={'everyday':[m for m in d['tat'] if half(m['key'])==part],'assistant':[m for m in d['mas'] if scen.index(m['g'].split('/')[0])%2==part]}
        s.sets['test']['travel']=d['wvf']+d['wve']
        s.none=np.zeros(s.n,bool)
    def score(s,ms,known):
        """Share of distinct things to say (not sentences) that have at least one wording fully within reach."""
        c={}
        for m in ms: c[m['key']]=c.get(m['key'],False) or bool(known[m['it']].all())
        return sum(c.values())/len(c)
    def fast(s,ms):
        k=np.unique([m['key'] for m in ms],return_inverse=True)[1]; sp=Space([m['it'] for m in ms],s.n,s.cost,k)
        def f(known): return np.bincount(k,sp.missing(known)==0,k.max()+1).astype(bool)
        return f
    def curve(s,order,fs,known0=None,budgets=B,cost=None):
        cost=s.cost if cost is None else cost; cum=np.cumsum(cost[order]); out={k:[] for k in fs}; k0=s.none if known0 is None else known0
        for b in budgets:
            kn=k0.copy(); kn[order[:np.searchsorted(cum,b,side='right')]]=True
            for k,f in fs.items():
                x=f(kn)&~f(k0) if known0 is not None else f(kn); out[k].append(x.mean())
        return out
    # ---- baselines
    def seq(s,groups,known=None):
        kn=(s.none if known is None else known).copy(); o=[]
        for g in groups:
            for i in g:
                if not kn[i]: kn[i]=True; o.append(i)
        return np.array(o,int)
    def course(s,tiers=False):
        C=s.S['course']
        if tiers: return s.seq([g for t in(1,2,3) for u in C for _,k,g in u['teaches'] if k==t])
        return s.seq([g for u in C for _,k,g in sorted(u['teaches'],key=lambda x:x[1])])
    def cefr(s):
        L=['a1','a2','b1','b2','c1']; rows=[]
        for r in csv.DictReader(open(s.W+'/dl/ELELex.tsv',encoding='utf8'),delimiter='\t'):
            t=r['tag'] or '?'; p='N' if t[0]=='N' else 'A' if t[0]=='A' else 'V' if t[0]=='V' else 'f'; i=s.id.get(f"W:{r['word']}|{p}")
            if i is None: continue
            f=[float(r[f'level_freq@{l}']) for l in L]; lev=next((j for j,x in enumerate(f) if x>=20),5); rows.append((lev,-f[min(lev,4)],i))
        words=[i for *_,i in sorted(rows)]
        return s.merge(words)
    def merge(s,words):
        # Grammar is absent from word lists. Grant each list the corpus-best grammar at the same pace.
        fr=plan(s.sp,s.none,s.w,1e9,'freq'); gr=[i for i in fr if s.names[i][0]!='W']; pos={i:p for p,i in enumerate([i for i in fr if s.names[i][0]=='W'])}
        rank=[]; c=0
        for i in fr:
            if s.names[i][0]=='W': c+=1
            else: rank.append(c)
        o=[]; g=0
        for n,i in enumerate(words):
            while g<len(gr) and rank[g]<=n: o.append(gr[g]); g+=1
            o.append(i)
        return s.seq([o])
# One plain French phrase per interest, written from the scenario names alone, before any test scenario was read.
INTEREST={'alarm':'réveil et alarmes','audio':'volume du son','calendar':'agenda et rendez-vous','cooking':'cuisine et recettes','datetime':'date et heure','email':'e-mails','general':'conversation générale et blagues','iot':'lumières et appareils de la maison','lists':'listes de courses et de tâches','music':'musique et chansons','news':'actualités','play':'écouter de la musique, la radio, des livres audio et jouer','qa':'questions de culture générale','recommendation':'recommandations de sorties, films et restaurants','social':'réseaux sociaux','takeaway':'commander un repas à emporter','transport':'transports, trains, taxis et trafic','weather':'météo'}
def show(rows,fs):
    print(f"{'':26}"+''.join(f'{k:>{7*len(B)}}' for k in fs)); print(f"{'effort':26}"+''.join(f'{b:7d}' for _ in fs for b in B))
    for n,r in rows: print(f'{n:26}'+''.join(f'{100*x:7.1f}' for k in fs for x in r[k]),flush=True)
if __name__=='__main__':
    t0=time.time(); w=World(sys.argv[1]); part='test' if 'test' in sys.argv else 'dev'; fs={k:w.fast(v) for k,v in w.sets[part].items()}; ex=sys.argv[2]
    print(part,{k:(len(v),len({m['key'] for m in v})) for k,v in w.sets[part].items()},round(time.time()-t0),'s'); rows=[]
    def run(n,o): rows.append((n,w.curve(np.asarray(o,int),fs)))
    P=lambda m,**k:plan(w.sp,w.none,w.w,B[-1],m,**k)
    if ex=='first':
        rng=np.random.default_rng(1); fr=P('freq',percost=False)
        run('random (top 5000 items)',rng.permutation(plan(w.sp,w.none,w.w,5000,'freq'))); run('course, unit by unit',w.course()); run('course, tier by tier',w.course(True)); run('CEFR lexicon + grammar',w.cefr())
        run('frequency',fr); run('frequency / effort',P('freq'))
        for lam in(.01,.05,.1,.2,.3,.5,.8):
            t=time.time(); run(f'soft lam={lam}',P('soft',lam=lam,gamma=1.)); print(lam,round(time.time()-t,1),'s')
    if ex=='oracle':
        run('frequency / effort',P('freq')); run('soft lam=.4',P('soft',lam=.4,gamma=1.))
        for g in(.3,.7): run(f'soft .4 family {g}',P('soft',lam=.4,gamma=g))
        t=time.time(); run('bundle',P('bundle',gamma=1.,maxlen=1500)); print('bundle',round(time.time()-t))
        t=time.time(); run('bundle family .5',P('bundle',gamma=.5,maxlen=1500)); print('bundle',round(time.time()-t))
        run('horizon',P('horizon',lam=.4,gamma=1.))
        for k,v in w.sets[part].items():
            sp=Space([m['it'] for m in v],w.n,w.cost,[m['key'] for m in v]); one=np.ones(len(v))
            for m,kw in(('freq',{}),('soft',dict(lam=.4,gamma=.2)),('bundle',dict(gamma=.2,maxlen=1500))): run(f'CHEAT plan on {k} {m}',plan(sp,w.none,one,3000,m,**kw))
    if ex=='interest':
        from demand import cached,interest,embed
        E=cached([m['es'] for m in w.train],w.W+'/os.npy'); T=w.scen[part=='test'::2]; by={t:[m for m in w.sets[part]['assistant'] if m['g'].startswith(t+'/')] for t in T}
        f1={t:w.fast(v) for t,v in by.items()}; mean={}
        def go(n,fn):
            c=np.array([w.curve(np.asarray(fn(t),int),{t:f1[t]})[t] for t in T]); mean[n]=c.mean(0); print(f'{n:44}'+''.join(f'{100*x:7.1f}' for x in c.mean(0)),' @400:',' '.join(f'{100*x:.0f}' for x in c[:,2]),flush=True)
        print('interests:',T); print(' '*44+''.join(f'{b:7d}' for b in B))
        fr=P('freq'); so=P('soft',lam=.4,gamma=.5); co=w.course(); go('course',lambda t:co); go('frequency',lambda t:fr); go('soft, no interest',lambda t:so)
        def words(t):
            i=[i for i in range(w.n) if w.names[i][0]=='W' and w.names[i][-1]!='f']; fq=np.bincount(w.sp.idx,minlength=w.n)[i]; e=embed([w.names[j][2:-2] for j in i])@embed([INTEREST[t]])[0]
            top=[i[j] for j in np.argsort(-e*(fq>=3))[:150]]; o=[]; 
            for a,b in zip(fr,top+[None]*len(fr)): o+=[a]+([b] if b is not None else [])
            return w.seq([o])
        go('frequency + nearest topic words, alternating',words)
        for share in(.5,.8):
            for top in(1000,4000):
                W={t:interest(E,[INTEREST[t]],w.w,share,top) for t in T}
                go(f'frequency in wanted messages {share} {top}',lambda t:plan(w.sp,w.none,W[t],3000,'freq')); go(f'soft in wanted messages {share} {top}',lambda t:plan(w.sp,w.none,W[t],3000,'soft',lam=.4,gamma=.5))
        for t in T[:4]:
            k=np.argsort(-interest(E,[INTEREST[t]],w.w,.999))[:8]; print(t,[w.train[i]['es'] for i in k])
        sys.exit()
    show(rows,fs)
