"""Curriculum engine: which knowledge should this learner acquire next?

A message can be said only when every item in it is known (AND). Several wordings or variants can serve the same
purpose (OR), so a family of messages is worth less each time one of its members becomes possible.

plan(space, known, weights, budget, method) returns an ordered list of item ids.
  freq      how often an item occurs in the messages, the usual baseline
  soft      every message shares its value among its missing items, discounted by `lam` for each other missing item.
            lam=1 is frequency, lam->0 is one-step gain. Everything between is look-ahead.
  reach     soft, but a message is worth the meaning it newly conveys: near-paraphrases of what the learner
            can already say are worth little, and one cheap wording can cover many expensive ones
  bundle    buys the set of missing items with the best (value of ALL messages it completes) / effort
"""
import numpy as np
from numba import njit
from numba.typed import Dict
from numba import types

class Space:
    """Messages x items in compressed form, both directions."""
    def __init__(s,msgs,n_items,cost,family=None):
        s.ptr=np.r_[0,np.cumsum([len(m) for m in msgs])].astype(np.int64)
        s.idx=np.concatenate(msgs).astype(np.int32) if len(msgs) else np.zeros(0,np.int32)
        s.n=n_items; s.m=len(msgs); s.cost=np.asarray(cost,float)
        rows=np.repeat(np.arange(s.m),np.diff(s.ptr)); o=np.argsort(s.idx,kind='stable')
        s.iptr=np.r_[0,np.cumsum(np.bincount(s.idx,minlength=n_items))].astype(np.int64); s.irow=rows[o].astype(np.int32)
        f=np.arange(s.m) if family is None else np.unique(family,return_inverse=True)[1]
        s.fam=f.astype(np.int32); o=np.argsort(f,kind='stable'); s.frow=o.astype(np.int32)
        s.fptr=np.r_[0,np.cumsum(np.bincount(f))].astype(np.int64)
    def missing(s,known): return np.add.reduceat((~known)[s.idx],s.ptr[:-1])

@njit(cache=True)
def _soft(ptr,idx,iptr,irow,fam,fptr,frow,cost,w,known,lam,gamma,budget,q,percost,maxlen):
    n=len(cost); m=len(ptr)-1; known=known.copy(); miss=np.zeros(m,np.int64); lw=np.ones(m); r=w.copy(); sc=np.zeros(n)
    # lw[k] = product of the look-ahead discounts of ALL missing items in message k
    lq=np.log(np.maximum(q*lam,1e-9))
    for k in range(m):
        s=0.
        for a in range(ptr[k],ptr[k+1]):
            if not known[idx[a]]: miss[k]+=1; s+=lq[idx[a]]
        lw[k]=s
        if miss[k]==0:
            continue
    famcount=np.zeros(len(fptr)-1)
    for k in range(m):
        if miss[k]==0: famcount[fam[k]]+=1
    for k in range(m): r[k]=w[k]*gamma**famcount[fam[k]]
    for k in range(m):
        if miss[k]>0:
            for a in range(ptr[k],ptr[k+1]):
                i=idx[a]
                if not known[i]: sc[i]+=r[k]*np.exp(lw[k]-lq[i])
    out=[]; spent=0.
    while spent<budget and len(out)<maxlen:
        best=-1; bv=0.
        for i in range(n):
            if not known[i] and sc[i]>0:
                v=sc[i]/cost[i] if percost else sc[i]
                if v>bv: bv=v; best=i
        if best<0: break
        known[best]=True; out.append(best); spent+=cost[best]
        for b in range(iptr[best],iptr[best+1]):
            k=irow[b]; old=lw[k]; new=old-lq[best]
            for a in range(ptr[k],ptr[k+1]):
                i=idx[a]
                if not known[i]: sc[i]+=r[k]*(np.exp(new-lq[i])-np.exp(old-lq[i]))
            lw[k]=new; miss[k]-=1
            if miss[k]==0 and gamma<1:
                f=fam[k]
                for c in range(fptr[f],fptr[f+1]):
                    k2=frow[c]; d=r[k2]*(gamma-1); r[k2]+=d
                    if miss[k2]>0:
                        for a in range(ptr[k2],ptr[k2+1]):
                            i=idx[a]
                            if not known[i]: sc[i]+=d*np.exp(lw[k2]-lq[i])
    return np.array(out,dtype=np.int64)

@njit(cache=True)
def _gain(g,ids,z):
    n=len(ids); t=0.
    for s in range(1,1<<n):
        h=np.int64(0)
        for j in range(n):
            if s>>j&1: h^=z[ids[j]]
        t+=g.get(h,0.)
    return t

@njit(cache=True)
def _bundle(ptr,idx,iptr,irow,fam,fptr,frow,cost,w,known,gamma,budget,z,K,refresh,lookw,maxlen):
    n=len(cost); m=len(ptr)-1; known=known.copy(); miss=np.zeros(m,np.int64); h=np.zeros(m,np.int64); mc=np.zeros(m); r=w.copy()
    fc=np.zeros(len(fptr)-1)
    for k in range(m):
        for a in range(ptr[k],ptr[k+1]):
            i=idx[a]
            if not known[i]: miss[k]+=1; h[k]^=z[i]; mc[k]+=cost[i]
        if miss[k]==0: fc[fam[k]]+=1
    g=Dict.empty(types.int64,types.float64)
    for k in range(m):
        r[k]=w[k]*gamma**fc[fam[k]]
        if miss[k]>0: g[h[k]]=g.get(h[k],0.)+r[k]
    dens=np.zeros(m); dirty=np.ones(m,np.bool_); out=[]; spent=0.; step=0; buf=np.zeros(32,np.int64)
    # extra credit for items that also appear in many still-distant messages
    while spent<budget and len(out)<maxlen:
        full=step%refresh==0
        if full: th=-1.
        else:
            t=np.sort(dens); th=t[max(0,m-400)]
        best=-1; bv=0.
        for k in range(m):
            if miss[k]==0 or miss[k]>K: continue
            if full or dirty[k] or dens[k]>=th:
                c=0
                for a in range(ptr[k],ptr[k+1]):
                    if not known[idx[a]]: buf[c]=idx[a]; c+=1
                v=_gain(g,buf[:c],z)
                if lookw is not None:
                    for j in range(c): v+=lookw[buf[j]]
                dens[k]=v/mc[k]; dirty[k]=False
            if dens[k]>bv: bv=dens[k]; best=k
        step+=1
        if best<0: break
        new=[idx[a] for a in range(ptr[best],ptr[best+1]) if not known[idx[a]]]
        # inside a bundle, teach the item that reaches furthest first
        nk=np.array([-(iptr[i+1]-iptr[i])/cost[i] for i in new])
        for u in np.argsort(nk):
            i=new[u]
            known[i]=True; out.append(i); spent+=cost[i]
            for b in range(iptr[i],iptr[i+1]):
                k=irow[b]; g[h[k]]-=r[k]; h[k]^=z[i]; miss[k]-=1; mc[k]-=cost[i]; dirty[k]=True; dens[k]=0
                if miss[k]>0: g[h[k]]=g.get(h[k],0.)+r[k]
                elif gamma<1:
                    f=fam[k]
                    for c in range(fptr[f],fptr[f+1]):
                        k2=frow[c]
                        if miss[k2]>0: g[h[k2]]+=r[k2]*(gamma-1)
                        r[k2]*=gamma
    return np.array(out,dtype=np.int64)

def meaning_graph(E,k=20,lo=.5,hi=.95,cells=600,probe=12):
    """Which messages can stand in for which? Edges run from 0 (unrelated) to 1 (same meaning)."""
    import faiss
    q=faiss.IndexFlatIP(E.shape[1]); ix=faiss.IndexIVFFlat(q,E.shape[1],cells,faiss.METRIC_INNER_PRODUCT); ix.train(E[::4].copy()); ix.add(E); ix.nprobe=probe
    S,J=ix.search(E,k); a=np.repeat(np.arange(len(E)),k); j=J.ravel(); v=np.clip((S.ravel()-lo)/(hi-lo),0,1); ok=(j>=0)&(v>0)&(a!=j); a,j,v=a[ok],j[ok],v[ok]
    n=np.arange(len(E)); a,j,v=np.r_[a,j,n],np.r_[j,a,n],np.r_[v,v,np.ones(len(E))]   # symmetric, and every message conveys itself
    key,first=np.unique(a.astype(np.int64)*len(E)+j,return_index=True); a,j,v=key//len(E),key%len(E),v[first]
    return np.r_[0,np.cumsum(np.bincount(a,minlength=len(E)))].astype(np.int64),j.astype(np.int32),v.astype(np.float32)

@njit(cache=True)
def _reach(ptr,idx,iptr,irow,cost,w,known,lam,budget,gp,gj,gv,maxlen):
    """Look-ahead ordering where a message is worth the MEANING it newly conveys, given everything already sayable."""
    n=len(cost); m=len(ptr)-1; known=known.copy(); miss=np.zeros(m,np.int64); cov=np.zeros(m); r=np.zeros(m); sc=np.zeros(n); pw=lam**np.arange(64)
    for k in range(m):
        for a in range(ptr[k],ptr[k+1]): miss[k]+=not known[idx[a]]
    for k in range(m):
        if miss[k]==0:
            for e in range(gp[k],gp[k+1]): cov[gj[e]]=max(cov[gj[e]],gv[e])
    for k in range(m):
        for e in range(gp[k],gp[k+1]): r[k]+=w[gj[e]]*max(0.,gv[e]-cov[gj[e]])
        if miss[k]>0:
            for a in range(ptr[k],ptr[k+1]):
                if not known[idx[a]]: sc[idx[a]]+=r[k]*pw[miss[k]-1]
    out=[]; spent=0.
    while spent<budget and len(out)<maxlen:
        best=-1; bv=1e-12
        for i in range(n):
            if not known[i] and sc[i]/cost[i]>bv: bv=sc[i]/cost[i]; best=i
        if best<0: break
        known[best]=True; out.append(best); spent+=cost[best]
        for b in range(iptr[best],iptr[best+1]):
            k=irow[b]; d=r[k]*(pw[max(miss[k]-2,0)]-pw[miss[k]-1]); miss[k]-=1
            for a in range(ptr[k],ptr[k+1]):
                if not known[idx[a]]: sc[idx[a]]+=d
        for b in range(iptr[best],iptr[best+1]):
            u=irow[b]
            if miss[u]!=0: continue
            for e in range(gp[u],gp[u+1]):
                j=gj[e]; s=gv[e]
                if s<=cov[j]: continue
                for f in range(gp[j],gp[j+1]):
                    d=w[j]*(max(0.,gv[f]-s)-max(0.,gv[f]-cov[j]))
                    if d==0: continue
                    k=gj[f]; r[k]+=d
                    if miss[k]>0:
                        dd=d*pw[miss[k]-1]
                        for a in range(ptr[k],ptr[k+1]):
                            if not known[idx[a]]: sc[idx[a]]+=dd
                cov[j]=s
    return np.array(out,dtype=np.int64)

def plan(sp,known,w,budget,method='soft',graph=None,lam=.3,gamma=.7,q=None,percost=True,K=4,refresh=20,look=0.,maxlen=10**6):
    known=np.asarray(known,bool); w=np.asarray(w,float); a=(sp.ptr,sp.idx,sp.iptr,sp.irow,sp.fam,sp.fptr,sp.frow,sp.cost,w,known)
    if method=='freq':
        f=np.bincount(sp.idx,np.repeat(w,np.diff(sp.ptr)),sp.n); f=f/sp.cost if percost else f; f[known]=0
        o=np.argsort(-f,kind='stable'); o=o[f[o]>0]; return o[:np.searchsorted(np.cumsum(sp.cost[o]),budget)+1]
    if method=='soft': return _soft(*a,lam,gamma,budget,np.ones(sp.n) if q is None else q,percost,maxlen)
    if method=='reach': return _reach(sp.ptr,sp.idx,sp.iptr,sp.irow,sp.cost,w,known,lam,budget,*graph,maxlen)
    if method=='bundle':
        z=np.random.default_rng(7).integers(1,2**62,sp.n); lk=None
        if look: lk=look*np.bincount(sp.idx,np.repeat(w,np.diff(sp.ptr)),sp.n)
        return _bundle(*a,gamma,budget,z,K,refresh,lk,maxlen)
    if method=='horizon':
        # Self-consistent look-ahead: discount a missing companion by how late the plan itself will teach it.
        o=plan(sp,known,w,budget,'soft',lam,gamma)
        for _ in range(3):
            pos=np.full(sp.n,np.inf); pos[o]=np.cumsum(sp.cost[o]); q2=1/(1+pos/(budget*.25)); q2=np.maximum(q2/lam*.6,1e-6); o=_soft(*a[:-2],w,known,lam,gamma,budget,np.minimum(q2,1/lam),percost,maxlen)
        return o
    raise ValueError(method)
