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

export function mountExchange(panel,scene,st,done) {
  const dialog=panel.closest('dialog');
  const root=add(panel,'div','exchange');
  const history=[];
  const hits=new Set();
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
  function finish() {
    const outcome=missed ? 'miss' : self ? 'self' : assisted ? 'help' : 'right';
    if (outcome==='right') window.dispatchEvent(new CustomEvent('answer-feedback',{detail:{right:true}}));
    const next=button(root,'exchange-next quiz-next','Continuer',()=>{
      if (stopped) return;
      dispose();
      done(outcome,[...hits]);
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
    if (!turn) return finish();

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
    const toggle=button(form,'exchange-choices-toggle','Choix',()=>{
      pauseVoice();
      openChoices(list.hidden);
    });
    const list=add(form,'div','exchange-options');
    list.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    function openChoices(open) {
      if (open) assisted=true;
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
    function choose(index,validated=false,text='') {
      if (settled || stopped || !form.isConnected) return;
      pauseVoice();
      if (!allowed(index)) {
        missed=true;
        sfx.miss();
        notice.textContent='Autre intention · réessaie';
        return;
      }
      const result=scene.choose(index);
      if (!result) return;
      settled=true;
      if (!validated) for(const es of result.hits || [])hits.add(es);
      if (validated) self=true;
      else sfx.ok();
      const option=turn.options[index];
      const equivalent=text && choiceIndex(text,[option.es])<0;
      const label=validated ? ' exchange-model' : equivalent ? ' exchange-equivalent' : '';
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

    function compare() {
      notice.replaceChildren();
      add(notice,'span','','Formulation non reconnue.');
      const compare=button(notice,'exchange-self','Comparer',()=>{
        pauseVoice();
        assisted=true;
        notice.replaceChildren();
        add(notice,'b','','Mon intention');
        add(notice,'small','','Choisis un modèle équivalent pour valider toi-même, ou modifie ta réponse.');
        const intents=add(notice,'div','exchange-intents');
        turn.options.forEach((option,index)=>{
          if (allowed(index)) optionButton(intents,option,()=>choose(index,true));
        });
        openChoices(false);
        intents.querySelector('button')?.focus();
      });
      compare.setAttribute('aria-label','Comparer et valider moi-même');
    }
    field.oninput=()=>notice.replaceChildren();
    form.onsubmit=event=>{
      event.preventDefault();
      const text=field.value.trim();
      if (!text) return;
      pauseVoice();
      const index=matchIntent(turn,text);
      if (index<0) return compare();
      choose(index,false,text);
    };
    function bind(auto) {
      stopMic=voiceInput(mic,(text,candidates)=>{
        const index=matchIntent(turn,text,candidates);
        if (index<0 || !allowed(index)) {
          field.value=text;
          notice.replaceChildren();
          return false;
        }
        choose(index,false,text);
        return true;
      },'es',auto);
    }
    restoreMic=()=>{if (!mic.childElementCount && form.isConnected) bind(false)};
    bind(true);
  }
  show();
  return dispose;
}
