import { learningSettings, currentMix, mixes, intervals } from './learning-policy.js';

// Same nodes and handlers in Réglages and in the in-session sheet.
export function learningControls(st,save){
  const panel=document.querySelector('.learning-options');
  const fields=panel.querySelectorAll('[data-k]');
  const mix=panel.querySelector('#learning-mix');
  const undo=panel.querySelector('#learning-undo');
  const status=panel.querySelector('#learning-status');
  let previous;
  function render(){
    const s=learningSettings(st.settings);
    mix.value=currentMix(s);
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
    Object.assign(st.settings,values);
    if(save()===false){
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
    for(const el of document.querySelectorAll('.word-known,.known-note,.placement-note'))
      el.onlearningchange?.();
  }
  mix.onchange=()=>change(mixes[mix.value]);
  for(const field of fields)field.onchange=()=>{
    const v=field.type==='checkbox'?field.checked:/^\d+$/.test(field.value)?Number(field.value):field.value;
    change({[field.dataset.k]:v});
  };
  undo.onclick=()=>change(previous,'Modification annulée.',true);
  panel.querySelector('#learning-reset').onclick=()=>change(learningSettings(),'Réglages d’apprentissage rétablis. Tes acquis sont conservés.');
  return {render,clearUndo(){previous=null;status.textContent=''}};
}
