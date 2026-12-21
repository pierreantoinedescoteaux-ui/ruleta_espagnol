import { compareAnswer } from './correction.js';
import { hasVoice, speak, sfx } from './audio.js';
import { playAnswer } from './playback.js';
import { choiceIndex, pauseVoice, voiceInput } from './voice-input.js';
import { verbButton } from './verb-sheet.js';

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
  const labels=turn.options.map(option=>[option.es,...(option.alternatives || [])]);
  const matches=(phrase,variants)=>choiceIndex(phrase,variants)>=0;
  const index=labels.findIndex(variants=>matches(text,variants));
  if (index<0) return -1;
  const conflicts=labels.some((variants,i)=>i!==index && [text,...candidates].some(p=>matches(p,variants)));
  return conflicts ? -1 : index;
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
  const answers=turn.options.flatMap(option=>[option.es,...(option.alternatives || [])]);
  if ([text,...candidates].some(t=>answers.some(es=>choiceIndex(t,[es])===0))) return null;
  return match;
}

// Even a recognized reply can be followed by a reason or another clause.
// Allow a short beat for complete replies and the full pause for fragments.
export function replyDelay(turn,candidates) {
  const text=candidates[0];
  const key=value=>value.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const said=key(text);
  const models=turn.options.flatMap(o=>[o.es,...(o.alternatives || [])]);
  if(!said || said.split(' ').length>5 || models.some(model=>key(model).startsWith(said+' ')))return;
  if(matchIntent(turn,text,candidates)>=0 || farewellIntent(turn,text,candidates))return 800;
}

export function mountExchange(panel,scene,st,done,onMiss,onLeave) {
  const dialog=panel.closest('dialog');
  const root=add(panel,'div','exchange');
  const history=[];
  let attempted=false;
  const hits=new Set();
  const misses=new Set();
  let stopped=false, stopMic, restoreMic, number=0;
  let missed=false, assisted=false, self=false;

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
    const next=button(root,'exchange-next quiz-next','Continuer',()=>{
      if (stopped) return;
      dispose();
      done(outcome,[...hits].filter(es=>!misses.has(es)),[...misses],attempted);
    });
    next.focus({preventScroll:true});
  }

  function show(latest=[]) {
    reset();
    const turn=scene.turn;
    const lines=latest.slice();
    if (turn?.prompt) lines.push([turn.prompt,'exchange-prompt']);
    root.dataset.turn=String(++number);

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
    if (lines.length) playAnswer(lines.map(([item])=>item.es));
    if (!turn) {
      finish();
      frameTurn(log);
      return;
    }

    const heading=add(root,'div','exchange-heading');
    const instruction=add(heading,'h2','exchange-goal',turn.instruction);
    instruction.tabIndex=-1;
    instruction.focus({preventScroll:true});
    if (turn.grammar) {
      const {inf,tense,person}=turn.grammar;
      const table=verbButton(inf,{tense,person,label:inf,onOpen:()=>{
        assisted=true;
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
    button(tools,'exchange-unknown','Je ne sais pas',()=>reveal('miss'));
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
        assisted=true;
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
      playAnswer([phrase.es,farewellReply.es]);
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
    function recordMiss() {
      missed=true;
      for (const es of turn.targets || []) {
        if(!misses.has(es))onMiss?.(es);
        misses.add(es);
      }
    }
    function choose(index,validated=false,text='',corrected=false) {
      if (settled || stopped || !form.isConnected) return;
      pauseVoice();
      if(!validated)attempted=true;
      if (!allowed(index)) {
        recordMiss();
        sfx.miss();
        compare('Cette réponse exprime une autre intention.');
        return;
      }
      const result=scene.choose(index);
      if (!result) return;
      settled=true;
      if (!validated) for(const es of result.hits || [])hits.add(es);
      if (corrected) recordMiss();
      else if (validated) self=true;
      else sfx.ok();
      const option=turn.options[index];
      const equivalent=text && choiceIndex(text,[option.es])<0;
      const label=corrected ? ' exchange-correction' : validated ? ' exchange-model' : equivalent ? ' exchange-equivalent' : '';
      const lines=[[option,'exchange-mine'+label]];
      if (result.reply) lines.push([result.reply,'exchange-reply']);
      show(lines);
    }
    turn.options.forEach((option,index)=>{
      const choice=optionButton(list,option,()=>{
        choose(index);
        if (!allowed(index)) choice.disabled=true;
      });
    });

    function reveal(reason) {
      pauseVoice();
      openChoices(false);
      assisted=true;
      notice.replaceChildren();
      const i=turn.target ?? 0;
      const model=turn.options[i];
      if (reason==='miss') recordMiss();
      add(notice,'b','',turn.target==null?'Une réponse possible':'Modèle');
      const example=add(notice,'div','exchange-reference');
      add(example,'span','',model.es).lang='es';
      add(example,'small','',model.fr);
      if (hasVoice()) button(example,'exchange-listen','Écouter',()=>play(model.es));
      const next=button(notice,'exchange-continue','Continuer avec ce modèle',()=>choose(i,true,'',reason==='miss'));
      button(notice,'exchange-edit','Réessayer',()=>{notice.replaceChildren();field.focus()});
      next.focus();
    }
    function compare(message) {
      notice.replaceChildren();
      const hint=exchangeHint(turn,field.value);
      add(notice,'span','',message || hint.message);
      if (!message && hint.kind==='typo') {
        assisted=true;
        add(notice,'b','exchange-reference',hint.model).lang='es';
        button(notice,'exchange-typo','Faute de frappe',()=>choose(hint.index,true));
      }
      const compare=button(notice,'exchange-self','Comparer',()=>{
        pauseVoice();
        assisted=true;
        notice.replaceChildren();
        add(notice,'b','','Même sens ?');
        add(notice,'small','','Valide ta formulation avec le modèle correspondant ou modifie ta réponse.');
        const intents=add(notice,'div','exchange-intents');
        turn.options.forEach((option,index)=>{
          if (allowed(index)) optionButton(intents,option,()=>choose(index,true));
        });
        if (hint.kind!=='meaning' && hint.kind!=='typo' && turn.target!=null) {
          button(notice,'exchange-typo','Faute de frappe',()=>choose(turn.target,true));
        }
        button(notice,'exchange-wrong','Je me suis trompé',()=>reveal('miss'));
        openChoices(false);
        intents.querySelector('button')?.focus();
      });
      compare.setAttribute('aria-label','Comparer et valider moi-même');
      button(notice,'exchange-wrong','Je me suis trompé',()=>reveal('miss'));
    }
    field.oninput=()=>notice.replaceChildren();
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
          compare();
          return false;
        }
        choose(index,false,text);
        return true;
      },'es',auto,{settleMs:candidates=>replyDelay(turn,candidates),
        targets:turn.options.flatMap(o=>[o.es,...(o.alternatives || [])])});
    }
    restoreMic=()=>{if (!mic.childElementCount && form.isConnected) bind(false)};
    bind(true);
    frameTurn(log);
  }
  show();
  return dispose;
}
