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

export function practiceDeck(tense, irregular) {
  const pool=focusPool(tense,irregular);
  if(!pool.length) throw new RangeError('No matching verbs');
  const take = list => list.splice(Math.floor(Math.random()*list.length),1)[0];
  const people=[0,1,2,3,4];
  return {
    len:5, requeue(){},
    next(){
      if(!people.length)return null;
      const v=take(pool), f=take(people);
      return {v,tense,subject:take(SUBJECTS.filter(p=>p.f===f)),key:itemKey(v.inf,tense,f)};
    }
  };
}

export function openDrill(st, start) {
  const dialog=document.getElementById('drill');
  const weak=weakItems(st).find(item=>Object.hasOwn(focus,item.tense));
  let tense=weak?.tense || 'pres';
  let irregular=!!weak && focusPool(tense,true).some(v=>v.inf===weak.inf);
  dialog.innerHTML = `<form method="dialog"><button aria-label="Fermer">×</button></form>
    <small>ROULETTE · 5 TOURS</small><h2>Choisir un temps</h2>
    <p class="advice"></p><div class="time-picks"></div>
    <div class="families"><button>Réguliers</button><button>Irréguliers</button></div>
    <article aria-live="polite"></article><button class="big go">Lancer la ronde</button>`;
  const get = sel=>dialog.querySelector(sel);
  get('.advice').textContent=weak ? 'À revoir selon tes erreurs · '+focus[tense][0]+' avec '+weak.inf : 'Essaie un nouveau temps sans attendre de débloquer une étape.';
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
      <p>${cue}</p><details><summary>Les cinq formes</summary>
      ${['yo','tú','él / usted','nosotros','ellos / ustedes'].map((p,i)=>'<div lang="es">'+p+' · <b>'+forms[i]+'</b></div>').join('')}</details>`;
  }
  get('.go').onclick=()=>{dialog.close();start({tense,irregular})};
  draw();
  dialog.showModal();
}
