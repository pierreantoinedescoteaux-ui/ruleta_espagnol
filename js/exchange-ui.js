import { creditDialogueForm, unknownAnswer } from './flow-feedback.js';
import { applyParts, dialogueParts, showParts, observeMatches } from './answer-parts.js';
import { observeSentence } from './sentence-memory.js';
import { promptGloss } from './prompt-gloss.js';
import { promptHelp } from './known.js';
import { keyFor } from './stars.js';
import { acceptedAccent, compareAnswer } from './correction.js';
import { hasVoice, speak, sfx } from './audio.js';
import { playAnswer } from './playback.js';
import { replyForms } from './phrase-variants.js';
import { choiceIndex, pauseVoice, voiceInput } from './voice-input.js';
import { verbButton } from './verb-sheet.js';
import { TENSES } from './verbs.js';
import { observe as observeWord } from './review.js';

function add(parent,tag,name,text='') {
  const el=document.createElement(tag);
  if (name) el.className=name;
  el.textContent=text;
  parent.append(el);
  return el;
}

function button(parent,name,label,action) {
  const el=add(parent,'button',name,label);
  el.type='button';
  el.onclick=action;
  return el;
}

// A speech alternative can resolve to the same intent. Never use a secondary
// guess to commit a different plan, or infer a new fact from unknown prose.
export function matchIntent(turn,text,candidates=[]) {
  const labels=turn.options.map(replyForms);
  function matches(phrase){
    const exact=labels.map(variants=>choiceIndex(phrase,variants)>=0);
    return exact.some(Boolean) ? exact : labels.map(variants=>variants.some(model=>acceptedAccent(phrase,model)));
  }
  const main=matches(text);
  const index=main.indexOf(true);
  if(index<0 || main.lastIndexOf(true)!==index)return -1;
  return candidates.some(p=>matches(p).some((hit,i)=>hit && i!==index)) ? -1 : index;
}

// A spelling suggestion can explain a typo. It never resolves a decision.
// Keep genuinely different requests distinct, even with a simultaneous typo.
export function exchangeHint(turn,text) {
  const clean=text.toLowerCase().normalize().replace(/[^\p{L}]+/gu,' ').trim();
  const spelling=/\bnecessito\b/.test(clean) ? '« Necesito » s’écrit avec un seul s. ' : '';
  const target=turn.options[turn.target];
  if (target?.es.includes('tus consejos') && /\btu opini[oó]n\b/.test(clean)) {
    return {kind:'meaning',message:spelling+'« Tu opinión » signifie « ton avis ». Pour demander des conseils, dis « tus consejos ».'};
  }
  const possible=[];
  turn.options.forEach((option,i)=>{
    if (turn.target!=null && i!==turn.target) return;
    const near=[option.es,...(option.alternatives || [])].find(model=>
      ['typo','accent'].includes(compareAnswer(text,model).kind));
    if (near) possible.push({kind:'typo',index:i,model:near});
  });
  if (possible.length===1) return {...possible[0],message:spelling || 'Vérifie l’orthographe ou l’accent.'};
  return {kind:'unknown',message:spelling+'Je ne reconnais pas cette formulation.'};
}

// Only explicit, complete farewells end an exchange. In particular "gracias"
// can accept a suggestion and "nos vemos el lunes" can settle a date.
const farewells = [
  {es:'Me tengo que ir, gracias.',fr:'Je dois y aller, merci.'},
  {es:'¡Hasta luego!',fr:'À plus tard !'},
  {es:'Me tengo que ir, ¡nos vemos!',fr:'Je dois y aller, à plus !'},
  {es:'¡Chao, nos vemos!',fr:'Salut, à plus !'},
  {es:'Tengo que irme, gracias.',fr:'Je dois y aller, merci.'},
  {es:'Gracias, ¡hasta luego!',fr:'Merci, à plus tard !'},
  {es:'Gracias, ¡chao!',fr:'Merci, salut !'},
  {es:'Ya me tengo que ir.',fr:'Il faut que j’y aille.'},
  {es:'Ya tengo que irme.',fr:'Il faut que j’y aille.'},
  {es:'Tengo que irme.',fr:'Je dois y aller.'},
  {es:'Me tengo que ir.',fr:'Je dois y aller.'},
  {es:'Ya me voy.',fr:'Je m’en vais.'},
  {es:'Me voy.',fr:'Je m’en vais.'},
  {es:'¡Nos vemos!',fr:'À plus !'},
  {es:'¡Hasta pronto!',fr:'À bientôt !'},
  {es:'¡Hasta mañana!',fr:'À demain !'},
  {es:'¡Hasta la próxima!',fr:'À la prochaine !'},
  {es:'¡Adiós!',fr:'Au revoir !',aliases:['adios']},
  {es:'¡Chao!',fr:'Salut !',aliases:['chau']},
];
const goodbye={es:'¡Que te vaya bien!',fr:'Bonne continuation !'};
export function farewellIntent(turn,text,candidates=[]) {
  const match=farewells.find(line=>choiceIndex(text,[line.es,...(line.aliases || [])])>=0);
  if (!match) return null;
  // An active lesson answer takes precedence. Conflicting speech hypotheses
  // are left for comparison instead of silently changing the conversation.
  const answers=turn.options.flatMap(replyForms);
  if ([text,...candidates].some(t=>answers.some(es=>choiceIndex(t,[es])===0))) return null;
  return match;
}

// Even a recognized reply can be followed by a reason or another clause.
// Allow a short beat for complete replies and the full pause for fragments.
export function replyDelay(turn,candidates) {
  const text=candidates[0];
  const key=value=>value.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const said=key(text);
  const models=turn.options.flatMap(replyForms);
  if(!said || said.split(' ').length>5 || models.some(model=>key(model).startsWith(said+' ')))return;
  if(matchIntent(turn,text,candidates)>=0 || farewellIntent(turn,text,candidates))return 800;
}

// The menu already recorded exposure. Only a submitted utterance can add
// evidence of use, and an assisted reply cannot establish verb recall.
// An authored surface is useful when an inflection isn't recognised in
// prose. A spelling alone can never select between two senses in the pack.
export function dialogueTargets(items,terms){
  const byLabel=new Map();
  for(const card of items){
    if(!terms?.includes(card.es))continue;
    const previous=byLabel.get(card.es);
    byLabel.set(card.es,previous===null || previous && keyFor(previous)!==keyFor(card)?null:card);
  }
  return [...byLabel.values()].filter(Boolean);
}

export function replyEvidence(st,turn,text,assisted,helped=new Set(),labels=new Set(),targets=[]) {
  if(!text)return;
  if(!assisted && !labels.has(turn.grammar?.inf))creditDialogueForm(st,turn.grammar,text);
  return observeSentence(st,text,{kind:assisted?'guided':'context',helped,targets});
}

// A typed correction can preserve an unchanged word even if one other
// span was omitted. An ambiguous line, a revealed model or a blank answer
// cannot prove it. A verb cell needs the stricter, fully identified plan.
export function partialReply(st,turn,plan,text,guided,hints=new Set(),labels=new Set()){
  if(!text?.trim() || !plan)return;
  applyParts(st,plan,{dialogue:true,assisted:guided,helped:hints});
  if(guided || (!plan.clear && !plan.aligned))return;
  if(plan.clear && !labels.has(turn.grammar?.inf))creditDialogueForm(st,turn.grammar,text);
  observeMatches(st,plan,text,{helped:hints,support:turn.options[plan.index]?.support});
}

// The live conversation, including speech and capture, waits for the choice.
// Both routes use the original draw and the same pending turn.
export function prepareDialogue(panel,scene,st,save,{rows,terms},practice,start) {
  const host=add(panel,'section','dialogue-prep');
  const head=add(host,'h2','','Avant le dialogue');
  head.tabIndex=-1;
  head.focus({preventScroll:true});
  const groups=new Map();
  for(const row of rows){
    if(!groups.has(row.tense))groups.set(row.tense,[]);
    groups.get(row.tense).push(row);
  }
  for(const [tense,forms] of groups){
    const count=forms.length;
    add(host,'p','prep-count',count+(count>1?' formes verbales au ':' forme verbale au ')+TENSES[tense].fr.split(' (')[0]);
  }
  if(terms.length)add(host,'p','prep-count',terms.length+(terms.length>1?' mots ou expressions':' mot ou expression'));
  function begin() {
    if(!host.isConnected)return;
    window.speechSynthesis?.cancel();
    host.remove();
    start();
  }
  const learn=button(host,'quiz-next prep-start',rows.length?'Préparer mes réponses':'Découvrir les mots',study);
  learn.dataset.advance='off';
  button(host,'quiz-back prep-skip','Passer',begin);

  function study() {
    // If the lesson is interrupted, return to the still-unanswered turn.
    const flags={prepared:true,assisted:true,reviewed:true};
    scene.resume={...scene.resume,...flags};
    scene.checkpoint?.(null,flags);
    host.replaceChildren();
    const title=add(host,'h2','','Réponses possibles');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
    function card(es,fr,meaning,row) {
      const block=add(host,'div','prep-card');
      const copy=add(block,'div','');
      if(row)add(copy,'small','prep-lemma',[row.inf,row.fr].filter(Boolean).join(' · '));
      const phrase=add(copy,'b','',es);
      phrase.lang='es';
      if(row){
        const form=row.example.form;
        const i=[...es.matchAll(/\p{L}+/gu)].find(m=>es.slice(m.index,m.index+form.length).toLowerCase()===form &&
          !/\p{L}/u.test(es[m.index+form.length] || ''))?.index;
        if(i>=0){
          phrase.textContent=es.slice(0,i);
          add(phrase,'mark','',es.slice(i,i+form.length));
          phrase.append(es.slice(i+form.length));
        }
      }
      add(copy,'small','',fr);
      if(meaning)observeWord(st,meaning,'shown');
      if(row)block.append(verbButton(row.inf,row));
      if(hasVoice()){
        const audio=button(block,'exchange-play','',()=>{pauseVoice();speak(es,st.settings.rate)});
        audio.setAttribute('aria-label','Écouter · '+es);
        audio.innerHTML='<svg width="22" height="22" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
      }
    }
    for(const [tense,forms] of groups){
      add(host,'h3','quiz-label',TENSES[tense].fr);
      for(const row of forms)card(row.example.es,row.example.fr,row.card,row);
    }
    if(terms.length)add(host,'h3','quiz-label','Vocabulaire');
    for(const term of terms)card(term.es,term.fr,term);
    const footer=add(host,'footer','');
    if(rows.length)button(footer,'quiz-back prep-practice','Pratiquer les verbes',()=>practice(rows,begin));
    const go=button(footer,'quiz-next prep-finish','Commencer le dialogue',begin);
    go.dataset.advance='off';
    save();
  }
}

export function mountExchange(panel,scene,st,done,onMiss,onLeave,save) {
  const dialog=panel.closest('dialog');
  const root=add(panel,'div','exchange');
  const history=[];
  function observe(lines,kind='shown') {
    const cards=lines.flatMap(line=>observeSentence(st,line,{kind}));
    save?.();
    return cards;
  }
  let attempted=false;
  const hits=new Set();
  const misses=new Set();
  let stopped=false, stopMic, restoreMic, number=0;
  let missed=!!scene.resume?.missed, assisted=!!scene.resume?.assisted, helped=false, self=!!scene.resume?.self;
  number=scene.resume?.index || 0;
  function markHelp(){assisted=helped=true;scene.checkpoint?.(null,{assisted,helped})}
  dialog?.addEventListener('studyhelp',markHelp);

  // A table only pauses capture. Sprint may instead take ownership and
  // remove the old controls. Restore a manual button in that case only.
  function onClose(event) {
    if (stopped || !root.isConnected || !dialog?.open || event.target===dialog) return;
    if ([...document.querySelectorAll('dialog[open]')].at(-1)===dialog) restoreMic?.();
  }
  document.addEventListener('close',onClose,true);
  function dispose() {
    if (stopped) return;
    stopped=true;
    document.removeEventListener('close',onClose,true);
    dialog?.removeEventListener('studyhelp',markHelp);
    stopMic?.();
    window.speechSynthesis?.cancel();
    root.remove();
  }
  function play(es) {
    pauseVoice();
    speak(es,st.settings.rate);
  }
  function bubble(parent,line,who) {
    const node=add(parent,'div','exchange-line '+who);
    const words=add(node,'div','exchange-words');
    if (node.classList.contains('exchange-accent')) add(words,'b','','Attention à l’accent');
    if (node.classList.contains('exchange-model')) add(words,'b','','Modèle · autoévaluation');
    if (node.classList.contains('exchange-correction')) add(words,'b','','Modèle · à revoir');
    if (node.classList.contains('exchange-equivalent')) add(words,'b','','Autre façon de le dire');
    add(words,'span','',line.es).lang='es';
    add(words,'small','',line.fr);
    if(line.local){
      const local=line.local;
      const note=add(words,'details','exchange-local');
      add(note,'summary','',local.region+' · '+local.register);
      add(note,'div','',local.es+' · '+local.fr);
      add(note,'div','',local.relationship+' · '+local.function);
      add(note,'div','','Neutre · '+local.neutral);
    }
    if (hasVoice()) {
      const replay=button(node,'exchange-play','',()=>play(line.es));
      replay.setAttribute('aria-label','Réécouter');
      replay.innerHTML='<svg width="22" height="22" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
    }
    // Spanish text remains a normal gloss target. A tap to study a word
    // must not leave recognition running while the learner looks it up.
    words.onclick=()=>pauseVoice();
    return node;
  }
  function reset() {
    stopMic?.();
    restoreMic=null;
    root.replaceChildren();
    if (dialog) dialog.scrollTop=0;
  }
  // Reveal the controls without scrolling the partner's latest question
  // behind the sticky header, even at large text sizes. The rest of the
  // conversation stays directly above, with no fixed overlay over choices.
  function frameTurn(log) {
    if (!dialog || dialog.scrollHeight<=dialog.clientHeight) return;
    const latest=log.lastElementChild || root.querySelector('.exchange-heading');
    const top=dialog.querySelector('header')?.getBoundingClientRect().bottom ?? dialog.getBoundingClientRect().top;
    // Allow for the 8px entrance animation on the incoming line.
    dialog.scrollTop+=Math.max(0,latest.getBoundingClientRect().top-top-12);
  }
  function finish() {
    const outcome=missed ? 'miss' : self ? 'self' : assisted ? 'help' : 'right';
    if (outcome==='right') window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
    const next=button(root,'exchange-next quiz-next',scene.length?'Voir le bilan':'Continuer',()=>{
      if (stopped) return;
      dispose();
      done(outcome,[...hits].filter(es=>!misses.has(es)),[...misses],attempted);
    });
    next.dataset.advance='normal';
    next.focus({preventScroll:true});
  }

  function show(latest=[]) {
    reset();
    const turn=scene.turn;
    const lines=latest.slice();
    if (turn?.prompt) lines.push([turn.prompt,'exchange-prompt']);
    root.dataset.turn=String(++number);
    if(scene.length && turn)add(root,'div','quiz-label',number+' / '+scene.length);

    if (history.length) {
      const fold=add(root,'details','exchange-earlier');
      add(fold,'summary','','Échanges précédents');
      fold.ontoggle=()=>{if (fold.open && fold.isConnected) pauseVoice()};
      for (const [item,who] of history) bubble(fold,item,who);
    }
    const log=add(root,'div','exchange-current');
    log.setAttribute('aria-live','polite');
    for (const [item,who] of lines) bubble(log,item,who);
    history.push(...lines);
    const partner=lines.filter(([,who])=>!who.includes('exchange-mine'));
    if(partner.length)observe(partner.map(([item])=>item.es));
    // Keep the partner's reply in the same utterance. Mobile engines can
    // lose a second queued utterance when the mic starts between lines.
    if (lines.length) playAnswer(lines.map(([item])=>item.es).join(' '));
    if (!turn) {
      finish();
      frameTurn(log);
      return;
    }

    helped=!!scene.resume?.reviewed || !!scene.resume?.helped && number===scene.resume.index+1;
    const hints=new Set(),labels=new Set();
    function hintWord(hit) {
      if(settled || stopped)return;
      assisted=true;
      labels.add(hit.inf || hit.card?.es || hit.es);
      promptHelp(st,()=>save?.(),{helped:hints},hit);
      scene.checkpoint?.(null,{assisted,helped:true});
    }
    let shown=false;
    function showOptions() {
      if(shown)return;
      shown=true;
      observe(turn.options.map(o=>o.es));
    }
    const heading=add(root,'div','exchange-heading');
    const instruction=add(heading,'h2','exchange-goal',turn.instruction);
    instruction.tabIndex=-1;
    const answers=turn.target==null?turn.options:[turn.options[turn.target]];
    promptGloss(instruction,answers.map(o=>o.es),{onHelp:hintWord});
    scene.studyHelp?.(instruction,turn,hintWord);
    instruction.focus({preventScroll:true});
    if (turn.grammar) {
      const {inf,tense,person}=turn.grammar;
      const table=verbButton(inf,{tense,person,label:inf,onOpen:()=>{
        markHelp();
        window.speechSynthesis?.cancel();
      }});
      if (!table.disabled) add(heading,'div','exchange-grammar').append(table);
    }

    const form=add(root,'form','exchange-form');
    const entry=add(form,'div','exchange-entry');
    const field=add(entry,'input','exchange-input');
    field.lang='es';
    field.placeholder='En espagnol…';
    field.setAttribute('aria-label','Ta réponse en espagnol');
    field.setAttribute('autocorrect','off');
    field.autocapitalize='off';
    field.autocomplete='off';
    field.spellcheck=false;
    field.required=true;
    const send=add(entry,'button','exchange-submit','→');
    send.type='submit';
    send.setAttribute('aria-label','Envoyer');
    const notice=add(form,'div','exchange-notice');
    notice.setAttribute('role','status');
    const mic=add(form,'div','exchange-mic');
    const tools=add(form,'div','exchange-tools');
    const toggle=button(tools,'exchange-choices-toggle','Choix',()=>{
      pauseVoice();
      openChoices(list.hidden);
    });
    const unknown=button(tools,'exchange-unknown','Je ne sais pas',()=>reveal('miss'));
    const leave=button(tools,'exchange-leave','👋',()=>{
      pauseVoice();
      openFarewells(exits.hidden);
    });
    leave.title='Dire au revoir';
    leave.setAttribute('aria-label',leave.title);
    leave.setAttribute('aria-expanded','false');
    const exits=add(form,'div','exchange-farewells');
    exits.hidden=true;
    add(exits,'b','','Dire au revoir');
    for(const phrase of farewells.slice(0,3))optionButton(exits,phrase,()=>leaveEarly(phrase));
    function openFarewells(open) {
      if(open)openChoices(false);
      exits.hidden=!open;
      leave.setAttribute('aria-expanded',String(open));
      if(open)exits.scrollIntoView({block:'nearest'});
    }
    const list=add(form,'div','exchange-options');
    list.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    function openChoices(open) {
      if (open) {
        openFarewells(false);
        showOptions();
        markHelp();
      }
      list.hidden=!open;
      toggle.setAttribute('aria-expanded',String(open));
      toggle.textContent=open ? 'Masquer les choix' : 'Choix';
      if (open) list.scrollIntoView({block:'nearest'});
    }
    function optionButton(parent,option,fn) {
      const b=button(parent,'exchange-option','',fn);
      add(b,'span','',option.es).lang='es';
      add(b,'small','',option.fr);
      return b;
    }
    const allowed=i=>turn.target==null || turn.target===i;
    let settled=false;
    function leaveEarly(phrase) {
      if (settled || stopped || !form.isConnected) return;
      settled=true;
      reset();
      const log=add(root,'div','exchange-current exchange-goodbye');
      log.setAttribute('aria-live','polite');
      bubble(log,phrase,'exchange-mine');
      const farewellReply=scene.tone==='polite'?{...goodbye,es:'¡Que le vaya bien!'}:goodbye;
      bubble(log,farewellReply,'exchange-reply');
      observe([farewellReply.es]);
      playAnswer(phrase.es+' '+farewellReply.es);
      // This is a voluntary exit. No scene choice, grade or checkpoint.
      // Misses already passed to onMiss stay recorded.
      const end=button(root,'exchange-leave-end quiz-next','Terminer',()=>{
        if(stopped)return;
        dispose();
        dialog?.close();
      });
      if(onLeave)button(root,'exchange-leave-next quiz-back','Continuer la pratique',()=>{
        if(stopped)return;
        dispose();
        onLeave();
      });
      end.focus({preventScroll:true});
    }
    // Only a confirmed miss and an independent reply change the pace.
    // Comparing a paraphrase or revealing the model is never a failed retry.
    let tried=false;
    function recordMiss(targets=turn.targets) {
      scene.reportTurn?.(false,tried);
      tried=true;
      missed=true;
      scene.checkpoint?.(null,{missed});
      for (const es of targets || []) {
        if(!misses.has(es))onMiss?.(es);
        misses.add(es);
      }
    }
    function choose(index,validated=false,text='',corrected=false) {
      if (settled || stopped || !form.isConnected) return;
      pauseVoice();
      if(!validated && text)attempted=true;
      if (!allowed(index)) {
        // A known different intention can still share words with the
        // requested one. Never flag those shared words as forgotten.
        const phrase=s=>' '+s.normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
        const given=phrase(text || turn.options[index].es);
        if(text)recordMiss((turn.targets || []).filter(es=>!given.includes(phrase(es))));
        sfx.miss();
        compare('Cette réponse exprime une autre intention.');
        return;
      }
      const result=scene.choose(index,text);
      if (!result) return;
      settled=true;
      if (corrected && !tried) recordMiss();
      else if (validated) self=true;
      else sfx.ok();
      const option=turn.options[index];
      const variants=replyForms(option);
      const accented=text && choiceIndex(text,variants)<0 && variants.find(model=>acceptedAccent(text,model));
      const equivalent=text && choiceIndex(text,[option.es])<0;
      if(accented){
        markHelp();
        const plan=dialogueParts(turn,text,st);
        if(plan?.clear)applyParts(st,plan,{assisted:true,dialogue:true,helped:hints});
      }
      if(text && !helped && !labels.size && !validated && !corrected)scene.reportTurn?.(true,tried);
      if(validated)observe([option.es]);
      else {
        const explicit=dialogueTargets(scene.studyItems || [],result.hits);
        const used=replyEvidence(st,turn,accented || text,helped,hints,labels,explicit);
        if(used){
          const mentions=result.hits || [];
          for(const solo of [true,false]){
            const cards=used.filter(c=>solo===(!helped && !hints.has(keyFor(c))));
            const terms=mentions.filter(es=>solo===(!helped && !labels.has(es) &&
              !explicit.some(c=>c.es===es && hints.has(keyFor(c)))));
            if(solo)for(const es of terms)hits.add(es);
            if(cards.length || terms.length)scene.usedInDialogue?.(cards,terms,solo);
          }
          save?.();
        }
      }
      const label=accented ? ' exchange-accent' : corrected ? ' exchange-correction' : validated ? ' exchange-model' : equivalent ? ' exchange-equivalent' : '';
      const lines=[[accented?{es:accented,fr:option.fr}:option,'exchange-mine'+label]];
      if (result.reply) lines.push([result.reply,'exchange-reply']);
      scene.checkpoint?.(index,{assisted,missed,self});
      show(lines);
    }
    turn.options.forEach((option,index)=>{
      const choice=optionButton(list,option,()=>{
        choose(index);
        if (!allowed(index)) choice.disabled=true;
      });
    });

    function reveal(reason,index) {
      pauseVoice();
      openChoices(false);
      markHelp();
      notice.replaceChildren();
      const i=turn.target ?? index ?? 0;
      const model=turn.options[i];
      if (reason==='miss' && !tried) recordMiss();
      observe([model.es]);
      add(notice,'b','',turn.target==null?'Une réponse possible':'Modèle');
      const example=add(notice,'div','exchange-reference');
      add(example,'span','',model.es).lang='es';
      add(example,'small','',model.fr);
      if (hasVoice()) button(example,'exchange-listen','Écouter',()=>play(model.es));
      const next=button(notice,'exchange-continue','Continuer avec ce modèle',()=>choose(i,true,'',reason==='miss'));
      button(notice,'exchange-edit','Réessayer',()=>{resetNotice();field.focus()});
      next.focus();
    }
    function compare(message,spoken=false) {
      notice.replaceChildren();
      const hint=exchangeHint(turn,field.value);
      add(notice,'span','',message || hint.message);
      // A rejected speech hypothesis is only a draft. A typed partial
      // match may keep its strong words without failing the whole scene.
      const text=field.value.trim();
      const plan=!message && !spoken && dialogueParts(turn,text,st);
      const guided=helped;
      function registerParts(){
        partialReply(st,turn,plan,text,guided,hints,labels);
      }
      unknown.textContent='Je ne savais pas';
      unknown.onclick=()=>{
        if(stopped || settled)return;
        if(!tried && plan?.changes.length){
          // This explicit choice concerns the changed part. A correct
          // supporting word must not become a second miss on the same turn.
          if(plan.clear || plan.aligned){
            unknownAnswer({parts:plan});
            registerParts();
          }
          recordMiss([]);
        }
        reveal('miss',plan?.index);
      };
      if(plan && !tried){
        const options=showParts(notice,plan);
        if(options){
          markHelp();
          if(hint.kind!=='typo')add(notice,'b','exchange-reference',plan.es).lang='es';
          button(notice,'exchange-parts','Enregistrer et réessayer',()=>{
            if(stopped || settled || tried || !options.isConnected)return;
            tried=true;
            registerParts();
            save?.();
            resetNotice();
            field.focus();
          });
        }
      }
      if (!message && hint.kind==='typo') {
        markHelp();
        add(notice,'b','exchange-reference',hint.model).lang='es';
        button(notice,'exchange-typo','Faute de frappe',()=>choose(hint.index,true));
      }
      const compare=button(notice,'exchange-self','Comparer',()=>{
        pauseVoice();
        markHelp();
        notice.replaceChildren();
        add(notice,'b','','Même sens ?');
        add(notice,'small','','Valide ta formulation avec le modèle correspondant ou modifie ta réponse.');
        const intents=add(notice,'div','exchange-intents');
        observe(turn.options.filter((o,i)=>allowed(i)).map(o=>o.es));
        turn.options.forEach((option,index)=>{
          if (allowed(index)) optionButton(intents,option,()=>choose(index,true));
        });
        if (hint.kind!=='meaning' && hint.kind!=='typo' && turn.target!=null) {
          button(notice,'exchange-typo','Faute de frappe',()=>choose(turn.target,true));
        }
        button(notice,'exchange-wrong','Voir le modèle',()=>reveal('compare'));
        openChoices(false);
        intents.querySelector('button')?.focus();
      });
      compare.setAttribute('aria-label','Comparer et valider moi-même');
      button(notice,'exchange-wrong','Voir le modèle',()=>reveal('compare'));
    }
    function resetNotice(){
      unknown.textContent='Je ne sais pas';
      unknown.onclick=()=>reveal('miss');
      notice.replaceChildren();
    }
    field.oninput=resetNotice;
    form.onsubmit=event=>{
      event.preventDefault();
      const text=field.value.trim();
      if (!text) return;
      pauseVoice();
      const farewell=farewellIntent(turn,text);
      if (farewell) return leaveEarly(farewell);
      attempted=true;
      const index=matchIntent(turn,text);
      if (index<0) return compare();
      choose(index,false,text);
    };
    function bind(auto) {
      stopMic=voiceInput(mic,(text,candidates)=>{
        const farewell=farewellIntent(turn,text,candidates);
        if (farewell) {
          leaveEarly(farewell);
          return true;
        }
        if(text.trim())attempted=true;
        const index=matchIntent(turn,text,candidates);
        if (index<0 || !allowed(index)) {
          field.value=text;
          compare(undefined,true);
          return false;
        }
        choose(index,false,text);
        return true;
      },'es',auto,{settleMs:candidates=>replyDelay(turn,candidates),
        targets:turn.options.flatMap(replyForms)});
    }
    restoreMic=()=>{if (!mic.childElementCount && form.isConnected) bind(false)};
    bind(true);
    frameTurn(log);
  }
  show();
  return dispose;
}
