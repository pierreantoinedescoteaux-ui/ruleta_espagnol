import { learningSettings, currentMix, mixes, intervals, paceBounds, paceSteps, canOfferGrammarBonus } from './learning-policy.js';

// Same nodes and handlers in Réglages and in the in-session sheet.
export function learningControls(st,save){
  const panel=document.querySelector('.learning-options');
  const fields=panel.querySelectorAll('[data-k]');
  const mix=panel.querySelector('#learning-mix');
  const undo=panel.querySelector('#learning-undo');
  const status=panel.querySelector('#learning-status');
  const low=panel.querySelector('#pace-low'),high=panel.querySelector('#pace-high');
  const band=panel.querySelector('[data-k=paceBand]');
  const presets=new Set([...band.options].map(option=>option.value));
  const custom=panel.querySelector('#pace-custom');
  for(const n of paceSteps){
    if(n<paceSteps.at(-1))low.add(new Option(n+' %',n));
    if(n>paceSteps[0])high.add(new Option(n+' %',n));
  }
  function renderPace({paceBand,grammarSupport}){
    const [lo,hi]=paceBounds(paceBand);
    const manual=paceBand==='off';
    panel.querySelector('#pace-limits').hidden=manual;
    custom.hidden=presets.has(paceBand);
    custom.value=custom.hidden?'':paceBand;
    custom.textContent=custom.hidden?'':lo+'–'+hi+' %';
    low.value=String(lo);
    high.value=String(hi);
    for(const option of low.options)option.disabled=Number(option.value)>=hi;
    for(const option of high.options)option.disabled=Number(option.value)<=lo;
    panel.querySelector('#pace-preview').textContent=manual ?
      'Le rythme reste fixe. Une révision peut toujours être proposée.' :
      'De '+lo+' à '+hi+' % de réussite, le rythme reste stable. En dessous, un nouvel échec peut le ralentir. Au-dessus, plus de mots à découvrir.';
    const description={
      auto:manual?'Après les premiers choix, complète les phrases de mémoire.':
        'Selon tes réponses, tu passes des choix au rappel, puis à des phrases plus longues.',
      guided:'Commence chaque phrase avec des choix.',
      recall:'Commence sans choix. Tu peux demander de l’aide.'
    };
    const directOnly=!canOfferGrammarBonus({paceBand,grammarSupport});
    panel.querySelector('[data-k=grammarBonus]').closest('label').hidden=directOnly;
    panel.querySelector('#grammar-preview').textContent=description[grammarSupport]+
      (directOnly?' Les mini-dialogues se lancent à la demande.':'');
  }
  let previous;
  function render(){
    const s=learningSettings(st.settings);
    mix.value=currentMix(s);
    renderPace(s);
    for(const field of fields){
      const v=s[field.dataset.k];
      if(field.type==='checkbox')field.checked=v;
      else field.value=String(v);
      if(field.dataset.k==='masteredDays')field.closest('label').hidden=s.pauseMastered;
    }
    const limit=['Place aux nouveautés','1 mot difficile sur 4','2 mots difficiles sur 4'][s.repairSlots];
    panel.querySelector('#mix-description').textContent=limit+' · '+s.reviewShare+' % de révision en parcours guidé. Pause après '+s.parkAfter+(s.parkAfter===1?' échec.':' échecs.');
    panel.querySelector('#spacing-preview').textContent=intervals[s.spacing].join(' → ')+' jours. Puis le dernier délai se répète.';
    undo.hidden=!previous;
  }
  function change(values,message='',restore=false){
    const before=learningSettings(st.settings);
    Object.assign(st.settings,learningSettings({...before,...values}));
    if(save({staged:true})===false){
      Object.assign(st.settings,before);
      status.textContent='Enregistrement impossible. Réglages conservés.';
      render();
      return;
    }
    const quick=panel.closest('#quick-settings');
    if(quick)quick.dataset.learningChanged='true';
    previous=restore?null:before;
    status.textContent=message;
    render();
    for(const preview of document.querySelectorAll('.pass-preview'))
      preview.dispatchEvent(new Event('recall-settings'));
    for(const el of document.querySelectorAll('.word-known,.word-difficult,.known-note,.placement-note'))
      el.onlearningchange?.();
  }
  mix.onchange=()=>change(mixes[mix.value]);
  low.onchange=high.onchange=()=>change({paceBand:low.value+'-'+high.value});
  for(const field of fields)field.onchange=()=>{
    const v=field.type==='checkbox'?field.checked:/^\d+$/.test(field.value)?Number(field.value):field.value;
    change({[field.dataset.k]:v});
  };
  undo.onclick=()=>change(previous,'Modification annulée.',true);
  panel.querySelector('#learning-reset').onclick=()=>change(learningSettings(),'Réglages d’apprentissage rétablis. Tes acquis sont conservés.');
  return {render,clearUndo(){previous=null;status.textContent=''}};
}
