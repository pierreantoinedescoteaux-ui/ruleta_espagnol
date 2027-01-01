import {tasks,familiarClue,checkLesson} from './transfer-lessons.js';
import {recordWord} from './review.js';
import {targetFor,expectedTransfer,seenForm,formationWord,familiarLanguage} from './transfer-evidence.js';
import {exampleId,useRecords,showAdverb} from './grammar-memory.js';
import {verbProgress} from './verb-progress.js';
import {itemKey} from './store.js';
import {today} from './goal-calendar.js';
import {endingKey,recordReply,verdict} from './transfer-result.js';

// A bundle is optional until both bilingual turns and the reader arrive.
// Never turn an uncheckable conversation into a self-graded success.
export function transferPath(bundle={}){
  const pool=new Map(tasks.map(t=>[t.id,t]));
  const keys=new Set(tasks.map(t=>t.key));
  const principles=new Map(bundle.principles?.map(p=>[p.id,p]) || []);
  const scenes=[];
  for(const scene of bundle.situations||[]){
    if(!scene.topic || typeof bundle.read!=='function')continue;
    let previous;
    for(const t of scene.turns){
      const key=t.tests[0];
      const missing=t.tests.filter(k=>!keys.has(k) && !t.verbs?.some(v=>v.skill===k && endingKey(v)===k));
      if(missing.length)throw new Error(t.id+' · compétences inconnues '+missing.join(', '));
      if(!key || !t.id || pool.has(t.id) || !t.ask || !t.askFr || !t.cue || !t.model)
        throw new Error('Tour incomplet ou dupliqué · '+t.id);
      const source=tasks.find(l=>l.key===key);
      const current={...t,key,topic:scene.topic,scene:scene.id,setting:scene.setting,
        first:!previous,held:!!scene.held,position:scene.turns.indexOf(t)+1,length:scene.turns.length,
        name:bundle.skills?.[key]?.name || source?.name,rule:bundle.skills?.[key]?.rule || source?.rule};
      if(previous)previous.follow=t.id;
      previous=current;
      scenes.push(current);
      pool.set(t.id,current);
    }
  }
  const starters=scenes.filter(t=>t.first && !t.held);
  const delayed=scenes.filter(t=>t.first && t.held);
  function history(saved){
    return (Array.isArray(saved?.started)?saved.started:[]).filter(id=>starters.some(t=>t.id===id));
  }
  const sessions=new WeakMap();
  // Keep verbatim answers in memory only. On reload, reconstruct only exact
  // references to reviewed text. A different paraphrase is never invented.
  const conversations=new WeakMap();
  function lines(st,scene){
    const local=conversations.get(st);
    if(local?.scene===scene && local.cursor===st.settings.transferStep)return local.rows;
    const refs=st.settings.transferStep?.lines;
    if(!Array.isArray(refs))return [];
    return refs.slice(-8).flatMap(ref=>{
      const turn=pool.get(ref?.id);
      if(!turn || !scene || turn.scene!==scene)return [];
      const text=ref.model===true?turn.model:undefined;
      return [{turn,text,met:ref.met===true}];
    });
  }
  const examples=new Map(tasks.map(t=>[t.key,t]));
  // An ending can be shared across regular families (comes / abres).
  // Use this only to shorten practice. Never copy the grade to another verb.
  const endingGroup=t=>t.verb && [t.verb.tense,t.verb.f,t.focus.slice(t.verb.inf.length-2)].join('/');
  const endings=Array.from(examples.values()).filter(t=>t.verb);
  function next(st,day=today()){
    const settings=st.settings, saved=settings.transferStep;
    const records=useRecords(st),progress=verbProgress(st);
    const evidence=new Map();
    for(const t of endings){
      const {inf,tense,f}=t.verb;
      const state=progress(inf,tense,f)?.people.find(p=>p.f===f)?.state;
      evidence.set(t.key,{weak:state==='weak',seen:!!state && state!=='new',
        solo:state==='retained'?3:state==='recalled'?1:0});
    }
    const known=endings.filter(t=>evidence.get(t.key).solo);
    const suffixes=new Set(known.map(endingGroup));
    function status(t){
      const key=t.key;
      const row=evidence.get(key) || records[key] || {};
      if(row.weak || row.solo)return row;
      if(evidence.has(key) && suffixes.has(endingGroup(examples.get(key))))return {...row,solo:1};
      if(['mente','idad','cion'].includes(key)){
        const rows=Object.values(st.ruleProgress?.[key]||{});
        if(rows.some(r=>r.weak))return {weak:true};
        if(rows.some(r=>r.solo))return {solo:1};
      }
      return row;
    }
    function related(t){
      if(evidence.has(t.key)){
        const v=examples.get(t.key).verb;
        return known.some(k=>k.verb.f===v.f || k.verb.inf.slice(-2)===v.inf.slice(-2));
      }
      return ['pronoun-before','infinitive'].includes(t.key) && records.object?.solo ||
        t.key==='agreement' && records.plural?.solo ||
        t.key==='mente' && ['cion','idad'].every(key=>Object.values(st.ruleProgress?.[key]||{}).some(r=>r.solo && !r.weak));
    }
    const recent=saved?.day===day && Array.isArray(saved.recent)?saved.recent.slice(-pool.size):[];
    const exposed=t=>{
      if(!t.item)return false;
      if(t.verb){
        const {inf,tense,f}=t.verb;
        const row=st.items?.[itemKey(inf,tense,f)];
        return row?.g===3 && row.recallDays?.includes(day);
      }
      const r=records[t.key];
      return r?.date===day && r.recent?.includes(exampleId(t.model));
    };
    const available=t=>!recent.includes(t.id) && !exposed(t) &&
      (!t.verb || settings.tenses?.[t.verb.tense]!==false) &&
      !(t.item && t.tests.includes('mente') && seenForm(st,'mente',formationWord(t.model))) &&
      !(t.item && ['idad','cion'].includes(t.key) && seenForm(st,t.key,t.focus));
    const offered=(t,repair=false)=>{
      const prior=status(t);
      const strong=prior.solo && !prior.weak;
      const introduced=prior.tries || prior.seen || recent.some(id=>pool.get(id)?.key===t.key);
      const shortcut=!repair && !prior.weak && (related(t) || familiarClue(st,t) ||
        !t.item && !t.key.startsWith('trap-') && t.transfer?.some(l=>
          expectedTransfer(st,l) || familiarLanguage(st,l.lang)));
      const principle=principles.get(t.principle);
      const offer={...t,repair,shortcut:!!shortcut,teach:!!t.item && (repair || !introduced && !strong && !shortcut),
        introduce:!t.item && !t.held && !t.limit && !introduced && !strong && !shortcut &&
          !t.key.startsWith('trap-') && t.task!=='understand',
        explanation:t.limit?principle?.limit:undefined};
      if(t.scene && !t.first)offer.lines=lines(st,t.scene);
      sessions.set(offer,{st,cursor:st.settings.transferStep});
      return offer;
    };
    // A linked conversation stays together. A short repair resumes its
    // interrupted turn sequence, even when the dialog was closed in between.
    const due=Array.isArray(saved?.due)?saved.due.filter(d=>{
      const target=pool.get(d?.id);
      if(!target || !d.day || d.day>=day)return false;
      return !target.held || Date.parse(day)-Date.parse(d.day)>=2*86400000;
    }):[];
    const pending=pool.get(saved?.resume);
    if(saved?.repair && keys.has(saved.repair)){
      const fix=tasks.find(t=>t.key===saved.repair && available(t));
      if(fix)return offered(fix,true);
    }
    if(pending && !pending.item && !pending.held)return offered(pending);
    for(const d of pool.get(recent.at(-1))?.held?[]:due){
      const revisit=pool.get(d.id);
      if(available(revisit))return offered(revisit);
    }
    // A fresh encounter starts at a scene boundary. Keep the six scenes
    // rotating even if the learner often closes the app after a few turns.
    const started=history(saved);
    const fresh=starters.filter(t=>available(t) && !started.includes(t.id));
    // After the introductory stories, do at most two extra mini-drills
    // per day. Never spend a day draining a queue of isolated blanks.
    if(!fresh.length && starters.length && recent.filter(id=>pool.get(id)?.item).length>=2)return;
    if(saved?.after){
      const scene=fresh.find(t=>scenes.some(row=>row.scene===t.scene && row.tests.includes(saved.after))) || fresh[0];
      if(scene)return offered(scene);
      const variant=tasks.find(t=>t.key===saved.after && !status(t).solo && available(t));
      if(variant)return offered(variant);
    }
    // Prepare an unfamiliar decision in the next conversation on a
    // different word. A learner with prior evidence goes straight into it.
    if(fresh.length && !saved?.after && bundle.format && !saved?.repair && (started.length || !['fr','en','both'].includes(settings.transferFrom))){
      const scene=fresh[0];
      const decisions=[...new Set(scenes.filter(t=>t.scene===scene.scene && !t.limit && t.task!=='understand')
        .flatMap(t=>t.tests))];
      for(const key of decisions){
        const sample=tasks.find(t=>t.key===key && available(t) &&
          !scenes.some(x=>x.scene===scene.scene && x.model.toLowerCase().includes(t.focus.toLowerCase())));
        if(!sample || status(sample).solo ||
          (key.startsWith('en-') && !['en','both'].includes(settings.transferFrom)))continue;
        if(related(sample) && !status(sample).weak)return offered(scene);
        return offered(sample);
      }
      return offered(scene);
    }
    const candidates=tasks.filter(t=>available(t) && pool.get(recent.at(-1))?.key!==t.key &&
      (!t.key.startsWith('en-') && t.key!=='trap-en-actual' || ['en','both'].includes(settings.transferFrom)));
    const priority=t=>status(t).weak?0:familiarClue(st,t)?1:!status(t).solo?2:3;
    // Keep endings interleaved with other decisions even on a new profile.
    const previous=pool.get(recent.at(-1));
    if(previous && !previous.verb)candidates.sort((a,b)=>Number(!!b.verb)-Number(!!a.verb));
    const target=candidates.filter(t=>status(t).weak || !status(t).solo ||
      (!scenes.length && !t.verb && status(t).solo<3))
      .sort((a,b)=>priority(a)-priority(b))[0];
    if(target)return offered(target);
    if(fresh.length)return offered(fresh[0]);
    const remaining=due.find(d=>available(pool.get(d.id)));
    if(remaining)return offered(pool.get(remaining.id));
    // Exhaustion hands control back to the curriculum, never a repeated loop.
  }
  function submit(st,t,text,help=[],day=today(),checked,revealed=false){
    const source=pool.get(t.id);
    const session=sessions.get(t);
    if(!source || !text.trim() || session?.st!==st || session.cursor!==st.settings.transferStep)return;
    // The displayed principle helps only its own decision. Supply it even
    // for callers that pre-checked the reply in the background worker.
    if(t.teach || t.introduce)help=[...new Set([...help,t.key])];
    let raw;
    try{raw=source.item?checkLesson(source,text):checked ?? bundle.read(source,text,{help})}
    catch{raw={status:'unsure',message:'unknown'}}
    const result=verdict(source,raw,help);
    // The reader sometimes reports every fact as missing for unrelated
    // input. Only request completion if part of this answer is recognisable.
    if(result.partial){
      const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
      const tokens=s=>fold(s).match(/\p{L}+/gu)||[];
      const typed=new Set(tokens(text));
      const missing=result.facts.filter(f=>!f.said && f.right).map(f=>f.right);
      const omitted=new Set(missing.flatMap(tokens));
      const listed=source.alternatives?.some(a=>a.partial && tokens(a.es).join(' ')===tokens(text).join(' '));
      const overlap=tokens(source.model).some(w=>w.length>2 && !['los','las','una','del','con','por','para','que','desde'].includes(w)
        && typed.has(w) && !omitted.has(w));
      if(!listed && (!overlap || !missing.length)){
        result.partial=false;
        result.message='unknown';
        result.facts=[];
      }
    }
    if(result.partial && !session.prompted){
      session.prompted=true;
      return {...result,written:[]};
    }
    sessions.delete(t);
    // Use the produced word only in memory during evaluation. An accepted
    // alternative need not contain the adverb or verb from the model.
    const words=text.normalize('NFC').toLowerCase().match(/\p{L}+/gu)||[];
    const actual=source.tests.includes('mente') && result.skills.mente==='ok' && formationWord(text);
    // Only authored strings can reach persistent example metadata.
    const alternate=actual && source.alternatives?.find(a=>formationWord(a.es)===actual);
    const evidence=alternate?{...source,model:alternate.es}:source;
    const written=recordReply(st,evidence,{...result,words},day);
    const card=targetFor(source);
    if(card && written.includes(source.key) && !result.help.includes(source.key)
        && result.skills[source.key]==='ok')recordWord(st,card,'context');
    if(t.teach && t.key==='mente')showAdverb(st,t.rule);
    // A displayed example is still exposure when the reader abstains.
    if(source.tests.includes('mente') && (result.message!=='met' || result.skills.mente==='other'))
      showAdverb(st,source.model);
    const prior=st.settings.transferStep;
    const old=prior?.day===day && Array.isArray(prior.recent)?prior.recent:[];
    const recent=[...new Set([...old.filter(id=>pool.has(id)),t.id])].slice(-pool.size);
    const due=(Array.isArray(prior?.due)?prior.due:[])
      .filter(d=>d?.id!==t.id && pool.has(d?.id) && typeof d.day==='string')
      .map(({day,id})=>({day,id})).slice(-pool.size);
    const started=history(prior);
    if(source.first && !source.held && !started.includes(source.id))started.push(source.id);
    const cursor={day,recent,due,started};
    if(source.scene && source.follow){
      const rows=[...(source.first?[]:lines(st,source.scene)),{turn:source,text:revealed?undefined:text,met:!revealed && result.message==='met'}].slice(-8);
      conversations.set(st,{scene:source.scene,rows,cursor});
      cursor.lines=rows.map(r=>({id:r.turn.id,model:r.text===r.turn.model,met:r.met}));
    }else if(t.repair && prior?.resume && Array.isArray(prior.lines)){
      cursor.lines=prior.lines;
      const local=conversations.get(st);
      if(local?.cursor===prior)local.cursor=cursor;
    }
    const missed=written.find(k=>result.skills[k]==='miss' && !result.help.includes(k));
    const avoided=t.tests.find(k=>result.skills[k]==='other');
    if(t.item){
      if(!t.repair && missed)cursor.repair=missed;
      if(t.repair && pool.has(prior?.resume))cursor.resume=prior.resume;
      if(!cursor.resume && !cursor.repair && (t.repair || !prior?.after || result.message!=='met'))cursor.after=t.key;
    }else{
      // Feedback supplies a model when uncertain. Keep the story intact
      // without giving the learner credit for the example.
      if(t.follow)cursor.resume=t.follow;
      if(missed)cursor.repair=missed;
      if(!source.held && !source.limit && (written.length || avoided)){
        const related=delayed.length?delayed:starters;
        const eligible=related.filter(s=>s.topic!==t.topic && s.focus!==t.focus &&
          exampleId(s.model)!==exampleId(t.model) && !recent.includes(s.id) &&
          !due.some(d=>d.id===s.id));
        const matched=eligible.filter(s=>s.tests.some(k=>written.includes(k) || k===avoided));
        // Some checks change person or verb family within the same principle.
        // Schedule those after teaching, without transferring the original grade.
        const alternative=matched[0] || eligible.find(s=>s.principle && s.principle===t.principle);
        if(alternative)due.push({day,id:alternative.id});
      }
    }
    st.settings.transferStep=cursor;
    // Dedicated cursor preserves the last unit or paused round, too.
    return {...result,written};
  }
  return {next,submit};
}
