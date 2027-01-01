import { meaningLabel } from './word-building.js';
import { fold } from './choices.js';
import { flagIcon } from './known.js';
import { keyFor } from './stars.js';
import { personalPair, similarGroup } from './similar.js';
import { goalWord } from './goal-words.js';
import { memorySnapshot, memoryPack, reviewableWords } from './memory.js';
import { multiSelect, accepts, valid } from './filter-menu.js';
import { shell, openExpress, openFlagged, openFree, openSimilar } from './free.js';
import { lessonStage, recentRepair } from './word-lesson.js';
import { newTargets } from './guided-pass.js';
import { openTopicById, topicEntry } from './topics.js';
import { unitPath, chapters } from './unit-path.js';
import { progression } from './levels.js';
import { dialogueList, manualContinuation, metals } from './topic-study.js';
import { topicArt } from './topic-art.js';
import { tagFeedback } from './feedback.js';

// Use the same order and bilingual IDs as the path. One discovery round
// stays on one shelf, starting at its first tier that still has new words.
export function wordShelves(st){
  return unitPath(st).filter(u=>u.kind==='topic').map(({id,title,city})=>{
    const {topic}=topicEntry(id,st);
    const words=topic.items.filter(goalWord);
    const available=newTargets(st,words);
    const progress=progression(topic,st);
    const rank=c=>progress.rankOf?.(c) || 1;
    const pending=words.filter(c=>{
      const stage=lessonStage(st,c);
      return stage && stage!=='new';
    });
    const active=pending.filter(c=>!recentRepair(st,c));
    const cooling=pending.length>0 && !active.length && !available.length;
    const tier=[...(cooling?pending:active),...available].reduce((n,c)=>Math.min(n,rank(c)),4);
    const freshTier=available.reduce((n,c)=>Math.min(n,rank(c)),4);
    return {id,title,city,tier,words,cooling,pending:pending.filter(c=>rank(c)===tier),
      fresh:available.filter(c=>rank(c)===freshTier),start:available.filter(c=>rank(c)===tier)};
  });
}

// Reuse each subject’s actual picker. Empty and vocabulary-only topics
// never get a speculative conversation button.
export function conversationShelves(st){
  const rows=[];
  for(const unit of unitPath(st)){
    if(unit.kind!=='topic')continue;
    const {topic}=topicEntry(unit.id,st);
    const defs=dialogueList(topic,progression(topic,st));
    if(defs.length){
      const resume=defs.find(d=>d.id===st.settings.manualScenes?.[topic.id]?.id);
      rows.push({...unit,defs,count:defs.length,art:topicArt(topic.artId || unit.id),
        continuation:resume && manualContinuation(st,resume)});
    }
  }
  const recent=st.settings.recentTopics;
  const rank=r=>Array.isArray(recent) && recent.includes(r.id)?recent.indexOf(r.id):Infinity;
  return rows.sort((a,b)=>rank(a)-rank(b));
}
// Search only the available dialogues, including their eligible opening
// meanings. Never create a second curriculum or persist an index in a save.
export function dialogueFinder(rows){
  const entries=rows.flatMap(row=>row.defs.map(def=>{
    const pool=def.slots?.[def.focusSlot] || [];
    const slots=pool.flatMap((x,i)=>x.source && (!def.allowed || def.allowed.includes(i))
      ? [{i,text:fold([x.source.es,meaningLabel(x.source),x.cue?.fr].filter(Boolean).join(' '))}]:[]);
    const topic=fold(row.title);
    const title=fold(def.title);
    const medal=fold(metals[def.level]);
    return {topic,title,medal,slots,all:[topic,title,medal,...slots.map(s=>s.text)].join(' '),
      row,def};
  }));
  return parts=>{
    if(parts.join('').length<3)return [];
    return entries.filter(({topic,title,all})=>parts.every(p=>all.includes(p)) &&
      (!parts.every(p=>topic.includes(p)) || title===parts.join(' ')))
      .map(entry=>{
        // A search for a specific meaning should actually exercise it. Only
        // pin an unambiguous eligible slot. Resumes keep their saved draw.
        const words=parts.filter(p=>p!==entry.medal);
        const found=entry.slots.filter(s=>words.length && words.every(p=>s.text.includes(p)));
        return found.length===1?{...entry,focus:found[0].i}:entry;
      })
      .sort((a,b)=>Number(parts.every(p=>b.title.includes(p)))-Number(parts.every(p=>a.title.includes(p))));
  };
}

export function searchDialogues(host,rows,open){
  const find=dialogueFinder(rows);
  return parts=>{
    host.replaceChildren();
    for(const {row,def,focus} of find(parts)){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.dialogue=def.id;
      const sub=document.createElement('small');
      sub.textContent=row.title+' · '+metals[def.level];
      button.append(def.title,sub);
      button.onclick=()=>open(row.id,def.id,()=>button.focus({preventScroll:true}),focus);
      host.append(button);
    }
    return host.childElementCount;
  };
}
export function conversationMenu(host,rows,open){
  host.replaceChildren();
  for(const row of rows){
    const button=document.createElement('button');
    const image=document.createElement('img');
    image.alt='';
    image.src=row.art;
    if(row.rule){
      button.dataset.rule=row.rule;
      if(row.rule!=='questions')button.dataset.searchOnly='';
      button.dataset.terms=row.terms;
      button.setAttribute('aria-description','Grammaire en phrase');
    }else button.dataset.say=row.id;
    button.append(image,document.createTextNode(row.title));
    button.onclick=()=>open(row.id,row.rule,button);
    host.append(button);
  }
}

// Introduce the foundations of a new topic before expanding advanced
// vocabulary on a shelf already visited. Explicit choices always win.
const hasWork=row=>row?.pending?.length || row?.fresh?.length;
export function firstShelf(rows){
  return rows.filter(hasWork).sort((a,b)=>Number(!!a.cooling)-Number(!!b.cooling) || a.tier-b.tier)[0];
}

// Keep one coherent theme per round. If it runs out, take the next
// foundation on the path inside the learner's selection.
export function shelfPlan(rows,settings){
  const ids=rows.map(r=>r.id);
  const legacy=rows.find(r=>r.id===settings.wordTheme && hasWork(r));
  const include=valid(settings.wordThemes ?? legacy?.id,ids);
  const exclude=valid(settings.wordOmit,ids);
  const scoped=rows.filter(r=>accepts(id=>r.id===id,include,exclude));
  const recent=scoped.find(r=>r.id===settings.wordTheme);
  const pick=hasWork(recent) && !recent.cooling ? recent : firstShelf(scoped) || recent || scoped[0];
  return {include,exclude,scoped,pick};
}
// When a selection runs out, offer the next eligible shelf in path order.
// Taking this one session never resets a learner's saved filters.
export function nextShelf(rows,pick,exclude){
  const at=rows.indexOf(pick);
  if(at<0)return;
  const options=rows.slice(at+1).concat(rows.slice(0,at));
  return options.find(row=>!exclude.includes(row.id) && !row.cooling && hasWork(row));
}
export function shelfCounts(rows,inventory){
  const keys=new Set(rows.flatMap(r=>r.words.map(c=>keyFor(c.source || c))));
  const entries=inventory.filter(r=>keys.has(keyFor(r.card)));
  return {total:entries.length,seen:entries.filter(r=>r.seen).length,
    secure:entries.filter(r=>r.score>=85).length};
}

export function openWordHome(st,save,memory){
  const {dialog,body}=shell('Mots','word-home');
  let rows=wordShelves(st);
  const {inventory,items}=memorySnapshot(st);
  const {include,exclude}=shelfPlan(rows,st.settings);
  body.innerHTML=`
    <div class="word-totals">
      <div><b></b><span>vus</span><span class="word-strong"></span></div>
      <progress aria-label="Mots vus"></progress>
    </div>
    <section class="word-theme">
      <div class="word-heading">
        <button class="word-current"><span></span><small></small></button>
        <select id="word-unit" aria-label="Thèmes"><option value="">Thèmes</option></select>
      </div>
      <button class="quiz-next word-fast" data-advance="off">Apprendre</button>
      <button class="word-fresh" hidden></button>
      <button class="word-review">Réviser</button>
    </section>
    <details class="word-more pick-tools">
      <summary>Modes et lexique</summary>
      <button class="word-library">Mes mots <span aria-hidden="true">›</span></button>
      <div class="word-routes">
        <button class="word-custom">Séance sur mesure  ›</button>
        <button class="word-guided">Parcours guidé</button>
        <button class="word-similar">Mots proches</button>
      </div>
      <button class="word-flags" hidden></button>
      <button class="word-infinitives">Sens des verbes <span aria-hidden="true">›</span></button>
      <button class="word-placement">Marquer en groupe <span aria-hidden="true">›</span></button>
      <details class="word-chapters"><summary>Progression par chapitre</summary></details>
    </details>
    <div class="word-message" role="status"></div>`;
  const get=sel=>body.querySelector(sel);
  const field=get('#word-unit');
  for(const r of rows.slice().sort((a,b)=>a.title.localeCompare(b.title,'fr')))field.add(new Option(r.title,r.id));
  function choose(ids,omit){
    st.settings.wordThemes=ids;
    st.settings.wordOmit=omit;
    st.settings.wordTheme=ids.length===1 ? ids[0] : undefined;
    save();
    draw();
  }
  const filter=multiSelect(field,include,choose,document,{tri:true,direct:true,search:true,excluded:exclude});
  const back=()=>openWordHome(st,save,memory);
  const open=run=>()=>{dialog.close();run()};
  const guided=row=>openTopicById(row.id,st,save,{guided:true,back});
  function express(row,mode,freshOnly=false){
    const {topic}=topicEntry(row.id,st);
    const talk=dialogueList(topic,progression(topic,st)).length>0;
    const learn=mode==='learn';
    const cards=freshOnly?row.fresh:learn?[...row.pending,...row.start]:row.fresh.length?row.fresh:row.pending;
    const later=learn?newTargets(st,row.words).filter(c=>!cards.includes(c)):[];
    openExpress(cards,mode,st,save,{later,discover:freshOnly?cards.length+later.length:0,id:row.id,title:row.title,back,talk,guided:()=>guided(row),
      onward(add,mode,afterMiss=false){
        const shelves=wordShelves(st);
        if(!learn)for(const r of shelves)r.pending=[];
        const {pick}=shelfPlan(shelves,st.settings);
        if(afterMiss && (!hasWork(pick) || pick.cooling))return;
        if(hasWork(pick))add('Suite · '+pick.title,()=>express(pick,mode));
        else add('Changer de thème',back);
      }});
  }
  for(const [city,title] of chapters.entries()){
    const local=rows.filter(r=>r.city===city && r.words.length);
    if(!local.length)continue;
    const {total,seen}=shelfCounts(local,inventory);
    const button=document.createElement('button');
    button.textContent=title+' · '+seen+' / '+total;
    const bar=document.createElement('progress');
    bar.max=total||1;bar.value=seen;
    button.append(bar);
    button.onclick=()=>{
      const ids=local.map(r=>r.id);
      filter.refresh(ids);
      choose(ids,[]);
      get('.word-chapters').open=get('.word-more').open=false;
      dialog.scrollTop=0;
    };
    get('.word-chapters').append(button);
  }
  function draw(){
    const {pick,scoped,exclude}=shelfPlan(rows,st.settings);
    const counts=shelfCounts(filter.active()?scoped:[{words:inventory.map(r=>r.card).filter(goalWord)}],inventory);
    get('.word-totals b').textContent=counts.seen+' / '+counts.total;
    get('.word-strong').textContent=counts.secure+(counts.secure===1?' solide':' solides');
    get('.word-totals progress').max=counts.total||1;
    get('.word-totals progress').value=counts.seen;
    tagFeedback(dialog,{topic:pick?.id || '',mode:'words'});
    const fast=get('.word-fast'),current=get('.word-current');
    get('.word-current span').textContent=pick?.title || 'Aucun thème sélectionné';
    get('.word-current small').textContent=pick ? chapters[pick.city]+'  ›' : 'Ajuste les filtres';
    const themeButton=get('.word-heading .verb-select');
    themeButton.textContent=filter.active()?'Thèmes · '+scoped.length:'Thèmes';
    themeButton.setAttribute('aria-label','Filtrer les thèmes · '+scoped.length);
    const pending=pick?.pending.length, fresh=pick?newTargets(st,pick.words).length:0;
    const next=!hasWork(pick) && nextShelf(rows,pick,exclude);
    const discover='Découvrir · '+fresh+(fresh===1?' mot':' mots');
    const freshButton=get('.word-fresh');
    freshButton.hidden=!(pending && fresh);
    freshButton.textContent=discover;
    freshButton.onclick=open(()=>express(pick,'learn',true));
    get('.word-custom').disabled=!pick?.words.length;
    current.disabled=get('.word-guided').disabled=!pick;
    fast.disabled=false;
    fast.textContent=pending?'Continuer · mixte':fresh?discover:
      next?'Suite · '+next.title:'Choisir un thème';
    fast.onclick=hasWork(pick)?open(()=>express(pick,'learn')):
      next?open(()=>express(next,'learn')):()=>themeButton.click();
    if(pick){
      current.onclick=open(()=>{
        const home=openTopicById(pick.id,st,save);
        const leave=()=>{home.close();back()};
        home.querySelector('header [aria-label="Fermer"]').onclick=leave;
        home.addEventListener('cancel',e=>{e.preventDefault();leave()});
      });
      get('.word-custom').onclick=()=>{
        if(filter.active() && scoped.length>1){
          const cards=[...new Map(scoped.flatMap(r=>r.words.map(c=>[keyFor(c.source || c),c]))).values()];
          return memory.custom(cards,'Mes thèmes',back,()=>dialog.close(),scoped.length+' thèmes');
        }
        const pool=hasWork(pick)?(pick.fresh.length?pick.fresh:pick.pending):pick.words;
        memory.custom(pool,pick.title,back,()=>dialog.close(),pick.title,
          hasWork(pick)?mode=>express(pick,mode):null);
      };
      get('.word-guided').onclick=open(()=>guided(pick));
    }
    const keys=new Set(scoped.flatMap(r=>r.words.map(c=>keyFor(c.source || c))));
    const eligible=c=>!filter.active() || keys.has(keyFor(c));
    const ready=reviewableWords(st,items.filter(eligible));
    get('.word-review').hidden=!ready.length;
    get('.word-review').disabled=!ready.length;
    get('.word-review').textContent=ready.length?'Réviser · '+ready.length:'Rien à réviser';
    get('.word-review').onclick=open(()=>{
      if(!filter.active())return memory.review(back);
      const pack=memoryPack(st,ready,'Réviser');
      openFree(pack.id,st,save,'mix',{...pack,back},{manual:true,review:true});
    });
    const message=get('.word-message');
    message.textContent='';
    const scope=inventory.filter(r=>eligible(r.card));
    // A deliberate recall of the learner's flags never changes the automatic
    // review queue. Scope by actual card keys, including shared/private senses.
    const flags=get('.word-flags');
    const difficult=scope.filter(r=>r.difficult && r.kind==='word').map(r=>r.card);
    flags.hidden=!difficult.length;
    flags.innerHTML=flagIcon;
    flags.append('Mots difficiles · '+difficult.length);
    flags.setAttribute('aria-label','De mémoire · '+difficult.length+(difficult.length===1?' mot difficile':' mots difficiles'));
    flags.onclick=open(()=>openFlagged(difficult,st,save,back));
    get('.word-library').firstChild.textContent=filter.active()?'Mots de la sélection ':'Mes mots ';
    get('.word-library').onclick=open(()=>{
      const shelf=filter.active()?{keys,label:scoped.length===1?pick.title:scoped.length+' thèmes'}:null;
      memory.openWords({back,shelf,view:shelf?'all':'seen'});
    });
    const similar=get('.word-similar');
    similar.textContent=personalPair(st,scope) ? 'Mots proches · À revoir' : filter.active() || scope.some(r=>r.seen && r.kind==='word') ? 'Mots proches':'Mots proches · essai';
    similar.onclick=()=>{
      const skip=new Set();
      function run(){
        const current=skip.size ? memorySnapshot(st).inventory.filter(r=>eligible(r.card)) : scope;
        const group=similarGroup(st,current,skip);
        if(!group){
          const dest=dialog.open?dialog:back();
          dest.querySelector('.word-message').textContent=skip.size?'Tous les groupes disponibles ont été vus.':'Découvre encore quelques mots ou élargis les thèmes.';
          return;
        }
        for(const c of group.cards)skip.add(keyFor(c));
        dialog.close();
        openSimilar(group,st,save,back,run);
      }
      run();
    };
  }
  draw();
  dialog.addEventListener('learningchange',()=>{
    rows=wordShelves(st);
    draw();
  });
  get('.word-infinitives').onclick=open(()=>memory.reviewVerbs(back));
  const placement=get('.word-placement');
  if(!items.length)body.querySelector('.word-more').before(placement);
  placement.onclick=open(()=>memory.place(back));
  dialog.showModal();
  return dialog;
}
