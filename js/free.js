import { createFlow, activeFilters } from './flow.js';
import { sentenceTarget } from './free-engine.js';
import { progression } from './levels.js';
import { flowControls, topicRing } from './flow-controls.js';
import { createExchange } from './exchange.js';
import { mountExchange } from './exchange-ui.js';
import { assessTurn, applyTurn } from './flow-feedback.js';
import { targetLabel } from './target-kind.js';
import { compareAnswer, renderCorrection } from './correction.js';
import { playAnswer } from './playback.js';
import { grade, itemKey, today } from './store.js';
import { packs } from './free-data.js';
import { verbButton, verbPage } from './verb-sheet.js';
import { guidance } from './lesson.js';
import { hint, explain } from './conjugate.js';
import { VERBS, TENSES } from './verbs.js';
import { openSprint } from './sprint.js';
import { pauseVoice, choiceIndex, voiceInput } from './voice-input.js';
import { observe, needsArticle, recordWord } from './review.js';
import { introduce } from './introduce.js';
import { sfx, speak, hasVoice } from './audio.js';
import { openRecall } from './recall.js';
import { metadata } from './taxonomy.js';
import { starButton, keyFor } from './stars.js';

const labels = Object.fromEntries(packs.map(p=>[p.id,p.title]));
const add = (parent,tag,text,cls) => {
  const node=document.createElement(tag);
  if (cls) node.className=cls;
  node.textContent=text;
  parent.append(node);
  return node;
};
function button(parent,text,fn,cls='') {
  const b=add(parent,'button',text,cls);
  b.type='button';
  b.onclick=fn;
  return b;
}
function art(parent,id) {
  const img=add(parent,'img','');
  img.alt='';
  img.src='assets/topics/'+id+'.webp';
}
function shell(title,cls) {
  pauseVoice();
  window.speechSynthesis?.cancel();
  const dialog=add(document.body,'dialog','','lex-quiz '+cls);
  dialog.setAttribute('aria-label',title);
  const header=add(dialog,'header','');
  add(header,'strong',title);
  button(header,'×',()=>dialog.close()).setAttribute('aria-label','Fermer');
  const body=add(dialog,'div','','quiz-body');
  dialog.onclose=()=>{window.speechSynthesis?.cancel();dialog.remove()};
  return {dialog,body};
}

export function refreshRings(st){
  for(const pack of packs){
    const info=progression(pack,st).info();
    for(const button of document.querySelectorAll('[data-free="'+pack.id+'"]'))topicRing(button,info);
  }
}

export function freeTiles(parent,st,save) {
  parent.classList.add('free-tiles');
  add(parent,'strong','Pratique libre','free-heading');
  for(const pack of packs){
    const {id}=pack;
    const b=button(parent,'',()=>openFree(id,st,save));
    b.dataset.free=id;
    art(b,id);
    add(b,'b',labels[id]);
    topicRing(b,progression(pack,st).info());
  }
}

// The detour is local to the current turn. It cannot move a course gate or
// give credit for independently producing a form that was just revealed.
function miniLesson(row,st,save,consulted) {
  const {inf,tense,person}=row;
  const page=verbPage(inf,tense);
  const {body,dialog}=shell(inf+' · '+TENSES[tense].fr,'mini-lesson');
  const verb=VERBS.find(v=>v.inf===inf);
  const order=[(person+1)%5,(person+3)%5,person];
  let index=0,dispose;
  const panel=add(body,'section','');
  function ask(){
    window.speechSynthesis?.cancel();
    panel.replaceChildren();
    const form=page.rows[order[index]];
    const answer=form.prefix+form.mark+form.suffix;
    add(panel,'p',(index+1)+' / 3 · '+form.subject+' · '+inf,'quiz-label');
    const clue=hint(verb,tense,order[index]);
    add(panel,'p',clue.base);
    const input=add(panel,'input','');
    input.setAttribute('aria-label','Conjugue '+inf);
    input.lang='es';
    input.autocomplete='off';
    input.spellcheck=false;
    function check(value,spoken=false) {
      const ok=compareAnswer(value,answer).exact;
      if (!ok && spoken) { input.value=value; return false; }
      // Skip forms the learner just looked up, the target shown among the
      // choices, and blank reveals. Only independent retrieval informs hints.
      if(!consulted && index<2 && value.trim() && !row.options.includes(answer)){
        grade(st,itemKey(inf,tense,order[index]),ok?3:0);
        save();
      }
      dispose?.();
      panel.replaceChildren();
      const feedback=add(panel,'div',ok?'¡Eso!':'À retenir','quiz-panel');
      playAnswer(answer);
      if(value && !ok) renderCorrection(feedback,value,answer);
      else add(feedback,'strong',form.subject+' · '+answer).lang='es';
      add(feedback,'p',explain(verb,tense,order[index]).rule);
      ++index;
      button(panel,index===3?'Revenir à la phrase':'Continuer',index===3?()=>dialog.close():ask,'quiz-next').focus();
    }
    button(panel,'Vérifier',()=>check(input.value),'quiz-next');
    input.onkeydown=e=>{if(e.key==='Enter')check(input.value)};
    dispose=voiceInput(panel,text=>check(text,true));
    if(!st.settings.autoMic)input.focus();
  }
  dialog.addEventListener('close',()=>dispose?.());
  dialog.showModal();
  ask();
}

function book(pack,st,save,progress){
  const {dialog,body}=shell(labels[pack.id]+' · '+pack.items.length+' fiches','free-book');
  const groupNames=['Libre','1 · Découverte','2 · Pratique','3 · Maîtrise'];
  const groups=[1,2,3,0].map(level=>({
    title:groupNames[level], cards:pack.items.filter(c=>progress.rankOf(c)===level)
  }));
  // Read supporting cards directly from compatible slots, including new
  // packs. They have their own review keys and never inflate the level goal.
  const extra=new Map();
  const seen=new Set(pack.items.map(keyFor));
  for(const frame of pack.frames)for(const slot of Object.values(frame.slots)){
    for(const {card} of slot.support || []){
      if(seen.has(keyFor(card)))continue;
      seen.add(keyFor(card));
      const label=metadata(card).category;
      if(!extra.has(label))extra.set(label,[]);
      extra.get(label).push(card);
    }
  }
  for(const [label,cards] of extra)groups.push({title:'En plus · '+label,cards,extra:true});
  const weak=groups.flatMap(g=>g.cards.filter(progress.weak));
  if(weak.length){
    const filter=button(body,'À revoir · '+weak.length,()=>{
      const active=filter.getAttribute('aria-pressed')!=='true';
      filter.setAttribute('aria-pressed',String(active));
      for(const el of body.querySelectorAll('details,[data-book-group]'))el.hidden=active && !el.hasAttribute('data-weak');
    },'book-filter');
    filter.setAttribute('aria-pressed','false');
  }
  for(const group of groups){
    const {cards,title}=group;
    if(!cards.length)continue;
    const head=add(body,group.extra?'h4':'h3',title+' · '+cards.length);
    head.dataset.bookGroup='';
    if(cards.some(progress.weak))head.dataset.weak='';
    if(group.extra) button(head,'De mémoire',()=>{
      pauseVoice();
      openRecall(st,save,cards);
    },'book-extra');
    for(const item of cards){
      const entry=add(body,'details','');
      const summary=add(entry,'summary','');
      add(summary,'b',item.es).lang='es';
      if(progress.weak(item)){
        entry.dataset.weak='';
        add(summary,'small','À revoir','book-weak');
      }
      add(summary,'span',item.fr);
      add(entry,'small',targetLabel(item)+' · '+(item.tags?.slice(1).join(' · ') || title));
      add(entry,'strong',item.example).lang='es';
      add(entry,'p',item.translation);
      entry.append(starButton(item));
      const table=verbButton(item.es);
      if(!table.disabled) entry.append(table);
      if(hasVoice()) button(entry,'Écouter',()=>speak(item.example,st.settings.rate));
      entry.ontoggle=()=>{if(entry.open){playAnswer(item.es);observe(st,item,'shown');save()}};
    }
  }
  dialog.showModal();
}

const intervals={mix:10,words:15,recall:10,gap:10,full:8,talk:3};
const labelsByMode={words:'Mots',recall:'De mémoire',gap:'À trous',full:'Phrase entière'};
const profileText=value=>typeof value==='string'?value.trim().slice(0,36):'';

export function openFree(id,st,save,initial='mix') {
  const pack=packs.find(p=>p.id===id);
  const {dialog,body}=shell(labels[id],'free-round');
  const progress=progression(pack,st);
  const filters=()=>({...activeFilters(id,st.settings),...progress.scope()});
  const flow=createFlow(id,st,filters());
  let unlocked=0;
  function announce(){
    if(!unlocked)return;
    const banner=add(panel,'div','¡Lo lograste! · Niveau '+unlocked+' validé','level-won');
    banner.setAttribute('role','status');
    panel.prepend(banner);
    if(st.settings.sound)sfx.fanfare();
    unlocked=0;
  }
  function update(type,targets,outcome,retry=false){
    if(progress.record({type,targets,outcome,retry,day:today()})){
      unlocked=progress.info().stages.filter(stage=>stage.earned).length;
      flow.configure(filters());
    }
    controls.setLevel(progress.info());
  }
  const recentWords=[];
  const counts=new Map();
  let mode=Object.hasOwn(intervals,initial)?initial:'mix';
  let task,dispose,bind,marked=false,assisted=false,queue=[];
  const controls=flowControls({dialog,body,pack,st,save,
    onMode:changeMode,
    onBook:()=>{ if(!marked)assisted=true; book(pack,st,save,progress) },
    onSprint:()=>{
      const {cards}=progress.scope();
      const level=progress.info().level;
      const round=openSprint({...pack,items:cards},st,save,(card,right)=>{
        if(level!==progress.info().level)return;
        update('sprint',[card],right?'right':'miss');
        save();
      });
      round.addEventListener('close',announce);
    },
    onLevel:level=>{
      progress.choose(level);
      save();
      flow.configure(filters());
      recentWords.length=0;
      queue=[];
      ask();
    },
    onSettings:()=>flow.configure(filters())
  });
  const panel=add(body,'section','');
  const restore=event=>{
    if(dialog.open && event.target!==dialog && !document.querySelector('dialog[open]:not(.free-round)')) bind?.(false);
  };
  document.addEventListener('close',restore,true);
  dialog.addEventListener('close',()=>{
    document.removeEventListener('close',restore,true);
    dispose?.();
    window.speechSynthesis?.cancel();
    document.dispatchEvent(new Event('reviewchange'));
  });
  function changeMode(next,cards=[]){
    const sameLine=!marked && task.row && ['gap','full'].includes(mode) && ['gap','full'].includes(next);
    mode=next;
    queue=cards;
    controls.setMode(mode);
    // Switching from visible choices to production is a scaffold.
    if(sameLine){ task.type=next; assisted=true; }
    ask(!!sameLine);
  }
  function counter(){
    if(!counts.has(mode))counts.set(mode,{n:0,right:0});
    return counts.get(mode);
  }
  function showProgress(){
    const {n,right}=counter();
    controls.progress(n%intervals[mode],intervals[mode],right);
  }
  function record(outcome,solved=outcome==='right'){
    if(marked)return false;
    marked=true;
    flow.record(task,outcome);
    if(task.type==='talk') {
      const targets=pack.items.filter(c=>task.hits?.includes(c.es));
      if(outcome==='right')for(const card of targets)recordWord(st,card,'recalled');
      update('talk',targets,outcome);
    } else update(task.type,[task.card],task.targetOutcome || outcome,task.retry);
    save();
    const count=counter();
    count.n++;
    if(solved)count.right++;
    const atGate=count.n%intervals[mode]===0;
    controls.progress(atGate?intervals[mode]:count.n%intervals[mode],intervals[mode],count.right);
    if(atGate)controls.celebrate(count.n,count.right);
    return atGate;
  }
  function ask(keep=false){
    bind=null;
    dispose?.();
    dispose=null;
    window.speechSynthesis?.cancel();
    panel.replaceChildren();
    dialog.scrollTop=0;
    if(!keep){
      task=flow.next(mode,queue.shift());
      assisted=false;
    }
    marked=false;
    controls.setLevel(progress.info());
    showProgress();
    announce();
    panel.dataset.task=task.type;
    if(task.type==='talk'){
      const {flowName,flowCity}=st.settings;
      const sequence=progress.sequence();
      const scene=createExchange(id,{initiator:sequence%2===0,focus:mode==='mix'?task.focus:'',
        level:progress.info().level,sequence,
        profile:{name:profileText(flowName),city:profileText(flowCity)}});
      dispose=mountExchange(panel,scene,st,(outcome,hits)=>{
        task.hits=hits;
        const gate=record(outcome==='right' && assisted?'help':outcome,outcome==='right');
        ask();
        if(gate)controls.celebrate(counter().n,counter().right);
      });
      return;
    }
    const {type,card,row}=task;
    const whole=type==='full',production=whole || type==='recall';
    const context=row?.aim || targetLabel(card);
    const eyebrow=mode==='mix'?labelsByMode[type]+' · '+context:context;
    const title=add(panel,'div',eyebrow,'quiz-label');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    if(task.fallback)add(panel,'small',task.fallback);
    const prompt=add(panel,'h2',row?.fr || card.fr);
    let line;
    if(row){
      line=add(panel,'p',row.before+'___'+row.after,'free-line');
      line.lang='es';
      line.hidden=whole;
    }
    const taught=introduce(panel,card,st,save,false);
    if(taught)assisted=true;
    if(row?.inf){
      const {inf,tense,person}=row;
      const tools=add(panel,'div','','free-grammar');
      tools.append(verbButton(inf,{tense,person,label:inf,onOpen:()=>{assisted=true}}));
      if(guidance(st,inf,tense,person)!=='known'){
        button(tools,'Réviser · '+TENSES[tense].fr.split(' (')[0],()=>{
          miniLesson(row,st,save,assisted);
          assisted=true;
        });
      }
    }
    const work=add(panel,'div','');
    if(type==='recall' && taught){
      button(work,'De mémoire',()=>{
        window.speechSynthesis?.cancel();
        work.replaceChildren();
        panel.querySelector('.new-cue')?.remove();
        respond();
      },'quiz-next flow-ready');
    } else respond();

    function respond(){
      if(production){
        const form=add(work,'form','','free-say');
        if(type==='recall' && needsArticle(card))add(form,'p','Avec l’article','article-note');
        const field=add(form,'input','');
        field.lang='es';
        field.spellcheck=false;
        field.autocomplete='off';
        field.autocapitalize='off';
        field.setAttribute('autocorrect','off');
        field.placeholder=whole?'Ta phrase en espagnol':'Ta réponse en espagnol';
        field.setAttribute('aria-label',field.placeholder);
        const check=(text,spoken=false)=>{
          if(!text.trim())return false;
          const result=assessTurn(task,text.trim());
          if(spoken && !result.right){field.value=text;return false}
          finish(result);
          return true;
        };
        form.onsubmit=e=>{e.preventDefault();check(field.value)};
        const mic=add(form,'div','');
        const submit=add(form,'button','Vérifier','quiz-next');
        submit.type='submit';
        const actions=add(form,'div','','flow-help');
        button(actions,'Indice',()=>{
          assisted=true;
          const example=row?.es || card.es;
          const clue=example.replace(/\p{L}+/gu,w=>w.length===1?'•':w[0]+'•'.repeat(w.length-1));
          const hint=add(form,'div',clue,'recall-hint');
          field.before(hint);
          actions.firstChild.disabled=true;
        },'quiz-back');
        button(actions,'Voir la réponse',()=>finish(assessTurn(task,'')),'quiz-back');
        bind=auto=>{dispose=voiceInput(mic,text=>check(text,true),'es',auto)};
      } else {
        const options=row?.options || task.options;
        const list=add(work,'div','','quiz-choices');
        const choices=options.map(option=>button(list,option,()=>finish(assessTurn(task,option))));
        choices.forEach(c=>c.lang='es');
        bind=auto=>{dispose=voiceInput(work,(text,candidates)=>{
          const answers=row?options.map(option=>{
            const variant={...row,alternatives:[],es:row.before+option+row.after};
            return option+' / '+sentenceTarget(variant,text);
          }):options;
          const i=choiceIndex(text,answers,candidates);
          if(i<0)return false;
          choices[i].click();
        },'es',auto)};
      }
      bind(true);
    }

    function finish(result){
      if(marked || !work.isConnected)return;
      bind=null;
      dispose?.();
      dispose=null;
      work.remove();
      panel.querySelector('.new-cue')?.remove();
      panel.querySelector('.free-grammar')?.remove();
      prompt.className='answered';
      const {right,text,expected}=result;
      const compare=whole && result.uncertain;
      const model=whole?expected:row?.es || card.es;
      if(production && text && !right && !compare){
        renderCorrection(panel,text,expected);
        if(result.supportError){
          const hint=result.supportError==='agreement'?'Accord à revoir':'Mot à revoir';
          add(panel,'small',hint+' · '+result.support.card.es+' · '+result.support.card.fr,'support-error');
        }
      } else {
        if(compare){
          add(panel,'p','Ta formulation','quiz-label');
          add(panel,'p',text,'free-attempt').lang='es';
          add(panel,'p','Une réponse possible','quiz-label');
        }
        line??=add(panel,'p','','free-line');
        line.lang='es';
        line.hidden=false;
        line.textContent=model;
        line.classList.add(right?'correct':'corrected');
      }
      const feedback=add(panel,'div','','quiz-panel');
      feedback.setAttribute('role','status');
      const second=row?row.reply:card.example;
      if(second && second!==model){
        add(feedback,'strong',second).lang='es';
        add(feedback,'div',row?row.replyFr:card.translation);
      }
      const lines=row?[model,second].filter(Boolean):[model];
      playAnswer(lines);
      if(hasVoice()) {
        const replay=button(feedback,'',()=>speak(lines,st.settings.rate),'free-replay');
        replay.setAttribute('aria-label','Réécouter');
        replay.innerHTML='<svg width="23" height="23" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
      }
      feedback.append(starButton(card));
      if(!row && card.pos==='Verbe')feedback.append(verbButton(card.es));
      function commit(self=false){
        if(marked)return;
        const outcome=applyTurn(st,task,result,{assisted,self});
        const gate=record(outcome,right);
        if(right){
          if(!unlocked)sfx.ok();
          window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
        } else if(!self)sfx.miss();
        if(mode==='words'){
          const prior=recentWords.indexOf(card);
          if(prior!==-1)recentWords.splice(prior,1);
          recentWords.push(card);
          if(recentWords.length>5)recentWords.shift();
        }
        return gate;
      }
      function decide(self){
        const gate=commit(self);
        ask();
        if(gate)controls.celebrate(counter().n,counter().right);
      }
      if(compare){
        const decision=add(panel,'div','','flow-decide');
        button(decision,'Même sens',()=>decide(true),'quiz-next');
        button(decision,'À revoir',()=>decide(false),'quiz-back');
      } else {
        commit();
        announce();
        button(panel,'Continuer',()=>ask(),'quiz-next').focus({preventScroll:true});
        if(mode==='words' && recentWords.length===5)
          button(panel,'Ces mots de mémoire',()=>changeMode('recall',recentWords.slice()),'quiz-back flow-memory');
      }
      dialog.scrollTop=0;
    }
  }
  dialog.showModal();
  controls.setMode(mode);
  ask();
}
