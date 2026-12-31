"""What does this learner want to say? Turns an interest (any text, any language) into weights over messages.
No topic is programmed: a static multilingual embedding compares the text with every message."""
import os,numpy as np
_m=None
def embed(texts):
    global _m
    if _m is None:
        from model2vec import StaticModel; _m=StaticModel.from_pretrained('minishlab/potion-multilingual-128M')
    e=_m.encode(list(texts),show_progress_bar=False).astype(np.float32); return e/np.maximum(np.linalg.norm(e,axis=1,keepdims=True),1e-6)
def cached(texts,path):
    if os.path.exists(path):
        e=np.load(path)
        if len(e)==len(texts): return e.astype(np.float32)
    e=embed(texts); np.save(path,e.astype(np.float16)); return e
def interest(E,texts,base,share=.7,top=3000,feedback=60,sharp=12.):
    """Mix everyday demand with the messages closest to the interest. `feedback` re-queries with its own best hits."""
    q=embed(texts); s=(E@q.T).max(1) if len(q)<4 else np.sort(E@q.T,1)[:,-3:].mean(1)
    if feedback:
        b=np.argpartition(-s,feedback)[:feedback]; c=E[b].mean(0)+q.mean(0); s=.5*s+.5*(E@(c/np.linalg.norm(c)))
    k=np.argpartition(-s,top)[:top]; t=np.zeros(len(E)); t[k]=np.exp(sharp*(s[k]-s[k].max()))
    return (1-share)*base/base.sum()+share*t/t.sum()
