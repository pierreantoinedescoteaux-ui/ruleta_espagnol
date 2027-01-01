import { observeGrammar } from './grammar-memory.js';
import { grammarCorrection } from './grammar-evidence.js';
import { meaningLabel } from './word-building.js';
import { creditDialogueForm } from './flow-feedback.js';
import { applyParts, dialogueParts, showParts, observeMatches } from './answer-parts.js';
import { sentenceCards, observeSentence } from './sentence-memory.js';
import { promptGloss } from './prompt-gloss.js';
import { eyeButton, promptHelp } from './known.js';
import { formKey, previewKeys } from './verb-prep.js';
import { keyFor } from './stars.js';
import { acceptedAccent, compareAnswer, renderCorrection, sentenceVariant } from './correction.js';
import { hasVoice, speak, sfx } from './audio.js';
import { playAnswer } from './playback.js';
import { replyForms } from './phrase-variants.js';
import { choiceIndex, pauseVoice, answerControls, voiceInput } from './voice-input.js';
import { verbButton } from './verb-sheet.js';
import { TENSES, SUBJECTS } from './verbs.js';
import { observe as observeWord, resting } from './review.js';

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
// Speech recognition often drops punctuation. A leading "no" can
// reverse a fact when a pause or a question mark disappears. Let an
// explicit negative model stand, otherwise leave the turn for comparison.
function unclearNegative(input,variants){
  const said=input.trim();
  if(!/^no\s/iu.test(said) || said.endsWith('?'))return false;
  if(/^no\s+(?:no|gracias|por favor|todavía no|ya no)\b/iu.test(said))return false;
  const matched=variants.filter(model=>choiceIndex(said,[model])===0 || acceptedAccent(said,model));
  return matched.length>0 && matched.every(model=>/^(?:no,|¿no\s)/iu.test(model));
}

export function matchIntent(turn,text,candidates=[]) {
  if(turn.ambiguous && [text,...candidates].some(s=>turn.ambiguous.test(s.trim())))return -1;
  const labels=turn.options.map(replyForms);
  function matches(phrase){
    const exact=labels.map(variants=>choiceIndex(phrase,variants)>=0);
    return exact.some(Boolean) ? exact : labels.map(variants=>variants.some(model=>acceptedAccent(phrase,model)));
  }
  if([text,...candidates].some(s=>/^no\s/iu.test(s.trim()) &&
      labels.some(variants=>unclearNegative(s,variants))))return -1;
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

// Preview keys are shared by the entire scene. Seeing the word for a
// later reply does not expose the first one. Explicit lookups and labels
// still suppress the current answer, as does any aligned preview term.
function grammarHidden(st,model,hints,labels){
  if(labels.size)return false;
  if(!hints.size)return true;
  if([...hints].some(key=>key.startsWith('hint:')))return false;
  return !sentenceCards(st,model).some(card=>hints.has(keyFor(card)));
}
export function replyEvidence(st,turn,text,assisted,helped=new Set(),labels=new Set(),targets=[]) {
  if(!text)return;
  if(!assisted && !labels.has(turn.grammar?.inf))creditDialogueForm(st,turn.grammar,text);
  if(!assisted && turn.options){
    const index=matchIntent(turn,text);
    const option=turn.options[index];
    if(option && (turn.target==null || turn.target===index)){
      // Score the reviewed utterance actually supplied, including a valid
      // alternative that omits the grammatical form in the first model.
      const model=replyForms(option).find(es=>choiceIndex(text,[es])===0);
      if(model && grammarHidden(st,model,helped,labels))observeGrammar(st,model,text);
    }
    helped=sentenceVariant(st,option,text,null,helped);
  }
  return observeSentence(st,text,{kind:assisted?'guided':'context',helped,targets});
}

// A typed correction can preserve an unchanged word even if one other
// span was omitted. An ambiguous line, a revealed model or a blank answer
// cannot prove it. A verb cell needs the stricter, fully identified plan.
export function partialReply(st,turn,plan,text,guided,hints=new Set(),labels=new Set()){
  if(!text?.trim() || !plan)return;
  applyParts(st,plan,{dialogue:true,assisted:guided,helped:hints});
  if(guided || (!plan.clear && !plan.aligned))return;
  if(grammarHidden(st,plan.es,hints,labels))grammarCorrection(st,plan,text);
  if(plan.clear && !labels.has(turn.grammar?.inf))creditDialogueForm(st,turn.grammar,text);
  observeMatches(st,plan,text,{helped:hints,support:turn.options[plan.index]?.support});
}

// Show the words immediately. The full model remains optional so that the
// learner can still construct a reply without seeing the sentence first.
export function prepareDialogue(panel,scene,st,save,{rows,terms},practice,start) {
  const host=add(panel,'section','dialogue-prep');
  const head=add(host,'h2','','Avant le dialogue');
  head.tabIndex=-1;
  head.focus({preventScroll:true});
  const preview=previewKeys({rows,terms});
  function remember(flags){
    scene.resume={...scene.resume,...flags};
    scene.checkpoint?.(null,flags);
  }
  function study(){
    if(!scene.resume?.reviewed)remember({reviewed:true,assisted:true,prepared:true});
  }
  function begin(){
    if(!host.isConnected)return;
    window.speechSynthesis?.cancel();
    for(const term of terms)observeWord(st,term,'shown');
    remember({prepared:true,preview});
    if(!scene.checkpoint)save();
    host.remove();
    start();
  }
  function audio(parent,es){
    if(!hasVoice())return;
    const play=button(parent,'exchange-play','',()=>{pauseVoice();speak(es,st.settings.rate)});
    play.setAttribute('aria-label','Écouter · '+es);
    play.innerHTML='<svg width="22" height="22" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
  }
  const marks=[];
  function card(item,row){
    const es=item.es,fr=meaningLabel(item);
    const block=add(host,'div','prep-card');
    const copy=add(block,'button','prep-copy');
    copy.type='button';
    add(copy,'b','',es).lang='es';
    add(copy,'small','',fr);
    copy.setAttribute('aria-label','Définition · '+es+' · '+fr);
    if(row){
      copy.dataset.promptTerm='';
      copy.revealTerm=()=>({es,form:row,reading:{card:row.card,hint:{es:row.inf,fr:row.fr,pos:'Verbe'},
        lines:[fr,TENSES[row.tense].fr+' · '+SUBJECTS.filter(s=>s.f===row.person).map(s=>s.s).join(' / ')]}});
      block.append(verbButton(row.inf,row));
    }else{
      copy.dataset.studyTerm='';
      copy.meaning=item;
    }
    audio(block,es);
    const mark=eyeButton(st,save,item);
    block.append(mark);
    if(row)marks.push(mark);
  }
  let tense;
  for(const row of rows){
    if(tense!==row.tense){
      tense=row.tense;
      add(host,'h3','quiz-label',TENSES[tense].fr);
    }
    card(row.placement,row);
  }
  if(terms.length)add(host,'h3','quiz-label','Vocabulaire');
  for(const term of terms)card(term);
  if(rows.length){
    const examples=add(host,'details','prep-examples');
    add(examples,'summary','','Réponses possibles');
    examples.ontoggle=()=>{if(examples.open)study()};
    for(const {example:{es,fr,form}} of rows){
      const block=add(examples,'div','prep-card');
      const copy=add(block,'div','');
      const phrase=add(copy,'b','',es);
      phrase.lang='es';
      const i=[...es.matchAll(/\p{L}+/gu)].find(m=>es.slice(m.index,m.index+form.length).toLowerCase()===form &&
        !/\p{L}/u.test(es[m.index+form.length] || ''))?.index;
      if(i>=0){
        phrase.textContent=es.slice(0,i);
        add(phrase,'mark','',es.slice(i,i+form.length));
        phrase.append(es.slice(i+form.length));
      }
      add(copy,'small','',fr);
      audio(block,es);
    }
  }
  const footer=add(host,'footer','');
  if(rows.length){
    const pending=()=>rows.filter(row=>!resting(st,row.placement));
    const drill=button(footer,'quiz-back prep-practice','Pratiquer les verbes',()=>{
      const forms=pending();
      if(!forms.length)return;
      study();
      practice(forms,begin);
    });
    for(const mark of marks)mark.addEventListener('click',()=>{drill.hidden=!pending().length});
  }
  const go=button(footer,'quiz-next prep-finish prep-skip','Commencer le dialogue',begin);
  go.dataset.advance='off';
}

export function mountExchange(panel,scene,st,done,onMiss,onLeave,save) {
  const dialog=panel.closest('dialog');
  const root=add(panel,'div','exchange');
  const history=[];
  for(const {prompt,model} of scene.earlier || []){
    if(prompt)history.push([prompt,'exchange-prompt']);
    history.push([model,'exchange-mine']);
  }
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
  // On mobile the keyboard can shrink just the visual viewport, after the
  // browser's initial focus scroll. Only reposition the active answer row.
  function revealEntry(){
    const field=document.activeElement;
    if(!field?.matches('.exchange-input') || !root.contains(field) || !dialog?.open)return;
    const viewport=window.visualViewport;
    const bounds=dialog.getBoundingClientRect(), row=field.getBoundingClientRect();
    const top=Math.max(viewport?.offsetTop || 0,dialog.querySelector('header')?.getBoundingClientRect().bottom || bounds.top)+8;
    const bottom=Math.min(bounds.bottom,viewport?viewport.offsetTop+viewport.height:innerHeight)-8;
    if(row.bottom>bottom)dialog.scrollTop+=row.bottom-bottom;
    else if(row.top<top)dialog.scrollTop-=top-row.top;
  }
  window.addEventListener('resize',revealEntry);
  window.visualViewport?.addEventListener('resize',revealEntry);
  function dispose() {
    if (stopped) return;
    window.removeEventListener('resize',revealEntry);
    window.visualViewport?.removeEventListener('resize',revealEntry);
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
    if(line.note){
      const note=add(words,'details','exchange-local');
      add(note,'summary','',line.note[0]);
      add(note,'div','',line.note[1]);
      note.ontoggle=()=>{if(note.open && note.isConnected)pauseVoice()};
    }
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
    // Commit once with the final answer. The button only advances the UI,
    // so closing this screen cannot replay a finished turn or lose the win.
    const proceed=done(outcome,[...hits].filter(es=>!misses.has(es)),[...misses],attempted);
    const next=button(root,'exchange-next quiz-next',scene.length?'Voir le bilan':'Continuer',()=>{
      if (stopped) return;
      dispose();
      proceed();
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
      fold.ontoggle=()=>{
        if(!fold.open || !fold.isConnected)return;
        pauseVoice();
        if(turn?.recallFact && scene.turn===turn)markHelp();
      };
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
    const hints=new Set(scene.resume?.preview),labels=new Set();
    if(turn.grammar && hints.has(formKey(turn.grammar)))labels.add(turn.grammar.inf);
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
    field.onfocus=()=>requestAnimationFrame(revealEntry);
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
    answerControls(field,send,tools,{dialogue:true});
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
      if(open){resetNotice();openChoices(false);}
      exits.hidden=!open;
      leave.setAttribute('aria-expanded',String(open));
      if(open)exits.scrollIntoView({block:'nearest'});
    }
    const list=add(form,'div','exchange-options');
    list.hidden=true;
    toggle.setAttribute('aria-expanded','false');
    function openChoices(open) {
      if (open) {
        resetNotice();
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
      const option=turn.options[index];
      const variants=replyForms(option);
      const accented=text && choiceIndex(text,variants)<0 && variants.find(model=>acceptedAccent(text,model));
      const result=scene.choose(index,accented || text);
      if (!result) return;
      settled=true;
      if (corrected && !tried) recordMiss();
      else if (validated) self=true;
      else sfx.ok();
      const equivalent=text && choiceIndex(text,[option.es])<0;
      if(accented){
        markHelp();
        const plan=dialogueParts(turn,text,st);
        if(plan?.clear)applyParts(st,plan,{assisted:true,dialogue:true,helped:hints});
      }
      if(tried)markHelp();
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
      const lines=[[accented?{es:accented,fr:option.fr,note:option.note}:option,'exchange-mine'+label]];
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
      resetNotice();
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
    // Keep the draft editable. The timer only reveals choices. It can
    // never submit an answer, change a fact or start another recording.
    let pending,timeout;
    function resetNotice(){
      clearTimeout(timeout);
      pending=null;
      send.disabled=false;
      send.textContent='→';
      send.setAttribute('aria-label','Envoyer');
      send.classList.remove('exchange-compare');
      notice.replaceChildren();
    }
    function compare(message,spoken=false) {
      resetNotice();
      openChoices(false);
      const text=field.value.trim();
      const hint=exchangeHint(turn,text);
      add(notice,'span','',message || hint.message);
      // A rejected speech hypothesis stays a draft. Only an unambiguous
      // typed line can demonstrate the words that were already correct.
      const plan=!message && !spoken && !tried && dialogueParts(turn,text,st);
      const guided=helped;
      send.textContent='Comparer';
      send.classList.add('exchange-compare');
      send.setAttribute('aria-label','Comparer ma réponse');
      pending=()=>{
        if(stopped || settled || !form.isConnected || field.value.trim()!==text)return;
        pauseVoice();
        resetNotice();
        markHelp();
        send.disabled=true;
        observe(answers.map(o=>o.es));
        add(notice,'b','',answers.length===1?'Une réponse possible':'Quelle était ton intention ?');
        if(plan && (plan.clear || plan.aligned))showParts(notice,plan);
        const intents=add(notice,'div','exchange-intents');
        turn.options.forEach((option,index)=>{
          if(!allowed(index))return;
          const accept=()=>{
            if(stopped || settled || !intents.isConnected)return;
            if(!tried && plan?.index===index && (plan.clear || plan.aligned)){
              partialReply(st,turn,plan,text,guided,hints,labels);
              if(plan.changes.some(p=>p.review==='error' || p.review==='meaning'))recordMiss([]);
              save?.();
            }
            choose(index,true);
          };
          if(answers.length===1){
            const reference=add(intents,'div','exchange-reference');
            if(plan?.aligned && plan.index===index && plan.changes.length===1)
              renderCorrection(reference,text,plan.es,false,plan);
            else add(reference,'span','',option.es).lang='es';
            add(reference,'small','',option.fr);
            button(intents,'exchange-continue','Continuer',accept);
          }else optionButton(intents,option,accept);
        });
        add(notice,'small','','Tu peux aussi modifier ta réponse.');
        intents.querySelector('button')?.focus({preventScroll:true});
        intents.scrollIntoView({block:'nearest'});
      };
      timeout=setTimeout(()=>pending?.(),Math.max(2,st.settings.advanceSeconds || 3)*1000);
    }
    field.oninput=resetNotice;
    form.onsubmit=event=>{
      event.preventDefault();
      if(pending)return pending();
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
