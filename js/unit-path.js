import { progression } from './levels.js';
import { accepts } from './filter-menu.js';
// The map projects live topic, grammar and verb results. Its positions are never
// written to a save. Existing catalog IDs stay stable as the route changes.
import { focus, skillBoard } from './drill.js';
import { mapTopics, topicEntry } from './topics.js';
import { topicForms } from './verb-prep.js';
import { verbProgress } from './verb-progress.js';
import { grammarAfter, grammarPath } from './grammar-order.js';
import { topicScore } from './curriculum.js';
import { batches } from './learning-batches.js';
import { ruleStats } from './rule-engine.js';

export const chapters = ['Premiers pas','Au quotidien','En ville','En mouvement','Récits','Projets'];
// Base chapter, rank within it, preferred preparation. These are suggestions,
// never prerequisites for opening a unit or evidence of completing one.
const sequence = [
  ['theme-11','theme-0','theme-27','theme-26','-ar|pres','-er|pres','-ir|pres','ser|pres','estar|pres','theme-25'],
  ['tener|pres','theme-28','theme-13','theme-4','feel','theme-30','collection-emotions'],
  ['ir|pres','-ar|irA','-er|irA','-ir|irA','theme-15','coffee','theme-12','theme-17','theme-43','theme-51','theme-14','theme-16'],
  ['theme-19','theme-18','collection-mouvement','run','theme-20','theme-21','theme-29','collection-plein-air'],
  ['-ar|pret','-er|pret','-ir|pret','ser|pret','ir|pret','-ar|impf','-er|impf','-ir|impf','ser|impf','ir|impf','ver|impf','theme-5','theme-2','theme-3','theme-9'],
  ['-ar|fut','-er|fut','-ir|fut','-ar|cond','-er|cond','-ir|cond','theme-1','theme-6','theme-8','theme-10','theme-7']
];
const sources=new Map(batches.filter(b=>b.kind==='new').map(b=>[b.unit,b]));
const placement = new Map(sequence.flatMap((ids,city)=>ids.map((id,i)=>[id,city*100+i*4])));
// Keep the original scores, including those assigned to new topics. Use
// the gaps between stops so lesson placement never shifts another unit.
for(const [anchor,...ids] of grammarAfter){
  if(!placement.has(anchor))throw Error('Missing map anchor '+anchor);
  const spacing=Math.min(1,4/(ids.length+1));
  ids.forEach((id,i)=>placement.set('rule-'+id,placement.get(anchor)+(i+1)*spacing));
}
const after = {
  'theme-26':['theme-27'], 'theme-18':['theme-19'], run:['theme-19','theme-26'],
  'theme-29':['theme-20','run'], 'theme-17':['coffee'], 'theme-14':['coffee','theme-51'],
  'theme-1':['-ar|cond'], 'theme-13':['ser|pres'], 'theme-30':['ser|pres','estar|pres'],
  'theme-32':['theme-19'], 'theme-33':['theme-29'], 'theme-51':['theme-43'],
  'theme-55':['-ar|pret','-ar|impf'], 'theme-56':['-ar|fut'],
  'theme-60':['theme-15'], 'theme-61':['theme-15'],
  'collection-emotions':['feel'], 'collection-plein-air':['theme-20'],
};
const cityForTense = {pres:0,irA:2,pret:4,impf:4,fut:5,cond:5};

// Topics use their actual level. For a verb skill the milestones are
// drill readiness, unaided production for all persons, and full retention.
export function skillMedal(cell){
  if(cell.score===100)return 3;
  if(!cell.ready)return 0;
  return cell.recalled===cell.total?2:1;
}

export function orderUnits(rows){
  const byId=new Map(rows.map(r=>[r.id,r]));
  if(byId.size!==rows.length)throw new Error('Duplicate map unit');
  const scores=new Map(), visiting=new Set();
  const preparations=new Map(rows.map(row=>[row.id,[...new Set([
    ...(Object.hasOwn(after,row.id)?after[row.id]:[]),...(row.after || [])
  ])]]));
  function score(row){
    if(scores.has(row.id))return scores.get(row.id);
    if(visiting.has(row.id))throw new Error('Circular map dependency '+row.id);
    visiting.add(row.id);
    const base=row.base ?? placement.get(row.id) ?? (row.kind==='skill'
      ? (cityForTense[row.tense]??5)*100+60 : row.id==='mine:'?160:topicScore(row));
    const deps=preparations.get(row.id);
    const value=Math.max(base,...deps.filter(id=>byId.has(id)).map(id=>score(byId.get(id))+1));
    visiting.delete(row.id);
    scores.set(row.id,value);
    return value;
  }
  return rows.map(row=>({...row,after:preparations.get(row.id),order:score(row),city:Math.min(chapters.length-1,Math.floor(score(row)/100))}))
    .sort((a,b)=>a.order-b.order || a.id.localeCompare(b.id,'es'));
}

// Display real attempts even before the first medal. Reading a catalogue
// alone never starts a unit. Use the saved syllabus, including old sizes.
export function pathProgress(st,id){
  const p=st.topicProgress?.[id];
  const level=Math.min((p?.earned || 0)+1,3);
  const keys=p?.tiers?.slice(0,level).flat() || [];
  const acquired=k=>p.records?.[k]==='active' || st.evidence?.[k]?.mastered;
  const done=keys.filter(acquired).length;
  const seen=keys.filter(k=>p.records?.[k] || st.evidence?.[k]?.known).length;
  const begun=seen ||
    !!(st.settings?.activePasses?.[id]?.cursor || p?.sequence);
  return begun && keys.length && p.earned!==3 ?
    {done,seen,total:keys.length,level} : null;
}

export function unitPath(st){
  const hasHistory=Object.keys(st.evidence || {}).length || Object.keys(st.wordReview || {}).length;
  const rows=mapTopics(st).map(({id,title,count})=>{
    const p=st.topicProgress?.[id];
    let medal=p?.earned || 0, progress=null;
    if(medal<3 && (p || hasHistory)){
      // A map visit is read-only, even for old syllabuses with new additions.
      const projection=p ? {...st,topicProgress:{[id]:{...p,tiers:p.tiers.map(t=>t.slice())}}} : st;
      const book=progression(topicEntry(id,st).topic,projection);
      const data=book.tally(medal+1);
      if(data.seen || p?.sequence || st.settings?.activePasses?.[id]?.cursor)progress=data;
      if(!medal && data.done && book.info().stages[0].ready){
        medal=1;
        const next=book.tally(2);
        progress=next.seen?next:null;
      }
    }
    return {id,title,count,kind:'topic',progress,medal};
  });
  // Score shared content only. A personal addition cannot move a unit.
  const read=verbProgress(st);
  const board=skillBoard(st,read);
  for(const row of rows){
    if(row.id==='mine:')continue;
    const source=sources.get(row.id);
    if(placement.has(row.id)){
      if(source?.after)row.after=source.after;
      continue;
    }
    const topic=topicEntry(row.id,st).topic;
    const path=source?.path || source?.paths?.[0] || topic.path || [];
    row.base=topicScore({path,items:topic.items,context:source?.context,cefr:source?.cefr || topic.cefr});
    const forms=topicForms(topic.rows || [],topic.items,topic.tableTense,true);
    row.after=[...new Set([...(source?.after || topic.after || []),...forms.map(f=>read(f.inf,f.tense,f.person)?.id).filter(id=>board.has(id))])];
  }
  for(const cell of board.values()){
    const {id,inf,tense,irregular,ending}=cell;
    const family='-'+ending;
    const deps=irregular?[family+'|'+tense]:tense==='pres'?['theme-11']:[family+'|pres'];
    if(tense==='irA')deps.push('ir|pres');
    if(tense==='cond')deps.push(family+'|fut');
    rows.push({id,inf,tense,irregular,ending,kind:'skill',after:deps,
      progress:cell.score && cell.score<100 ? {done:cell.score,total:100} : null,
      extra:irregular && !placement.has(id), medal:skillMedal(cell),
      title:(irregular?inf:family.toUpperCase())+' · '+focus[tense][0]});
  }
  for(const lesson of grammarPath){
    const stats=ruleStats(st,lesson);
    // The first dot in the book indicates exposure. A miss or a guided
    // answer starts the stop but cannot earn a medal.
    const medal=stats.active?stats.level:0;
    let progress=null;
    if(stats.practiced && medal<3){
      progress={done:stats.active,total:lesson.items.length,weak:stats.weak};
    }else if(!stats.practiced){
      // A learner can start directly in En situation. This is evidence of
      // activity, but never substitute a reply for a graded rule example.
      const replies=st.ruleProgress?.[lesson.id];
      const reply=replies?.[lesson.id+'-rappel'] || replies?.[lesson.id+'-dialogo'];
      if(reply?.tries)progress={exchange:true,weak:reply.weak,solo:!!reply.solo};
    }
    rows.push({id:'rule-'+lesson.id,kind:'grammar',lesson:lesson.id,
      title:lesson.title,art:lesson.art,medal,progress});
  }
  return orderUnits(rows);
}

export function routeView(rows,filter='all',omit=[]){
  const include=Array.isArray(filter)?filter:filter==='all'?[]:[filter];
  const shown=rows.filter(r=>accepts(key=>key==='new'?r.medal===0:key==='unfinished'?r.medal<3:
    key==='started'?!!r.progress:key==='gold'?r.medal===3:r.kind===key,include,omit));
  const groups=chapters.map((title,i)=>{
    const units=shown.filter(r=>r.city===i);
    return {title,units,main:units.filter(r=>!r.extra),extra:units.filter(r=>r.extra)};
  });
  const next=shown.filter(r=>r.medal<3).sort((a,b)=>Number(!!a.extra)-Number(!!b.extra) || a.medal-b.medal)[0];
  return {groups,next,shown};
}

// Finishing a filtered stop can remove it from the list. Prefer a nearby
// visible neighbour over jumping back to the start of the whole route.
export function returnStop(rows,shown,id){
  const index=rows.findIndex(r=>r.id===id);
  if(index<0)return;
  const visible=new Set(shown.map(r=>r.id));
  for(let distance=0;distance<rows.length;distance++){
    for(const row of [rows[index+distance],rows[index-distance]]){
      if(row && visible.has(row.id) && !!row.extra===!!rows[index].extra)return row;
    }
  }
}

// Prefer the next unearned foundation ahead. Offer a missed stop behind
// separately, so adding a lesson never forces a return to the beginning.
export function pathOptions(rows,id){
  const route=rows.filter(r=>!r.extra && !r.id.startsWith('mine:'));
  const index=route.findIndex(r=>r.id===id);
  if(index<0)return {};
  const ahead=route.slice(index+1), behind=route.slice(0,index);
  const gap=behind.find(r=>!r.medal);
  const next=ahead.find(r=>!r.medal) || gap ||
    [...ahead,...behind].filter(r=>r.medal<3).sort((a,b)=>a.medal-b.medal)[0];
  return {next,gap:next===gap?undefined:gap};
}
