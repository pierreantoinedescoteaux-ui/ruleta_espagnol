import {showReplacement} from './correction.js';
import {shuffled} from './rule-engine.js';
import {answerControls, voiceInput,pauseVoice} from './voice-input.js';
import {transferPath} from './transfer-path.js';

// This is the single entry point for the reviewed offline bundle.
import situations from './stage-situations.js';
import {read} from '../checker/read.js';

// One disposable worker per practice dialog. Older browsers use the same
// checker directly. No learner content leaves this browser.
function startReader(dialog){
  let worker;
  try{worker=new Worker(new URL('./transfer-worker.js',import.meta.url),{type:'module'})}
  catch{return}
  let pending;
  function dispose(){
    worker?.terminate();
    worker=null;
    pending?.(null);
  }
  dialog.addEventListener('close',dispose,{once:true});
  worker.onerror=dispose;
  worker.onmessageerror=dispose;
  worker.onmessage=e=>pending?.(e.data);
  return (turn,text,help)=>{
    if(!worker)return;
    return new Promise(resolve=>{
      const timeout=setTimeout(dispose,20000);
      pending=value=>{clearTimeout(timeout);pending=null;resolve(value)};
      try{worker.postMessage({turn,text,help})}catch{dispose()}
    });
  };
}
const readers=new WeakMap();

const pathWithReader=transferPath({...situations,read});
export const practice={
  ...pathWithReader,
  next:st=>pathWithReader.next(st) || {handoff:true,name:'Conversation guidée'}
};

export function practiceTurn(st,save,{clear,body,add,button,listen,help,hub},path=practice){
  const turn=path.next(st);
  if(!turn)return hub();
  if(turn.handoff){
    body.closest('dialog')?.close();
    document.dispatchEvent(new Event('continue-dialogue'));
    return;
  }
  const {item,tests}=turn;
  const dialog=body.closest('dialog');
  if(dialog && path===practice && !readers.has(dialog))readers.set(dialog,startReader(dialog));
  const understand=turn.task==='understand';
  const options=turn.choices || item?.choices;
  const lang=understand?'fr':'es';
  const aided=new Set(turn.supplied);
  if(turn.teach || turn.introduce)aided.add(turn.key);
  let done=false;
  clear(turn.topic || 'En contexte');
  const kind={ask:'Pose la question',understand:'Compréhension',complete:'Complète',choose:'Choisis',reply:'À toi de répondre'};
  const caption=turn.repair?'À reprendre':turn.shortcut?'Probablement facile · à vérifier':
    turn.teach?'Le principe':item?'De mémoire':turn.held?'En rappel':
    (kind[turn.task]||'À toi de répondre')+' · '+turn.position+'/'+turn.length;
  add(body,'div',caption,'quiz-label');
  if(turn.first && turn.setting)add(body,'p',turn.setting,'rule-caption');
  function bubble(host,text,side,lang='es'){
    const line=add(host,'div',text,'chat-bubble '+side);
    line.lang=lang;
    return line;
  }
  function react(host,t){
    const reply=t.react;
    if(!reply?.es)return;
    const bubbleEl=bubble(host,reply.es,'reaction');
    if(reply.fr){
      const translation=add(bubbleEl,'details','','reaction-fr');
      add(translation,'summary','Traduction').lang='fr';
      add(translation,'span',reply.fr).lang='fr';
    }
  }
  if(turn.lines?.length){
    const thread=add(body,'section','','chat-history');
    thread.setAttribute('aria-label','Échanges précédents');
    thread.tabIndex=0;
    for(const row of turn.lines){
      bubble(thread,row.turn.ask,'earlier');
      if(row.text)bubble(thread,row.text,'mine',row.turn.task==='understand'?'fr':'es');
      if(row.met)react(thread,row.turn);
    }
    thread.scrollTop=thread.scrollHeight;
  }
  if(item)add(body,'h2',turn.name,'rule-question');
  if(turn.teach || turn.introduce)add(body,'p',turn.rule,'rule-boundary');
  if(!st.settings.transferStep){
    const field=document.querySelector('select[data-k="transferFrom"]');
    if(field){
      const label=add(body,'label','Raccourcis linguistiques','transfer-language');
      const select=field.cloneNode(true);
      select.removeAttribute('data-k');
      select.removeAttribute('id');
      select.value=st.settings.transferFrom || 'none';
      label.append(select);
      select.onchange=()=>{
        field.value=select.value;
        field.dispatchEvent(new Event('change',{bubbles:true}));
        select.value=st.settings.transferFrom;
      };
    }
  }
  if(item?.base){
    const base=add(body,'p','','rule-base');
    add(base,'b',item.base).lang=turn.lang||'es';
    if(turn.key==='mente' && /o$/.test(item.base) && turn.teach)base.append(' → '+item.base.slice(0,-1)+'a');
  }
  add(body,'h2',item?.prompt || turn.ask,item?'rule-question partner':'rule-question partner chat-bubble').lang='es';
  if(!item && !understand){
    const more=add(body,'details','','transfer-translation');
    add(more,'summary','Traduction');
    add(more,'span',turn.askFr);
  }
  add(body,'p',item?.fr || turn.cue,'rule-cue');
  if(turn.prompt)add(body,'b',turn.prompt).lang='es';
  const work=add(body,'div','','rule-work');
  const form=add(work,'form','','rule-form');
  const input=add(form,'input');
  input.lang='es';
  input.maxLength=350;
  input.placeholder=item?'Complète en espagnol':'Ta réponse en espagnol';
  input.setAttribute('aria-label',input.placeholder);
  input.autocomplete='off';
  input.spellcheck=false;
  const send=button(form,'Vérifier','rule-check',null);
  send.type='submit';
  send.setAttribute('aria-label','Vérifier');
  const tools=add(work,'div','','rule-tools');
  answerControls(input,send,tools);
  const showHelp=()=>tests.forEach(k=>aided.add(k));
  help(()=>{explicitHelp=true;showHelp()});
  let explicitHelp=false;
  const showChoices=()=>{
    if(done)return;
    showHelp();
    stop?.();
    form.remove();
    choices?.remove();
    const list=add(work,'div','','quiz-choices');
    for(const word of shuffled(options)){
      button(list,word,'',()=>finish(word,false)).lang=lang;
    }
    work.prepend(list);
    // Focus the group so the first option does not look preselected.
    list.setAttribute('role','group');
    list.setAttribute('aria-label',understand?turn.cue:'Choix de réponse');
    list.tabIndex=-1;
    list.focus({preventScroll:true});
  };
  const choices=options?.length ? button(tools,'Voir les choix','quiz-back',showChoices):null;
  if(!turn.teach && !turn.introduce && !choices)button(tools,'Indice','quiz-back',e=>{
    e.currentTarget.remove();
    pauseVoice();
    // Only the decision explained by this hint is assisted.
    aided.add(turn.key);
    add(work,'p',turn.rule,'rule-boundary');
  });
  button(tools,'Voir la réponse','quiz-back',()=>{showHelp();finish(turn.model,true)});
  const voice=add(form,'div','','rule-voice');
  const stop=turn.choices?null:voiceInput(voice,text=>{
    if(done)return false;
    input.value=text;
    return false;
  },'es',!(choices && st.settings.grammarSupport==='guided'));
  listen(stop);
  if(choices && (turn.choices || st.settings.grammarSupport==='guided' || turn.repair && st.settings.grammarSupport!=='recall'))showChoices();
  form.onsubmit=e=>{e.preventDefault();if(input.value.trim())finish(input.value.trim(),false)};
  let retry=false;
  async function finish(text,reveal){
    if(done)return;
    done=true;
    stop?.();
    const waiting=!item && readers.get(dialog)?.(turn,text,[...aided]);
    let checked;
    if(waiting){
      input.readOnly=true;
      work.inert=true;
      const progress=add(work,'small','Vérification…','rule-caption');
      progress.setAttribute('role','status');
      checked=await waiting;
      if(!dialog.open || !work.isConnected)return;
      progress.remove();
      input.readOnly=false;
      work.inert=false;
    }
    const r=path.submit(st,turn,text,[...aided],undefined,checked,reveal);
    if(!r){hub();return}
    if(r.partial && !retry){
      retry=true;
      const missing=r.facts.filter(f=>!f.said && f.right).map(f=>f.right);
      const note=add(work,'div','Il manque une partie.','rule-boundary');
      form.before(note);
      note.id='transfer-missing';
      input.setAttribute('aria-describedby',note.id);
      // Highlight the French meaning first, preserving an unaided retry.
      const cue=missing.some(w=>w.endsWith('mente')) &&
        turn.required?.find(w=>/ment$/i.test(w) && turn.cue.toLowerCase().includes(w.toLowerCase()));
      if(cue)add(note,'b',' Ajoute « '+cue+' ».');
      if(missing.length){
        // The learner can try again without seeing the Spanish solution.
        // Revealing it guides just the indicated skill on a single-skill turn.
        const clue=button(note,'Voir ce qui manque','quiz-back',()=>{
          if(turn.verbs?.length && tests.every(k=>k.startsWith('ending-'))){
            const helped=turn.verbs.filter(v=>tests.includes(v.skill) && missing.includes(v.form));
            for(const v of helped)aided.add(v.skill);
          }else showHelp();
          const hint=add(note,'b',' « '+missing.join(' · ')+' »');
          hint.lang='es';
          clue.remove();
          input.focus();
        });
      }else note.append(' Relis la consigne en français.');
      note.setAttribute('role','status');
      done=false;
      input.focus();
      note.scrollIntoView({block:'nearest'});
      return;
    }
    help(null);
    save();
    work.replaceChildren();
    const summary=add(work,'section','','rule-model transfer-result');
    summary.setAttribute('aria-live','polite');
    const miss=Object.values(r.skills).includes('miss');
    const avoided=Object.values(r.skills).includes('other');
    const check=Object.values(r.skills).includes('check');
    const title=reveal?'Un exemple':r.partial?'Réponse incomplète · sans note':r.message==='changed'?'Le sens a changé':
      r.message==='unknown'?'À vérifier · sans note':miss || r.errors.length?'Le point à revoir':
      avoided?'Bien dit autrement':check?'Sens compris · à vérifier':
      understand && !explicitHelp?'Bien compris !':
      r.help.length?'Bien joué avec aide':'Bien joué !';
    add(summary,'b',title);
    if(!reveal && !item){
      bubble(work,text,'mine',lang);
      if(r.message==='met')react(work,turn);
      work.append(summary);
    }else if(!reveal && !r.errors.some(e=>e.said===text))add(summary,'span',text).lang=lang;
    if(understand)add(summary,'span',turn.askFr);
    for(const fact of [...(r.message==='unknown'?[]:r.facts),...r.errors,...r.notes.filter(x=>x && typeof x==='object')]){
      if(fact.right && fact.said && fact.right!==fact.said && r.errors.includes(fact))showReplacement(summary,fact.said,fact.right);
      else if(fact.right)add(summary,'b',(fact.said?fact.said+' → ':'')+fact.right).lang=lang;
      else if(fact.said && r.facts.includes(fact))add(summary,'b','Sens à vérifier · '+fact.said);
      if(fact.why)add(summary,'span',fact.why);
    }
    for(const note of r.notes)if(typeof note==='string')add(summary,'span',note);
    if(turn.explanation)add(summary,'span',turn.explanation);
    if(reveal || r.message!=='met' || miss || avoided || item || turn.task==='complete'){
      if((reveal || text!==turn.model) && !r.errors.some(e=>e.right===turn.model))
        add(summary,'b',turn.model).lang=lang;
    }
    if(reveal || miss && !r.errors.some(e=>e.why))add(summary,'span',turn.rule);
    const next=path.next(st);
    const go=button(work,next?.handoff?'Continuer en dialogue':next?'Continuer':'Toutes les règles','quiz-next',()=>practiceTurn(st,save,{clear,body,add,button,listen,help,hub},path));
    if(reveal || r.errors.length || miss || check || r.message!=='met' || r.notes.length || turn.explanation)
      go.dataset.advance='off';
    go.focus({preventScroll:true});
    if(r.errors.length || r.message!=='met'){
      summary.scrollIntoView({block:'nearest'});
    }else go.scrollIntoView({block:'nearest'});
  }
}
