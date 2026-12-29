import { scoreDetails } from './bilan.js';
import { wordCue, showGap, progressiveHint } from './word-cue.js';
import { placementPlan, placementFocus } from './placement-plan.js';
import { allows, feedbackExample } from './group-practice.js';
import { needsArticle } from './review.js';
import { targetLabel } from './target-kind.js';
import { playAnswer } from './playback.js';
import { observeRecall, repairButton } from './recall.js';
import { contextNotice, renderCorrection, recallResult } from './correction.js';
import { quickWord, voiceChoices, voiceInput } from './voice-input.js';

function add(parent,tag,text,cls=''){
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=text;
  parent.append(node);
  return node;
}
function button(parent,text,action,cls='quiz-back'){
  const b=add(parent,'button',text,cls);
  b.type='button';
  b.onclick=action;
  return b;
}
const labels={context:contextNotice,right:'Sans aide',help:'Avec aide',recognized:'Reconnu parmi les choix',miss:'À revoir'};

export function mountPlacement({dialog,body},pack,st,save,progress,onPractice,shown){
  const plan=placementPlan(pack,st,progress);
  const bar=add(dialog,'progress','');
  bar.setAttribute('aria-label','Fiches du test');
  body.before(bar);
  let stop,assisted;
  dialog.addEventListener('studyhelp',()=>{
    assisted=true;
    const clue=body.querySelector('.recall-hint:empty');
    if(clue)clue.textContent='Dictionnaire consulté · Avec aide';
  });
  function heading(label,title){
    stop?.();
    window.speechSynthesis?.cancel();
    body.replaceChildren();
    bar.max=plan.size || 1;
    bar.value=plan.completed;
    add(body,'div',label,'quiz-label');
    const h=add(body,'h2',title);
    h.tabIndex=-1;
    h.focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function question(){
    const card=plan.current;
    if(!card)return recap();
    const cue=wordCue(card);
    heading(pack.title+' · '+(plan.completed+1)+' / '+plan.size,cue.prompt);
    showGap(body,cue);
    const form=add(body,'form','');
    assisted=shown===card;
    const instruction=cue.gap?'Mot ou phrase entière':targetLabel(card)+' en espagnol'+(needsArticle(card)?' avec l’article':'');
    if(needsArticle(card))add(form,'p','Avec l’article','article-note');
    const field=add(form,'input','');
    field.lang='es';
    field.autocomplete='off';
    field.autocapitalize='off';
    field.spellcheck=false;
    field.setAttribute('autocorrect','off');
    field.placeholder=cue.gap?instruction:'Dis ou écris en espagnol';
    field.setAttribute('aria-label',instruction);
    const clue=add(form,'div',assisted?'Réponse déjà montrée en pratique.':'','recall-hint');
    clue.setAttribute('role','status');
    const submit=add(form,'button','Vérifier','quiz-next');
    submit.type='submit';
    form.onsubmit=event=>{
      event.preventDefault();
      if(field.value.trim())finish(field.value.trim());
    };
    stop=voiceInput(form,text=>finish(text,{spoken:true}),'es',true,
      {quick:cue.gap?undefined:quickWord(card.es),targets:cue.targets});
    const tools=add(form,'div','','recall-actions');
    const hint=button(tools,'Indice',null,'');
    const options=plan.choices();
    progressiveHint(hint,clue,card.es,()=>{assisted=true},options.length?()=>{
      stop();
      form.replaceChildren();
      const choices=add(form,'div','','quiz-choices');
      for(const option of options){
        button(choices,option,()=>finish(option,{choice:true}),'').lang='es';
      }
      stop=voiceChoices(form,choices.children,'es',true,card.es,cue);
      button(form,'Je ne sais pas',()=>finish(''));
      choices.firstChild.focus({preventScroll:true});
    }:null);
    button(tools,'Je ne sais pas',()=>finish(''),'');
    const nav=add(body,'div','','placement-nav');
    button(nav,'Passer',()=>{plan.skip();question()});
    button(nav,'Bilan',recap);

    function finish(text,options={}){
      if(!dialog.open || !form.isConnected)return false;
      const result=plan.answer(card,text,{assisted,...options});
      if(!result){
        if(options.spoken)field.value=text;
        else clue.textContent='Une autre réponse est possible. Essaie un autre mot ou passe la fiche.';
        return false;
      }
      stop?.();
      const sample=!cue.full && feedbackExample(st,card);
      observeRecall(st,card,cue.full || card.es,card.example && card.translation && sample?.example,
        result==='right'?text:'');
      save();
      bar.max=plan.size;
      bar.value=plan.completed;
      nav.remove();
      form.remove();
      const feedback=add(body,'section','','quiz-panel'+(result==='right'?'':' revise'));
      feedback.setAttribute('role','status');
      if(result!=='amber')add(feedback,'b',labels[result]);
      if(result==='context')renderCorrection(feedback,text,cue.full || card.es);
      else if(result==='amber')renderCorrection(feedback,text,recallResult(text,card).expected,true);
      else if(result==='miss' && text)renderCorrection(feedback,text,card.es);
      else if(!cue.gap)add(feedback,'strong',card.es,'target').lang='es';
      if(cue.full){
        if(result==='context')body.querySelector('.word-gap').remove();
        else body.querySelector('.word-gap').textContent=cue.full;
      }else if(card.example && card.translation){
        add(feedback,'p',sample.example).lang='es';
        add(feedback,'p',sample.translation);
      }
      playAnswer(cue.full || card.es);
      const go=button(body,plan.current?'Continuer':'Voir le bilan',question,'quiz-next');
      go.dataset.advance='normal';
      go.focus({preventScroll:true});
      if(plan.current)button(body,'Bilan',recap);
      dialog.scrollTop=0;
      return true;
    }
  }
  function recap(){
    const {known,weak,untested,context,corrected,pending,results}=plan.summary();
    heading(pack.title+' · Bilan',results.size?known.length+' / '+results.size+' sans aide':'Test en attente');
    if(results.size)scoreDetails(body.querySelector('h2'),weak.concat(context,corrected));
    bar.hidden=true;
    const note=results.size?'Tes réponses sont enregistrées. Les niveaux se valident en pratique.':'Aucune réponse enregistrée dans ce test.';
    add(body,'p',note,'article-note');
    function list(title,items,key){
      const block=add(body,'details','','placement-list '+key);
      add(block,'summary',title+' · '+items.length);
      for(const card of items){
        const row=add(block,'div',wordCue(card).prompt,'recap');
        if(results.has(card)){
          add(row,'b',wordCue(card).full || card.es).lang='es';
          if(key==='weak')add(row,'small',labels[results.get(card)]);
        }
      }
    }
    list('Acquis',known,'known');
    if(corrected.length)list('Acceptés avec correction',corrected,'corrected');
    list('Fragiles',weak,'weak');
    if(plan.repairs.size)repairButton(body,st,save,plan.repairs);
    list('Non testés',untested,'untested');
    if(pending.length<weak.length+untested.length)
      add(body,'small','Les mots déjà rappelés attendent leur prochaine révision.');
    function practise(mode,selection){
      dialog.close();
      onPractice(mode,selection);
    }
    if(pending.length)button(body,'Travailler le reste · '+pending.length,()=>{
      practise('mix',placementFocus(pack,pending,st));
    },'quiz-next');
    const phrases=!pack.rows || allows(pack,plan.cards,'full');
    const advanced=phrases?'Phrase entière':'De mémoire';
    button(body,(pack.practiceItems?'Continuer · ':'Libre · ')+advanced,()=>{
      if(!pack.practiceItems){
        progress.choose(0);
        save();
      }
      practise(phrases?'full':'recall');
    },pending.length?'quiz-back':'quiz-next');
    function restart(rest){
      shown=null;
      bar.hidden=false;
      plan.restart(rest);
      question();
    }
    if(untested.length && results.size)button(body,'Tester les autres',()=>restart(true));
    button(body,'Refaire le test',()=>restart(false));
  }
  dialog.addEventListener('close',()=>{
    stop?.();
    document.dispatchEvent(new Event('reviewchange'));
  });
  dialog.showModal();
  question();
  return dialog;
}
