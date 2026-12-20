// One scheduler per open topic. Only record() writes to learner state.
// Recognition / recall and conjugation grades still belong to review and store.
import { packs } from './free-data.js';
import { talkWords } from './exchange.js';
import { examples, variations } from './free-engine.js';
import { evidenceFor, sprintReady } from './review.js';
import { choicePool } from './target-kind.js';
import { keyFor } from './stars.js';

const types = ['words','recall','gap','full','talk'];
const outcomes = ['right','miss','help','self'];
const banks = new Map();
function bank(id) {
  if (!banks.has(id)) {
    const topic = packs.find(p=>p.id===id);
    if (!topic) throw new RangeError('Sujet inconnu');
    const rows = [...examples(id), ...variations(id)];
    const pairs = new Map();
    for (const {inf,tense} of rows) {
      if (inf) pairs.set(inf+'|'+tense,{inf,tense});
    }
    banks.set(id,{items:topic.items, rows, pairs:[...pairs.values()]});
  }
  return banks.get(id);
}
export const flowChoices = id => bank(id).pairs;

export function activeFilters(id, settings={}) {
  const pairs = flowChoices(id);
  const inf = pairs.some(p=>p.inf===settings.flowInf) ? settings.flowInf : '';
  const tense = pairs.some(p=>(!inf || p.inf===inf) && p.tense===settings.flowTense) ? settings.flowTense : '';
  return {inf,tense};
}

// Count each exercise separately per meaning. A complete dialogue counts once
// for its topic. It does not prove recall of a particular word or form.
export function validSkills(x) {
  return !!x && typeof x==='object' && !Array.isArray(x) &&
    Object.entries(x).every(([key,row])=>
      /^(words|recall|gap|full|talk|form)\|.+/u.test(key) &&
      row && typeof row==='object' && !Array.isArray(row) &&
      Object.keys(row).length===outcomes.length &&
      outcomes.every(k=>Number.isSafeInteger(row[k]) && row[k]>=0));
}

function shuffle(items, random) {
  const copy = [...items];
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
function prefer(pool, predicate) {
  const first = pool.filter(predicate);
  return first.length ? first : pool;
}
const formKey = row => [row.inf,row.tense,row.person].join('|');
const wordKey = (type,card) => type+'|'+keyFor(card);
const struggle = x => x && x.help+x.miss>x.right;

export function createFlow(id, st, {random=Math.random,tense='',inf=''}={}) {
  const {items,rows} = bank(id);
  const peers = choicePool(items);
  const recent = [], frames = [], prompts = new Map();
  const issued = new WeakMap();
  const uses = new Map();
  let pool, byWord, fallback, chain, retries, previous, filters;
  let turn=0, chains=0, grammarHelp=0, lastRetry=0;

  function configure({inf='',tense=''}={}) {
    const f=activeFilters(id,{flowInf:inf,flowTense:tense});
    fallback = inf!==f.inf || tense!==f.tense ? 'Filtre indisponible pour ce sujet.' : '';
    if (f.inf===filters?.inf && f.tense===filters?.tense) return;
    filters=f;
    byWord=new Map();
    for (const row of rows) {
      if ((f.inf && row.inf!==f.inf) || (f.tense && row.tense!==f.tense)) continue;
      if (!byWord.has(row.headword)) byWord.set(row.headword,[]);
      byWord.get(row.headword).push(row);
    }
    pool=items.filter(c=>byWord.has(c.es));
    chain=[];
    retries=[];
  }
  configure({tense,inf});

  // Pick a sense, then a sentence. Adding hundreds of compatible slot
  // combinations to one frame must not crowd out other words or intentions.
  const recalled = card => st.wordReview ? sprintReady(st,card) : evidenceFor(st,card).recalled;
  function choose(cards,type) {
    const avoid=recent.slice(-Math.max(1,cards.length-1));
    let available=prefer(cards,c=>!avoid.includes(c));
    if (turn%4===1) available=prefer(available,c=>!uses.has(c));
    const ranked=available.map(card=>{
      const evidence=evidenceFor(st,card);
      const review=st.wordReview?.[keyFor(card)];
      const weak=evidence.missed || review?.missed || struggle(st.flowSkills?.[wordKey(type,card)]);
      const weight=weak ? 6 : recalled(card) ? 1 : evidence.recognized ? 3 : 2;
      return {card, weight:weight/(1+(uses.get(card)||0))};
    });
    let draw=random()*ranked.reduce((sum,x)=>sum+x.weight,0);
    return (ranked.find(x=>(draw-=x.weight)<0) || ranked.at(-1)).card;
  }

  function sentence(card) {
    const options=byWord.get(card.es);
    const history=(prompts.get(card) || []).filter(es=>options.some(row=>row.es===es));
    let candidates=prefer(options,r=>!history.includes(r.es));
    candidates=prefer(candidates,r=>!frames.includes(r.frame));
    if (random()<0.65) {
      candidates=prefer(candidates,r=>{
        if (!r.inf) return grammarHelp>=2;
        const form=st.flowSkills?.['form|'+formKey(r)];
        const grade=st.items?.[formKey(r)]?.g;
        return grammarHelp>=2 ? grade>=2 || form?.right>0 : grade<=1 || struggle(form);
      });
    }
    const row=candidates[Math.floor(random()*candidates.length)];
    frames.push(row.frame);
    history.push(row.es);
    if (frames.length>4) frames.shift();
    if (history.length>=options.length) history.shift();
    prompts.set(card,history);
    return {...row,options:shuffle(row.options,random)};
  }

  // Keep grammar represented even when a pack has many more lexical senses.
  // Exchange anchors are mostly lexical, so vary the other Mix chains more.
  function focusPool(cards, mixed=false) {
    const grammar=random()<(grammarHelp>=2 ? 0.18 : mixed ? 0.55 : 0.4);
    return prefer(cards,c=>byWord.get(c.es).some(row=>!!row.inf===grammar));
  }

  const supported=new Set(talkWords(id));
  const speaking=items.filter(card=>supported.has(card.es));
  function mix() {
    if (chain.length) return chain.shift();
    const talk = ++chains%2===0;
    const available=chains===1 ? prefer(pool,c=>byWord.get(c.es).length>1) : pool;
    const cards=talk ? prefer(available,c=>supported.has(c.es)) : focusPool(available,true);
    const card=choose(cards,'recall');
    const evidence=evidenceFor(st,card);
    const known=recalled(card);
    if (!known && !evidence.known && !evidence.recognized) chain.push({type:'words',card});
    if (!known || struggle(st.flowSkills?.[wordKey('recall',card)])) chain.push({type:'recall',card});
    // With a single reviewed model avoid giving away the same full sentence
    // immediately after its gap. Revisit it on another pass instead.
    if (byWord.get(card.es).length>1) {
      chain.push({type:'gap',card},{type:'full',card});
    } else {
      chain.push({type:known || st.flowSkills?.[wordKey('gap',card)]?.right ? 'full':'gap',card});
    }
    if (talk) chain.push({type:'talk',card:supported.has(card.es) ? card : choose(speaking,'talk')});
    return chain.shift();
  }

  function plan(mode) {
    const due=retries.findIndex(r=>r.due<=turn && r.mode===mode);
    // Reserve at least every other turn for forward progress, even during
    // a long run of misses. A queued repair can never spawn duplicate repairs.
    if (due>=0 && turn>lastRetry+1) {
      lastRetry=turn;
      return retries.splice(due,1)[0];
    }
    if (mode==='mix') return mix();
    if (mode==='talk') return {type:mode,card:choose(speaking,mode)};
    if (mode==='words' || mode==='recall') return {type:mode,card:choose(items,mode)};
    return {type:mode,card:choose(focusPool(pool),mode)};
  }

  function next(mode='mix', explicit) {
    if (mode!=='mix' && !types.includes(mode)) throw new RangeError('Mode inconnu');
    if (mode!==previous) chain=[];
    previous=mode;
    turn++;
    const target = mode==='recall' && explicit && items.find(c=>keyFor(c)===keyFor(explicit));
    const {type,card}=target ? {type:'recall',card:target} : plan(mode);
    if (recent.includes(card)) recent.splice(recent.indexOf(card),1);
    recent.push(card);
    if (recent.length>6) recent.shift();
    uses.set(card,(uses.get(card)||0)+1);
    const task=type==='talk' ? {type,focus:card.es} : {type,card};
    if (type==='words') {
      const others=shuffle(peers(card).filter(c=>c!==card && c.fr!==card.fr),random);
      task.options=shuffle([card,...others.slice(0,3)],random).map(c=>c.es);
    }
    if (type==='gap'||type==='full') {
      task.row=sentence(card);
      if (fallback) task.fallback=fallback;
    }
    issued.set(task,{mode,filters});
    return task;
  }

  function record(task,outcome) {
    const issuance=issued.get(task);
    if (!outcomes.includes(outcome) || !issued.delete(task)) return false;
    const {type,card,row}=task;
    const skills=st.flowSkills??={};
    function increment(key) {
      const counts=skills[key]??={right:0,miss:0,help:0,self:0};
      counts[outcome]++;
    }
    increment(type==='talk' ? 'talk|'+id : wordKey(type,card));
    if (row?.inf && !task.skipForm) {
      increment('form|'+formKey(row));
      if (outcome==='help') grammarHelp=Math.min(3,grammarHelp+1);
      if (outcome==='right') grammarHelp=Math.max(0,grammarHelp-1);
    }
    if (card && issuance.filters===filters && (outcome==='miss'||outcome==='help')) {
      const mode=issuance.mode==='mix' ? 'mix' : type;
      // The first Mots prompt shows the meaning. A correct guided response
      // already has its own unaided retry in the next step of this chain.
      if (mode==='mix' && type==='words' && outcome==='help' &&
          chain.some(t=>t.type==='recall' && t.card===card)) return true;
      // Do not escalate from a missed word directly to a harder task.
      if (mode==='mix') chain=chain.filter(t=>t.type==='talk' || t.card!==card);
      retries=retries.filter(r=>r.card!==card || r.mode!==mode);
      retries.push({type,card,mode,due:turn+3});
    }
    return true;
  }

  return {next,record,configure};
}
