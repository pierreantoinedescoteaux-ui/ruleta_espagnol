// Curriculum engine, offline runtime. No dependencies, no network, no knowledge of Spanish, topics or exercises.
// It sees messages as sets of opaque item numbers. Replace it by anything with the same plan() and next().

// Every message shares its value among its missing items, discounted by `look` for each OTHER missing item.
// look=1 is plain frequency. look near 0 only sees what one more item completes.
// Each time one member of a family becomes sayable, its siblings lose value (`fresh`), so variants do not pile up.
export function plan(pack, {known=new Set(), interest=null, share=.6, look=.4, fresh=.5, effort=Infinity, count=Infinity, avoid=new Set()}={}) {
  const {cost, msgs, fam, tag, topics}=pack, n=cost.length, m=msgs.length;
  const has=new Uint8Array(n); for(const i of known)if(i>=0&&i<n)has[i]=1;
  const wanted=(Array.isArray(interest)?interest:interest?[interest]:[]).map(t=>topics.indexOf(t)).filter(t=>t>=0);
  // tag 0 is everyday language; 2t+1 are mined and 2t+2 imagined messages for topic t
  const size=new Map(); for(const t of tag)size.set(t,(size.get(t)||0)+1);
  const w=new Float64Array(m), s=wanted.length?share:0;
  const parts=wanted.flatMap(t=>[2*t+1,2*t+2]).filter(t=>size.get(t));
  for(let k=0;k<m;k++)w[k]=tag[k]===0?(1-s)/size.get(0):parts.includes(tag[k])?s/parts.length/size.get(tag[k]):0;
  const miss=new Int32Array(m), rows=Array.from({length:n},()=>[]), family=new Map(), score=new Float64Array(n);
  for(let k=0;k<m;k++){
    if(!w[k])continue;
    for(const i of msgs[k]){rows[i].push(k);if(!has[i])miss[k]++;}
    if(!family.has(fam[k]))family.set(fam[k],[]); family.get(fam[k]).push(k);
  }
  for(const ks of family.values()){const f=fresh**ks.filter(k=>!miss[k]).length;for(const k of ks)w[k]*=f;}
  const add=(k,d)=>{for(const i of msgs[k])if(!has[i])score[i]+=d;};
  for(let k=0;k<m;k++)if(w[k]&&miss[k])add(k,w[k]*look**(miss[k]-1));
  const out=[]; let spent=0;
  while(spent<effort&&out.length<count){
    let best=-1,top=1e-15;
    for(let i=0;i<n;i++)if(!has[i]&&!avoid.has(i)&&score[i]/cost[i]>top){top=score[i]/cost[i];best=i;}
    if(best<0)break;
    has[best]=1; spent+=cost[best]; out.push({item:best,value:top,effort:spent});
    for(const k of rows[best]){
      const old=w[k]*look**(miss[k]-1); miss[k]--;
      if(miss[k])add(k,w[k]*look**(miss[k]-1)-old);
      else for(const q of family.get(fam[k])){const d=w[q]*(fresh-1);w[q]+=d;if(miss[q])add(q,d*look**(miss[q]-1));}
    }
  }
  return out;
}

// Turn the ranked plan into lessons. Each lesson is a real sentence that becomes sayable by learning at most `most` new
// items, all of them near the top of the plan. Isolated items never make a lesson unless no sentence is close enough.
export function next(pack, options={}, {lessons=5, most=3, window=30}={}) {
  const {examples, msgs, names, cost}=pack, known=new Set(options.known||[]), out=[];
  let open=examples.filter(e=>e.items.some(i=>!known.has(i)));
  while(out.length<lessons){
    const rank=new Map(plan(pack,{...options,known,count:window}).map((p,r)=>[p.item,r])); if(!rank.size)break;
    let best=null, top=0;
    for(const e of open){
      const need=e.items.filter(i=>!known.has(i)); if(!need.length||need.length>most||need.some(i=>!rank.has(i)))continue;
      // Average worth of what it teaches, with a small preference for sentences that reuse more of what is known.
      const v=need.reduce((s,i)=>s+1/(rank.get(i)+4),0)/need.length*(1+.05*Math.min(6,e.items.length-need.length));
      if(v>top){top=v;best=need;}
    }
    const batch=(best||[...rank.keys()].slice(0,most)).sort((a,b)=>rank.get(a)-rank.get(b)), fresh=new Set(batch); batch.forEach(i=>known.add(i));
    const say=open.filter(e=>e.items.every(i=>known.has(i))), n=e=>e.items.filter(i=>fresh.has(i)).length; open=open.filter(e=>!say.includes(e));
    say.sort((a,b)=>n(b)-n(a)||b.items.length-a.items.length);
    out.push({learn:batch.map(i=>names[i]), items:batch, effort:+batch.reduce((s,i)=>s+cost[i],0).toFixed(1), nowSayable:say.length,
      examples:say.slice(0,4).map(e=>({es:e.es,fr:e.fr,tatoebaFr:e.id})), combineWith:partners(msgs,batch,known).map(i=>names[i])});
  }
  return out;
}

// Known items that real messages combine with the new ones: raw material for generated practice.
export function partners(msgs, batch, known, limit=8) {
  const fresh=new Set(batch), c=new Map();
  for(const m of msgs)if(m.some(i=>fresh.has(i)))for(const i of m)if(known.has(i)&&!fresh.has(i))c.set(i,(c.get(i)||0)+1);
  return [...c].sort((a,b)=>b[1]-a[1]).slice(0,limit).map(x=>x[0]);
}

// What must come with an item: companions present in at least `share` of the messages that contain it.
export function prerequisites(pack, item, share=.9) {
  const c=new Map(); let n=0;
  for(const m of pack.msgs)if(m.includes(item)){n++;for(const i of m)if(i!==item)c.set(i,(c.get(i)||0)+1);}
  return n<3?[]:[...c].filter(([,v])=>v/n>=share).map(([i])=>i);
}

// Rank whole vocabulary entries, each a bundle of items, for this learner.
export function rankEntries(pack, options={}) {
  const at=new Map(plan(pack,options).map((p,i)=>[p.item,p.effort])), known=new Set(options.known||[]);
  return pack.entries.map(e=>{const need=e.items.filter(i=>!known.has(i)), t=need.map(i=>at.get(i));
    return {...e,missing:need.map(i=>pack.names[i]),teachAt:need.length?(t.some(x=>x===undefined)?null:Math.max(...t)):0};});
}
