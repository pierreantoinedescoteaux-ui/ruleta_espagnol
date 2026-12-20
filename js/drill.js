import { verbButton } from './verb-sheet.js';
import { VERBS, SUBJECTS } from './verbs.js';
import { conjugate, regular } from './conjugate.js';
import { weakItems, itemKey } from './store.js';

export const focus = {
  pres:['Présent','Pour « je », remplace -ar, -er ou -ir par -o.','hablar','je parle'],
  pret:['Passé terminé','Pour « je », ajoute -é au radical des verbes en -ar, ou -í pour -er et -ir.','hablar','j’ai parlé'],
  irA:['Futur proche','Conjugue ir au présent et garde a devant l’infinitif.','comer','je vais manger'],
  cond:['Conditionnel','Ajoute -ía, -ías, -ía, -íamos ou -ían à l’infinitif. Les verbes comme tener utilisent le radical du futur.','viajar','je voyagerais'],
  fut:['Futur simple','Garde l’infinitif et ajoute -é, -ás, -á, -emos ou -án.','vivir','je vivrai'],
};

export function focusPool(tense, irregular) {
  return VERBS.filter(v => {
    const basic = regular(v,tense);
    return conjugate(v,tense).some((x,i)=>x!==basic[i]) === irregular;
  });
}

export function practiceDeck(tense, irregular, target) {
  const pool=focusPool(tense,irregular);
  if(!pool.length) throw new RangeError('No matching verbs');
  const take = list => list.splice(Math.floor(Math.random()*list.length),1)[0];
  // Assign the most constrained subjects first. Only three present-tense
  // verbs have irregular nosotros forms in the current inventory.
  const slots=[0,1,2,3,4].map(f=>({
    f, choices:pool.filter(v=>!irregular || conjugate(v,tense)[f]!==regular(v,tense)[f])
  })).sort((a,b)=>a.choices.length-b.choices.length);
  const used=new Set();
  const planned=slots.find(s=>s.f===target?.f && s.choices.some(v=>v.inf===target.inf));
  if(planned) slots.unshift(...slots.splice(slots.indexOf(planned),1));
  const cards=slots.map(({f,choices},i)=>{
    const v=(!i && planned) ? choices.find(v=>v.inf===target.inf) : take(choices.filter(v=>!used.has(v)));
    used.add(v);
    return {v,tense,subject:take(SUBJECTS.filter(p=>p.f===f)),key:itemKey(v.inf,tense,f)};
  });
  return {len:cards.length, requeue(){}, next:()=>cards.length ? take(cards) : null};
}

export function openDrill(st, start, preset) {
  const dialog=document.getElementById('drill');
  const weak=weakItems(st).find(item=>Object.hasOwn(focus,item.tense));
  let tense=preset ? preset.tense || 'pres' : weak?.tense || 'pres';
  let irregular=preset ? preset.irregular : !!weak && focusPool(tense,true).some(v=>v.inf===weak.inf);
  dialog.innerHTML = `<form method="dialog"><button aria-label="Fermer">×</button></form>
    <small>ROULETTE · 5 TOURS</small><h2>Choisir un temps</h2>
    <p class="advice"></p><div class="time-picks"></div>
    <div class="families"><button>Réguliers</button><button>Irréguliers</button></div>
    <article aria-live="polite"></article><button class="big go">Lancer la ronde</button>`;
  const get = sel=>dialog.querySelector(sel);
  get('.advice').textContent=!preset && weak ? 'À revoir selon tes erreurs · '+focus[tense][0]+' avec '+weak.inf : 'Essaie un nouveau temps sans attendre de débloquer une étape.';
  for(const [key,[label]] of Object.entries(focus)) {
    const button=document.createElement('button');
    button.textContent=label;
    button.onclick=()=>{tense=key;irregular=false;draw()};
    button.dataset.tense=key;
    get('.time-picks').append(button);
  }
  const family=dialog.querySelectorAll('.families button');
  family.forEach((b,i)=>b.onclick=()=>{irregular=!!i;draw()});
  function draw(){
    dialog.querySelectorAll('[data-tense]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tense===tense));
    family[1].hidden=tense==='irA';
    family.forEach((b,i)=>b.setAttribute('aria-pressed',!!i===irregular));
    const [,tip,inf,meaning]=focus[tense];
    const pool=focusPool(tense,irregular);
    const v=irregular ? pool.find(x=>weak?.inf===x.inf) || pool[0] : VERBS.find(x=>x.inf===inf);
    const forms=conjugate(v,tense);
    const cue=irregular ? 'Observe les formes de '+v.inf+' ('+v.fr+'). Compare la première personne avec les autres.' : tip;
    get('article').innerHTML=`<strong>${v.inf} → ${forms[0]}</strong> ${irregular?'':'· '+meaning}
      <p>${cue}</p>`;
    get('article').append(verbButton(v.inf,{tense,label:'Conjugaison'}));
  }
  get('.go').onclick=()=>{dialog.close();start({tense,irregular,target:weak?.tense===tense ? weak : undefined})};
  draw();
  dialog.showModal();
}
