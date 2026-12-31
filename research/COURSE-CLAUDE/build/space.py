"""Messages as sets of knowledge items, plus effort, for training, testing, the course and the inventory.
Usage: space.py WORK inventory.csv...  ->  WORK/space.pkl"""
import sys,re,csv,json,pickle,collections,difflib,math,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import knowledge
from knowledge import Verbs,analyse,clause,strip
W=sys.argv[1]; kb=pickle.load(open(W+'/kb.pkl','rb')); A,cl,keep,ph,D=(kb[k] for k in('A','cl','keep','ph','D')); R=kb['R']
knowledge.NAMES.update(kb['names']); maxph=max(map(len,ph))
def items(a,c):
    """The full set of things to know to say this sentence, or None when the analysis is not trustworthy."""
    out=set(); i=0; n=len(a)
    while i<n:
        for k in range(min(maxph,n-i),1,-1):
            key=tuple(t[0] for t in a[i:i+k])
            if key in ph: out.add('P:'+' '.join(key)); i+=k; break
        else:
            if 'BAD' in a[i][4]: return None
            out.update(a[i][4]); i+=1
    return out|c[0]|{f'V:{v}>{x}' for v,x in c[1] if (v,x) in keep and f'W:{v}|V' in out}
FUNC=re.compile(r'\|f$')
def key(s):
    """What the message is about, ignoring person, number, tense, politeness and function words."""
    k=sorted(x for x in s if (x[0]=='W' and not FUNC.search(x)) or x[0] in 'P' or (x[0]=='V' and not x.endswith('+N')))
    return ' '.join(k) or ' '.join(sorted(s))
# --- parse course and inventory strings with the same code
import spacy; nlp=spacy.load('es_core_news_md',disable=['ner']); V=Verbs(W+'/dl/unimorph.tsv')
vf=collections.Counter(t[2] for r in R if r[0]=='os' for t in A[r[3]] if t[3]=='VERB')
def parse(texts):
    o={}
    for s,d in zip(texts,nlp.pipe(texts,batch_size=256)):
        a=analyse([(t.text,t.lemma_,t.pos_,t.dep_,t.head.i,str(t.morph)) for t in d],V,vf)
        for j,t in enumerate(a):
            if 'BAD' in t[4]: a[j]=t[:4]+([f'W:{t[0]}|f'],)+t[5:]
        o[s]=items(a,clause(a)) or set()
    return o
course=json.load(open(W+'/course.json')); T=parse(sorted({t for u in course for t,_ in u['teaches']}))
inv=[r for f in sys.argv[2:] for r in csv.DictReader(open(f,encoding='utf-8-sig'))]; I=parse([r['es'] for r in inv])
idx={}; g=lambda s:np.array(sorted(idx.setdefault(x,len(idx)) for x in s),dtype=np.int32)
data=collections.defaultdict(list); lost=collections.Counter(); tot=collections.Counter()
for r in R:
    tot[r[0]]+=1; s=items(A[r[3]],cl[r[3]])
    if not s: lost[r[0]]+=1; continue
    data[r[0]].append(dict(it=g(s),n=int(r[2]),g=r[1],es=r[3],fr=r[4],key=key(s)))
print('unusable',{k:f'{lost[k]}/{tot[k]}' for k in tot})
C=[dict(id=u['id'],title=u['title'],kind=u['kind'],teaches=[(t,k,g(T[t])) for t,k in u['teaches']]) for u in course]
E=[dict(id=r['id'],es=r['es'],fr=r['fr'],topic=r['topic'],it=g(I[r['es']])) for r in inv]
names=list(idx)
# --- effort, in units of one ordinary new word. Deliberately shallow: on real learners item features explain ~11%.
def cog(u):
    c=D.get(u); w=strip(u[2:].split('|')[0])
    return max([difflib.SequenceMatcher(None,w,strip(f)).ratio()*min(1,p*4) for p,f in c[:3]] or [0]) if c else 0
def cost(n):
    k=n[0]
    if k=='W': return (1.15 if n.endswith('|V') else 1.0)*(.7 if cog(n)>=.8 else .85 if cog(n)>=.6 else 1)
    return dict(E=.8,S=.5,F=.7,M=1.0,V=.5,X=1.5,P=1.0)[k]
costs=np.array([cost(n) for n in names])
print(len(names),collections.Counter(n[0] for n in names),{k:len(v) for k,v in data.items()})
gl={n:[f for p,f in D.get(n,[])[:3]] for n in names if n[0]=='W'}
pickle.dump(dict(names=names,cost=costs,data=dict(data),course=C,inv=E,gloss=gl),open(W+'/space.pkl','wb'),protocol=5)
for r in data['tat'][500:506]: print(r['es'],[names[i] for i in r['it']],'|',r['key'])
