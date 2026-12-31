"""Repair: one word, one item. The tagger calls "gracias" a noun in one place and an interjection in another, so a word the
course teaches could fail to count in a sentence. Non-verb variants of a word are merged under their commonest label, and a
one-word course or inventory entry also gets credit for the commonest reading of that spelling.
Usage: merge.py WORK (space2.pkl, forms.json -> space3.pkl)"""
import sys,re,json,pickle,collections
import numpy as np
W=sys.argv[1]; S=pickle.load(open(W+'/space2.pkl','rb')); N=S['names']; f=np.zeros(len(N))
for m in S['data']['os']: f[m['it']]+=1
g=collections.defaultdict(list)
for i,n in enumerate(N):
    if n[0]=='W' and n[-2:] in('|N','|A','|f'): g[n[2:-2]].append(i)
to=np.arange(len(N))
for v in g.values():
    if len(v)>1: to[v]=max(v,key=lambda i:f[i])
mp=lambda it:np.unique(to[it]).astype(np.int32); print('merged',int((to!=np.arange(len(N))).sum()),'of',len(N))
def key(it):
    s=[N[i] for i in it]; k=sorted(x for x in s if (x[0]=='W' and x[-2:]!='|f') or x[0]=='P' or (x[0]=='V' and not x.endswith('+N'))); return ' '.join(k) or ' '.join(sorted(s))
for ms in S['data'].values():
    for m in ms: m['it']=mp(m['it']); m['key']=key(m['it'])
idx={n:i for i,n in enumerate(N)}; F={a:[idx[x] for x in it if x in idx] for a,it in json.load(open(W+'/forms.json'))}
def lenient(text,it):
    w=re.findall(r'\w+',text.lower()); w=[x for x in w if x not in('el','la','los','las','un','una')] or w
    return mp(np.r_[it,F[w[0]]].astype(int)) if len(w)==1 and w[0] in F else mp(it)
for u in S['course']: u['teaches']=[(t,k,lenient(t,g)) for t,k,g in u['teaches']]
for e in S['inv']: e['it']=lenient(e['es'],e['it'])
S['alias']={N[i]:int(to[i]) for i in range(len(N))}; pickle.dump(S,open(W+'/space3.pkl','wb'),protocol=5)
