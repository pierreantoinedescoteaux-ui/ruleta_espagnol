"""What makes a Spanish item hard, and does knowledge transfer? Measured on real learners.
Duolingo spaced repetition data (Settles & Meeder 2016, CC BY-NC 4.0): English speakers learning Spanish.
Usage: effort.py WORK (needs WORK/dl/duo.csv, WORK/dl/es-en.txt, wordfreq)"""
import sys,re,os,json,collections,difflib,unicodedata
import numpy as np,pandas as pd
W=sys.argv[1]; p=W+'/duo_es.pkl'
if not os.path.exists(p):
    out=[]
    for d in pd.read_csv(W+'/dl/duo.csv',chunksize=2_000_000,usecols=['learning_language','ui_language','user_id','lexeme_string','timestamp','delta','history_seen','history_correct','session_seen','session_correct']):
        out.append(d[(d.learning_language=='es')&(d.ui_language=='en')].drop(columns=['learning_language','ui_language']))
    pd.concat(out).to_pickle(p)
d=pd.read_pickle(p); print(len(d),'reviews',d.user_id.nunique(),'learners')
L=d.lexeme_string.str.extract(r'^([^/]*)/([^<]*)(.*)$'); d['form'],d['lem'],d['tag']=L[0],L[1],L[2]
strip=lambda s:''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))
gl=collections.defaultdict(list)
for l in open(W+'/dl/es-en.txt',encoding='utf8'):
    a,b=l.split()[:2]; gl[a].append(b)
sim=lambda a,b:difflib.SequenceMatcher(None,strip(a),strip(b)).ratio()
from wordfreq import zipf_frequency as z
lx=d.groupby('lexeme_string').agg(form=('form','first'),lem=('lem','first'),tag=('tag','first'),n=('session_seen','sum'),k=('session_correct','sum'),hist=('history_seen','mean')).reset_index()
lx=lx[(lx.n>=150)&~lx.form.str.contains(r'[<*]')].copy()
lx['cog']=[max([sim(a,g) for g in gl.get(l,[])+gl.get(a,[])] or [np.nan]) for a,l in zip(lx.form,lx.lem)]
lx['zipf']=[z(f,'es') for f in lx.form]; lx['len']=lx.form.str.len(); lx['verb']=lx.tag.str.contains('<v').astype(int)
lx['func']=lx.tag.str.contains(r'<(?:pr|det|prn|cnj|adv)').astype(int)
lx['past']=lx.tag.str.contains(r'<(?:ifi|pii|fti|cni|prs|pis|pp|ger)>').astype(int)
lx=lx.dropna(); lx['err']=np.log((lx.n-lx.k+1)/(lx.k+1)); X=lx[['cog','zipf','len','verb','func','past']]
Z=(X-X.mean())/X.std(); M=np.c_[np.ones(len(Z)),Z,np.log(lx['hist'])-np.log(lx['hist']).mean()]; w=np.sqrt(np.minimum(lx.n,5000)).values
b,*_=np.linalg.lstsq(M*w[:,None],lx.err*w,rcond=None); r=lx.err-M@b
wm=np.average(lx.err,weights=w**2); print('lexemes',len(lx),'R2',round(1-np.sum((r*w)**2)/np.sum(((lx.err-wm)*w)**2),3))
print('log-odds of error per 1 sd:',dict(zip(['const']+list(X)+['loghist'],b.round(3))))
print('error rate percentiles 5/25/50/75/95:',np.percentile((lx.n-lx.k)/lx.n,[5,25,50,75,95]).round(3))
# ---- transfer: first meetings with an item, given what else this learner has already met
d=d.sort_values('timestamp',kind='stable'); d['isv']=d.tag.str.contains('<vb')
v=d[d.isv].copy(); v['cls']=v.lem.str[-2:]; v['cell']=v.cls+v.tag.str.replace(r'<vb\w*>','',regex=True)
first=v.drop_duplicates(['user_id','lexeme_string']).copy()
g=first.groupby('user_id'); first['nverb']=g.cumcount()
first['samelem']=first.groupby(['user_id','lem']).cumcount(); first['samecell']=first.groupby(['user_id','cell']).cumcount()
u=d.groupby('user_id').agg(k=('session_correct','sum'),n=('session_seen','sum')); 
e=first[(first.history_seen<=6)&(first.nverb>=1)].copy(); e['y']=e.session_correct/e.session_seen
ucor=(u.k/u.n).reindex(e.user_id).values; e['u']=ucor
lm=e.groupby('lexeme_string').y.transform('mean'); cnt=e.groupby('lexeme_string').y.transform('size'); e=e[cnt>=20]; e['r']=e.y-lm[cnt>=20]
e['A']=(e.samelem>0).astype(float); e['B']=np.log1p(e.samecell); e['N']=np.log1p(e.nverb); e['H']=np.log(e.history_seen)
def wi(c): return e[c]-e.groupby('lexeme_string')[c].transform('mean')
M=np.c_[wi('A'),wi('B'),wi('N'),wi('H'),wi('u')]; b,*_=np.linalg.lstsq(M,e.r,rcond=None); rs=e.r-M@b
se=np.sqrt(np.diag(np.linalg.inv(M.T@M))*rs.var())
print('early verb forms:',len(e),'mean accuracy',round(e.y.mean(),3))
for nme,bb,s in zip(['met another form of the same verb','log(1+other verbs met in this tense+person+class)','log(1+any verb forms met)','log exposures','learner ability'],b,se): print(f'  {nme}: {bb:+.4f} (se {s:.4f})')
