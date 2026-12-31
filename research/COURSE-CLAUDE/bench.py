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
        f=next((p for p in(W+'/space3.pkl',W+'/space2.pkl') if os.path.exists(p)),W+'/space.pkl'); s.S=S=pickle.load(open(f,'rb')); s.names=S['names']; s.id=S.get('alias') or {n:i for i,n in enumerate(s.names)}; s.n=len(s.names); s.cost=S['cost']; s.W=W
        s.train=S['data']['os']+S['data'].get('ret',[])+S['data'].get('img',[]); s.w=np.sqrt(np.array([m['n'] for m in s.train],float)); s.w[len(S['data']['os']):]=0; s.tag=np.array(['']*len(S['data']['os'])+[m['g'] for m in s.train[len(S['data']['os']):]]); s.n0=len(S['data']['os']); s.nr=len(S['data'].get('ret',[])); s.sp=Space([m['it'] for m in s.train],s.n,s.cost,[m['key'] for m in s.train])
        scen=sorted({m['g'].split('/')[0] for m in S['data']['mas']}); s.scen=scen; d=S['data']
        s.sets={}
        for part in(0,1):
            t='test' if part else 'dev'
            s.sets[t]={'everyday':[m for m in d['tat'] if half(m['key'])==part],'assistant':[m for m in d['mas'] if scen.index(m['g'].split('/')[0])%2==part]}
        s.sets['test']['travel']=d['wvf']+d['wve']
        s.none=np.zeros(s.n,bool)
    def lean(s,size=40000,seed=2):
        """A random 40,000-message sample plans as well as all 250,000 (experiment `small`)."""
        k=np.zeros(len(s.w),bool); k[np.random.default_rng(seed).permutation(s.n0)[:size]]=True; k[np.array([any('2PL' in s.names[i] or s.names[i]=='W:os|f' for i in m['it']) for m in s.train])]=False; s.w=np.where(k,s.w,0)
    def planw(s,weights,budget,method='soft',known=None,**k):
        i=np.flatnonzero(weights>0); return plan(Space([s.train[j]['it'] for j in i],s.n,s.cost,[s.train[j]['key'] for j in i]),s.none if known is None else known,weights[i],budget,method,**k)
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
def near(E,qi,top=40,sharp=15.):
    """Spread each imagined sentence over the real sentences that resemble it."""
    t=np.zeros(len(E)); S=E@E[qi].T
    for j in range(S.shape[1]):
        k=np.argpartition(-S[:,j],top)[:top]; x=np.exp(sharp*(S[k,j]-1)); t[k]+=x/x.sum()
    return t
def checked(w,topic,i,keep):
    """Mined messages must also resemble what someone would say about the interest. Catches 'course à pied' -> 'curso'."""
    from demand import embed
    j=np.flatnonzero(w.tag[w.n0+w.nr:]==topic)+w.n0+w.nr
    if not len(j): return i
    S=embed([w.train[a]['es'] for a in i])@embed([w.train[a]['es'] for a in j]).T; s=np.sort(S,1)[:,-3:].mean(1); return i[np.argsort(-s)[:int(keep*len(i))]]
def demand(w,E,topic,text=None,share=.6,img=0.,smooth=0.,ret=1.,top=1500,cut=None,check=0.):
    """Weights over all messages for an interest: everyday use + mined + imagined messages."""
    from demand import interest
    b=w.w/w.w.sum(); parts=[]
    if ret=='os': parts.append((1.,interest(E,text,np.maximum(w.w,1e-9),1.,top)))
    elif ret:
        i=np.flatnonzero(w.tag[w.n0:w.n0+w.nr]==(topic if ret!='x' else 'x'+topic))+w.n0; i=i[:cut]; i=checked(w,topic,i,check) if check else i; t=np.zeros(len(b)); t[i]=1; parts.append((1. if ret=='x' else ret,t/t.sum()))
    if img or smooth:
        i=np.flatnonzero(w.tag[w.n0+w.nr:]==topic)+w.n0+w.nr
        if len(i):
            if img: t=np.zeros(len(b)); t[i]=1; parts.append((img,t/t.sum()))
            if smooth: t=near(E,i); parts.append((smooth,t/t.sum()))
    z=sum(a for a,_ in parts); return (1-share)*b+share*sum(a*t for a,t in parts)/z
class Judge:
    """Can the learner get the message across with ANY sentence they are able to say? Judged by a transformer the
    engine never uses, over real sentences. Threshold .90 was set by reading examples on the development half."""
    def __init__(s,w,sets,limit=2500,tau=.90):
        J=pickle.load(open(w.W+'/judge.pkl','rb')); s.w=w; s.tau=tau; idx=w.id; nm=pickle.load(open(w.W+'/space.pkl','rb'))['names']; mp=np.array([idx[n] for n in nm]); s.sp=Space([np.unique(mp[m['it']]) for m in J['C']],w.n,w.cost); E=J['E'].astype(np.float32); s.q={}; s.C=J['C']
        for k in sets:
            a,b=[x[:limit].astype(np.float32) for x in J['q'][k]]; S=.5*a@E.T+.5*b@E.T; r,c=np.nonzero(S>=tau); s.q[k]=(len(a),r,c,[mp[m['it']] for m in J['Q'][k][:limit]])
    def __call__(s,k,known):
        n,r,c,own=s.q[k]; ok=s.sp.missing(known)==0; hit=np.bincount(r[ok[c]],minlength=n)>0
        return hit|np.array([known[o].all() for o in own])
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
    if ex=='profiles':
        fr=P('freq'); so=P('soft',lam=.4,gamma=.5); N=w.names; Z=[25,50,100,200,400]
        def know(ids): k=w.none.copy(); k[list(ids)]=True; return k
        top=lambda f,n:[i for i in fr if f(N[i])][:n]; rng=np.random.default_rng(3)
        prof={'beginner':know([]),
          'words only (600 nouns+adjectives, 150 infinitives)':know(top(lambda n:n[0]=='W' and n[-2:] in('|N','|A'),600)+top(lambda n:n[-2:]=='|V',150)),
          'grammar only (rules, 80 function words, 40 verbs)':know(top(lambda n:n[0] in'EXMV',150)+top(lambda n:n[-2:]=='|f',80)+top(lambda n:n[-2:]=='|V',40)+top(lambda n:n[0] in 'SF',40)),
          'halfway through the Ruleta course':know(w.course()[:len(w.course())//2]),
          'patchy (random half of the 1200 commonest)':know(rng.permutation(fr[:1200])[:600])}
        for pn,k in prof.items():
            print(f'\n{pn}: knows {k.sum()} items; new things to say, % of all, after effort',Z,' '.join(f'{x}: starts {100*f(k).mean():.1f}' for x,f in fs.items()))
            for n,o in [('frequency',[i for i in fr if not k[i]]),('fixed beginner plan minus known',[i for i in so if not k[i]])]+[(f'adaptive lam={l}',plan(w.sp,k,w.w,500,'soft',lam=l,gamma=.5)) for l in(.05,.2,.4)]+[('adaptive bundles',plan(w.sp,k,w.w,500,'bundle',gamma=.5)),('best of both: bundle+look',plan(w.sp,k,w.w,500,'bundle',gamma=.5,look=.02))]:
                c=w.curve(np.asarray(o,int),fs,k,Z); print(f'  {n:34}'+' |'.join(''.join(f'{100*x:6.1f}' for x in c[q]) for q in fs),flush=True)
        sys.exit()
    if ex=='reach':
        from engine import meaning_graph
        from demand import cached
        J=Judge(w,[(part,k) for k in w.sets[part]]); fs2=dict(fs); fs2.update({'gist '+k:(lambda kn,k=k:J((part,k),kn)) for k in w.sets[part]})
        fr=P('freq'); el=w.none.copy(); el[fr[:6000]]=True; tr=w.train[:w.n0]; keep=[i for i in range(w.n0) if el[tr[i]['it']].all()]; ms=[tr[i] for i in keep]; ww=w.w[keep]
        t=time.time(); Ee=cached([m['es'] for m in ms],w.W+'/re.npy'); Ef=cached([m['fr'] for m in ms],w.W+'/rf.npy'); E=Ee+Ef; E/=np.maximum(np.linalg.norm(E,axis=1,keepdims=True),1e-6); print('embedded',len(ms),round(time.time()-t)); sp=Space([m['it'] for m in ms],w.n,w.cost)
        G=meaning_graph(E); print('graph',len(G[1]),round(time.time()-t),flush=True)
        q=lambda n,o:rows.append((n,w.curve(np.asarray(o,int),fs2,budgets=B[:5])))
        q('course',w.course()); q('frequency',fr); q('soft .4 family .5',P('soft',lam=.4,gamma=.5))
        for l in(.2,.4,.6): t=time.time(); q(f'reach lam={l}',plan(sp,w.none,ww,1700,'reach',G,lam=l)); print(l,round(time.time()-t),flush=True)
        q('reach lam=.4 uniform',plan(sp,w.none,np.ones(len(ms)),1700,'reach',G,lam=.4))
        B[:]=B[:5]; show(rows,fs2); sys.exit()
    if ex=='course':
        fr=P('freq'); so=P('soft',lam=.4,gamma=.5); co=w.course(); tc=w.course(True); F=json.load(open(w.W+'/forms.json')); inc=w.none.copy(); inc[co]=True
        # A form list teaches unanalysed words: each new form costs a full item even when its parts were seen before.
        o=[];c=[];kn=set(); spent=0
        for f,it in F:
            new=[w.id[i] for i in it if i in w.id and w.id[i] not in kn]; kn|=set(new); o+=new; c+=[1/max(len(new),1)]*len(new) if new else []
            if not new and o: c[-1]+=1
        o=np.array(o); c=np.array(c); cum=np.cumsum(c); r={k:[] for k in fs}
        for b in B:
            k=w.none.copy(); k[o[:np.searchsorted(cum,b,side='right')]]=True
            for q,f in fs.items(): r[q].append(f(k).mean())
        run('course, unit by unit',co); run('course, tier by tier',tc); fw=[i for i in fr if w.names[i][-2:]=='|f' and not inc[i]][:60]; run('course + 60 missing function words first',w.seq([fw,co])); run('course items, engine order',[i for i in so if inc[i]]+[i for i in co if i not in set(so)]); rows.append(('word-form frequency list',r)); run('item frequency',fr); run('engine (soft)',so)
        print('course teaches',inc.sum(),'items, effort',round(w.cost[inc].sum())); show(rows,fs)
        print('first 70:',' '.join(w.names[i] for i in so[:70])); print('most valuable items the course never teaches:',' '.join(w.names[i] for i in [i for i in so if not inc[i]][:90]))
        late=[i for i in so[:300] if inc[i] and list(co).index(i)>900]; print('taught late:',' '.join(w.names[i] for i in late[:50])); sys.exit()
    if ex=='general':
        # Whose everyday life? Films alone, or films mixed with messages mined for the 63 inventory topics.
        t63=np.array([t.startswith('t:') for t in w.tag]); a=w.w/w.w.sum(); b=np.zeros(len(a)); 
        for t in set(w.tag[t63]): i=w.tag==t; b[i]+=1/i.sum()
        b/=b.sum(); far=np.array([any('2PL' in w.names[i] or w.names[i] in('W:os|f','W:vosotros|f','W:vuestro|f','W:vuestra|f') for i in m['it']) for m in w.train])
        for m,k in(('freq',{}),('soft',dict(lam=.4,gamma=.5))):
            for s0 in(0,.3,.5,.7,1.): run(f'{m} {s0:.0%} topical',plan(w.sp,w.none,(1-s0)*a+s0*b,3000,m,**k))
        c=(.5*a+.5*b)*~far; o=plan(w.sp,w.none,c,3000,'soft',lam=.4,gamma=.5); run('soft 50% topical, no vosotros',o)
        show(rows,fs); print(' '.join(w.names[i] for i in o[:120])); sys.exit()
    if ex=='robust':
        B[:]=[200,400,800,1600]; rng=np.random.default_rng(11); nb=w.n0; tr=w.train[:nb]; base=[m['it'] for m in tr]; ww=w.w[:nb]; keys=[m['key'] for m in tr]
        def world(its,n=w.n,cost=w.cost,ww=ww,fam=keys): return lambda m,known=w.none,**k:plan(Space(its,n,cost,fam),known if n==w.n else np.zeros(n,bool),ww,B[-1]+100,m,**k)
        S1=dict(lam=.4,gamma=.5)
        def both(name,wd,**kw):
            for m,k in(('freq',{}),('soft',S1)): rows.append((f'{name} · {m}',w.curve(np.asarray(wd(m,**k),int),fs,budgets=B,**kw)))
        both('clean',world(base))
        co=w.course(); rows.append(('course',w.curve(co,fs,budgets=B)))
        for n in(1000,5000,25000): i=rng.permutation(nb)[:n]; both(f'only {n} messages',world([base[j] for j in i],ww=ww[i],fam=[keys[j] for j in i]))
        def noise(p):
            pool=np.concatenate(base); o=[]
            for x in base: x=x.copy(); f=rng.random(len(x))<p; x[f]=rng.choice(pool,f.sum()); o.append(np.unique(x))
            return o
        for p in(.1,.3): both(f'{p:.0%} of items mislabelled',world(noise(p)))
        bad={w.id[f'W:{v}|V'] for v in('tener','querer','venir','poner')}; i=[j for j in range(nb) if not bad&set(base[j])]; both('4 verbs missing from the verb table',world([base[j] for j in i],ww=ww[i],fam=[keys[j] for j in i]))
        gram=np.array([n[0] in 'VXP' for n in w.names]); both('no constructions in the data',world([x[~gram[x]] for x in base]))
        for sd in(.5,1.): c=w.cost*np.exp(rng.normal(0,sd,w.n)); both(f'true effort differs (sd {sd})',world(base),cost=c); both(f'  same, engine told true effort',world(base,cost=c),cost=c)
        show(rows,fs)
        # Does the advantage depend on rules transferring to new verbs? Make every verb+ending pair cost extra.
        print('\nif each new verb + known ending still costs x extra effort'); rows.clear(); F=json.load(open(w.W+'/forms.json'))
        for x in(0,.25,.5,1.):
            ix={}; 
            def ext(ms):
                o=[]
                for it in ms:
                    v=[w.names[i] for i in it if w.names[i][-2:]=='|V']; e=[w.names[i] for i in it if w.names[i][0]=='E']; o.append(np.r_[it,[w.n+ix.setdefault((a,b),len(ix)) for a in v[:1] for b in e]].astype(np.int32) if len(v)==1 else it)
                return o
            tb=ext(base); te={k:ext([m['it'] for m in v]) for k,v in w.sets[part].items()}; n=w.n+len(ix); c=np.r_[w.cost,np.full(len(ix),max(x,1e-6))]
            f2={}
            for k,v in w.sets[part].items():
                u=np.unique([m['key'] for m in v],return_inverse=True)[1]; sp=Space(te[k],n,c,u); f2[k]=(lambda kn,sp=sp,u=u:np.bincount(u,sp.missing(kn)==0,u.max()+1).astype(bool))
            z=w.none; w.none=np.zeros(n,bool)
            for m,k in(('freq',{}),('soft',S1)): o=plan(Space(tb,n,c,keys),w.none,ww,B[-1]+100,m,**k); rows.append((f'x={x} · {m}',w.curve(o,f2,budgets=B,cost=c)))
            w.none=z
        show(rows,fs); sys.exit()
    if ex=='small':
        nb=w.n0; rng=np.random.default_rng(2); full=np.arange(nb); L=np.diff(w.sp.ptr)[:nb]
        def go(n,i,**k): run(n,plan(Space([w.train[j]['it'] for j in i],w.n,w.cost,[w.train[j]['key'] for j in i]),w.none,w.w[i],3000,'soft',**{**dict(lam=.4,gamma=.5),**k}))
        go('all',full); top=np.argsort(-w.w[:nb],kind='stable')
        for n in(10000,25000,40000): go(f'random {n}',rng.permutation(nb)[:n]); go(f'commonest {n}',top[:n])
        two=full[L>=3]; go('all, at least 3 items',two); go('all, uniform weights',full); 
        for g in(.3,.7): go(f'all gamma {g}',full,gamma=g)
        show(rows,fs); sys.exit()
    if ex=='final':
        from demand import embed
        S1=dict(lam=.4,gamma=.5); B[:]=[100,200,400,800,1600]; w.lean(); G=lambda m,**k:w.planw(w.w,1700,m,**k); fr=G('freq'); so=G('soft',**S1); co=w.course(); inc=w.none.copy(); inc[co]=True
        F=json.load(open(w.W+'/forms.json')); o=[];c=[];kn=set()
        for f,it in F:
            new=[w.id[i] for i in it if i in w.id and w.id[i] not in kn]; kn|=set(new); o+=new; c+=[1/len(new)]*len(new) if new else []
            if not new and o: c[-1]+=1
        fc=w.cost.copy(); fc[o]=c; fo=np.array(o)
        def boot(x,y,n=1000):
            r=np.random.default_rng(0); i=r.integers(0,len(x),(n,len(x))); a,b=x[i].mean(1),y[i].mean(1); return np.percentile(a/np.maximum(b,1e-9),[2.5,97.5])
        G0=[('course, unit by unit',co,None),('course, tier by tier',w.course(True),None),('course items, engine order',w.seq([[i for i in so if inc[i]],co]),None),('CEFR lexicon + grammar',w.cefr(),None),('word-form frequency list',fo,fc),('item frequency',fr,None),('engine',so,None)]
        for n,o,c in G0: rows.append((n,w.curve(np.asarray(o,int),fs,budgets=B,cost=c)))
        show(rows,fs)
        at=lambda o,b,f: (lambda k:(k.__setitem__(o[:np.searchsorted(np.cumsum(w.cost[o]),b,side='right')],True),f(k))[1])(w.none.copy()).astype(float)
        for k,f in fs.items():
            for b in(400,1600): print(f'{k} @{b}: engine/course {boot(at(so,b,f),at(w.course(True),b,f)).round(1)}  engine/item frequency {boot(at(so,b,f),at(fr,b,f)).round(2)}  same items reordered/course {boot(at(G0[2][1],b,f),at(w.course(True),b,f)).round(1)}')
        # ---- interests
        done=set(w.tag[w.n0+w.nr:]); TX=json.load(open(w.W+'/topics.json')); f1={}
        for t in w.scen[part=='test'::2]: f1['s:'+t]=w.fast([m for m in w.sets[part]['assistant'] if m['g'].startswith(t+'/')])
        if part=='test':
            sec={'v:Problems':('Problèmes','Problems'),'v:Transport':('Bus et train','Bus and train','At the airport'),'v:Directions':('Orientation','Directions'),'v:Taxi':('Taxi',),'v:Lodging':('Logement','Lodging'),'v:Money':('Argent','Money'),'v:Eating':('Repas','Eating'),'v:Bars':('Bars','Bars and clubs'),'v:Shopping':('Achat','Shopping'),'v:Driving':('Conduire','Driving'),'v:Authority':('Autorités','Authority'),'v:Emergencies':('Emergencies',)}
            for t,ss in sec.items():
                ms=[m for m in w.sets['test']['travel'] if m['g'].strip() in ss]
                if len(ms)>=8: f1[t]=w.fast(ms)
        T=[t for t in f1 if t in done]; print('\ninterests',len(T),'without imagined data:',[t for t in f1 if t not in done])
        C=w.S['course']; ti=[i for i,u in enumerate(C) if u['kind']=='topic']; CE=embed([C[i]['title']+' '+' '.join(x[0] for x in C[i]['teaches'][:25]) for i in ti])
        def near_units(t):
            q=embed(TX[t])[0]; b=[ti[j] for j in np.argsort(-CE@q)[:5]]; return w.seq([g for i in b for _,_,g in C[i]['teaches']]+[g for u in C for _,_,g in u['teaches']])
        W=[i for i in range(w.n) if w.names[i][0]=='W' and w.names[i][-1]!='f']; fq=np.bincount(w.sp.idx,minlength=w.n)[W]; WE=embed([w.names[j][2:-2] for j in W])
        def words(t):
            top=[W[j] for j in np.argsort(-(WE@embed(TX[t])[0])*(fq>=3))[:150]]; o=[]
            for a,b in zip(fr,top+[None]*len(fr)): o+=[a]+([b] if b is not None else [])
            return w.seq([o])
        D=lambda t,**k:demand(w,None,t,share=.6,**k); eng={t:w.planw(D(t,img=1,check=.5),1700,'soft',**S1) for t in T}
        M=[('course',lambda t:w.course(True)),('course, 5 closest units first',near_units),('item frequency',lambda t:fr),('item frequency + nearest words',words),('engine, no interest',lambda t:so),('engine, mined only',lambda t:w.planw(D(t),1700,'soft',**S1)),('engine, imagined only',lambda t:w.planw(D(t,ret=0,img=1),1700,'soft',**S1)),('engine, both (first freeze)',lambda t:w.planw(D(t,img=1),1700,'soft',**S1)),('engine, both, checked',lambda t:eng[t]),('  same, plain frequency order',lambda t:w.planw(D(t,img=1,check=.5),1700,'freq'))]
        for g,name in(('s','assistant requests'),('v','travel phrasebooks')):
            TT=[t for t in T if t[0]==g]
            if not TT: continue
            print(f'\n{name}: mean over {len(TT)} interests  '+' '.join(f'{b:6d}' for b in B)+'   per interest @400:',[t[2:] for t in TT]); R={}
            for n,fn in M: R[n]=np.array([w.curve(np.asarray(fn(t),int),{t:f1[t]},budgets=B)[t] for t in TT]); print(f'{n:44}'+''.join(f'{100*x:7.1f}' for x in R[n].mean(0))+'   '+' '.join(f'{100*x:.0f}' for x in R[n][:,2]),flush=True)
            for a in('course, 5 closest units first','item frequency','item frequency + nearest words'): print('  engine ahead of',a,'at 400 in',int((R['engine, both, checked'][:,2]>R[a][:,2]).sum()),'of',len(TT))
        c=np.mean([[w.curve(eng[t],{'e':fs['everyday']},budgets=B)['e']] for t in T],0)[0]; print('\neveryday messages reached by the interest-led plans (price of the detour):',' '.join(f'{100*x:.1f}' for x in c))
        sys.exit()
    if ex=='interest2':
        from demand import cached
        E=None; T=[t for t in w.scen[part=='test'::2]]; done=set(w.tag[w.n0+w.nr:]); T=[t for t in T if not done or 's:'+t in done]
        f1={t:w.fast([m for m in w.sets[part]['assistant'] if m['g'].startswith(t+'/')]) for t in T}; B[:]=B[:5]; w.lean()
        def go(n,fn):
            c=np.array([w.curve(np.asarray(fn(t),int),{t:f1[t]})[t] for t in T]); print(f'{n:44}'+''.join(f'{100*x:7.1f}' for x in c.mean(0)),' @400:',' '.join(f'{100*x:.0f}' for x in c[:,2]),flush=True)
        print('interests:',T); fr=w.planw(w.w,2000,'freq'); go('frequency',lambda t:fr)
        opt={'mined + imagined':dict(img=1),'checked 50%':dict(check=.5),'checked 50% + imagined':dict(check=.5,img=1),'checked 30% + imagined':dict(check=.3,img=1),'checked 70% + imagined':dict(check=.7,img=1)}
        for n,o in opt.items():
            for share in (.6,):
                c={t:demand(w,E,'s:'+t,[INTEREST[t]],share=share,**o) for t in T}
                for m,k in(('freq',{}),('soft',dict(lam=.4,gamma=.5))):
                    if m=='soft': go(f'{n} {share} {m}',lambda t:w.planw(c[t],2000,m,**k))
        sys.exit()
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
