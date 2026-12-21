import { verbButton, verbPage } from './verb-sheet.js';
import { SUBJECTS } from './verbs.js';
import { roster,catalogVerbs } from './verb-roster.js';
import { conjugate, family } from './conjugate.js';
import { weakItems, itemKey } from './store.js';

export const focus = {
  pres:['Présent','Pour « je », remplace -ar, -er ou -ir par -o.','hablar','je parle'],
  pret:['Passé terminé','Pour « je », ajoute -é au radical des verbes en -ar, ou -í pour -er et -ir.','hablar','j’ai parlé'],
  irA:['Futur proche','Conjugue ir au présent et garde a devant l’infinitif.','comer','je vais manger'],
  cond:['Conditionnel','Ajoute -ía, -ías, -ía, -íamos ou -ían à l’infinitif. Les verbes comme tener utilisent le radical du futur.','viajar','je voyagerais'],
  fut:['Futur simple','Garde l’infinitif et ajoute -é, -ás, -á, -emos ou -án.','vivir','je vivrai'],
};

// Share the tense-specific classification with the table. A spelling like
// « llegué » still belongs to a regular verb, and can be targeted for review.
const patterns = new Map();
function pattern(v, tense) {
  const key = v.inf+'|'+tense;
  if (!patterns.has(key)) {
    const page = verbPage(v.inf,tense);
    patterns.set(key, {irregular:page.pattern==='Irrégulier', variants:page.rows.map(r=>r.kind==='variant')});
  }
  return patterns.get(key);
}

// A focused drill has its own family filters. The roulette's 20/40
// and notebook-only settings must not hide a relevant missed form.
const drillVerbs = st => st ? [...roster(st).all.values()] : catalogVerbs;

function select(verbs, tense, irregular, ending='all') {
  return verbs.filter(v => (ending==='all' || family(v)===ending) && pattern(v,tense).irregular===irregular);
}

export function focusPool(tense, irregular, ending='all', st) {
  return select(drillVerbs(st),tense,irregular,ending);
}

function available(v, tense, f) {
  const {irregular,variants} = pattern(v,tense);
  return !irregular || variants[f];
}

export function practiceDeck(tense, irregular, target, ending='all', st) {
  const pool=focusPool(tense,irregular,ending,st);
  const take = list => list.splice(Math.floor(Math.random()*list.length),1)[0];
  // Reserve the requested form first, then the least flexible subjects.
  // A small family can reuse a verb, but never the same scored form.
  const slots=[0,1,2,3,4].map(f=>({
    // Keep the unfiltered regular drill on its original model endings.
    // Spelling changes are included for explicit families or a missed form.
    f, choices:pool.filter(v=>available(v,tense,f) && (irregular || ending!=='all' ||
      !pattern(v,tense).variants[f] || (target?.inf===v.inf && target.f===f)))
  })).sort((a,b)=>a.choices.length-b.choices.length);
  const planned=slots.find(s=>s.f===target?.f && s.choices.some(v=>v.inf===target.inf));
  if(planned) slots.unshift(...slots.splice(slots.indexOf(planned),1));
  const cards=[];
  const used=new Set();
  function add(v,f) {
    used.add(v);
    cards.push({v,tense,subject:take(SUBJECTS.filter(p=>p.f===f)),key:itemKey(v.inf,tense,f)});
  }
  for(const slot of slots) {
    const {f,choices}=slot;
    if(!choices.length) continue;
    const fresh=choices.filter(v=>!used.has(v));
    add(slot===planned ? choices.find(v=>v.inf===target.inf) : take(fresh.length ? fresh : choices),f);
  }
  // No irregular « nosotros » in the present -AR pool. Fill any open
  // places with another genuinely exceptional form from the same family.
  while(cards.length<5) {
    const options=slots.flatMap(({f,choices})=>choices
      .filter(v=>!cards.some(c=>c.v===v && c.subject.f===f)).map(v=>({f,v})));
    if(!options.length) break;
    const fresh=options.filter(({v})=>!used.has(v));
    const {v,f}=take(fresh.length ? fresh : options);
    add(v,f);
  }
  return {len:cards.length, requeue(){}, next:()=>cards.length ? take(cards) : null};
}

const models = {
  ar:['hablar',{pres:'je parle',pret:'j’ai parlé',irA:'je vais parler',cond:'je parlerais',fut:'je parlerai'}],
  er:['comer',{pres:'je mange',pret:'j’ai mangé',irA:'je vais manger',cond:'je mangerais',fut:'je mangerai'}],
  ir:['vivir',{pres:'je vis',pret:'j’ai vécu',irA:'je vais vivre',cond:'je vivrais',fut:'je vivrai'}],
};

export function openDrill(st, start, preset) {
  const dialog=document.getElementById('drill');
  const verbs=drillVerbs(st);
  const weak=weakItems(st).find(item=>Object.hasOwn(focus,item.tense));
  let tense=preset ? preset.tense || 'pres' : weak?.tense || 'pres';
  let ending=preset?.ending || 'all';
  let irregular=preset ? !!preset.irregular : !!weak && select(verbs,tense,true).some(v=>v.inf===weak.inf);
  dialog.innerHTML = `<form method="dialog"><button aria-label="Fermer">×</button></form>
    <small>ROULETTE · 5 TOURS</small><h2>Choisir un temps</h2>
    <p class="advice"></p><div class="time-picks" role="group" aria-label="Temps"></div>
    <div class="endings" role="group" aria-label="Terminaison de l’infinitif">
      <button data-ending="all">Tous</button><button data-ending="ar">-AR</button>
      <button data-ending="er">-ER</button><button data-ending="ir">-IR</button>
    </div>
    <div class="families" role="group" aria-label="Régularité"><button>Réguliers</button><button>Irréguliers</button></div>
    <article aria-live="polite"></article><button class="big go">Pratiquer</button>`;
  const get = sel=>dialog.querySelector(sel);
  for(const [key,[label]] of Object.entries(focus)) {
    const button=document.createElement('button');
    button.textContent=label;
    button.onclick=()=>{tense=key;irregular=false;draw()};
    button.dataset.tense=key;
    get('.time-picks').append(button);
  }
  const families=dialog.querySelectorAll('.families button');
  families.forEach((b,i)=>b.onclick=()=>{irregular=!!i;draw()});
  const endings=dialog.querySelectorAll('[data-ending]');
  endings.forEach(b=>b.onclick=()=>{ending=b.dataset.ending;draw()});
  let target;
  function draw(){
    dialog.querySelectorAll('[data-tense]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tense===tense));
    endings.forEach(b=>{
      b.disabled=!select(verbs,tense,irregular,b.dataset.ending).length;
      b.setAttribute('aria-pressed',b.dataset.ending===ending);
    });
    families[0].textContent=tense==='irA'?'Infinitif':'Réguliers';
    families[1].hidden=tense==='irA';
    families.forEach((b,i)=>{
      b.disabled=!select(verbs,tense,!!i,ending).length;
      b.setAttribute('aria-pressed',!!i===irregular);
    });
    const pool=select(verbs,tense,irregular,ending);
    const match=weak?.tense===tense && pool.find(v=>v.inf===weak.inf && available(v,tense,weak.f));
    target=match ? weak : undefined;
    get('.advice').textContent=!preset && match ? 'À revoir selon tes erreurs · '+focus[tense][0]+' avec '+weak.inf : '';
    const article=get('article');
    get('.go').disabled=!pool.length;
    if (!pool.length) {
      article.textContent='Aucun verbe disponible. Choisis une autre terminaison.';
      return;
    }
    const [,tip,inf,meaning]=focus[tense];
    const model=models[ending];
    const special=irregular || (match && pattern(match,tense).variants[weak.f]);
    const v=special ? match || pool[0] : pool.find(x=>x.inf===(model?.[0] || inf)) || pool[0];
    const cue=special || model ? verbPage(v.inf,tense).rule : tip;
    const gloss=special ? v.fr : model ? model[1][tense] : meaning;
    const form=document.createElement('strong');
    form.lang='es';
    form.textContent=v.inf+' → '+conjugate(v,tense)[0];
    const rule=document.createElement('p');
    rule.textContent=cue;
    article.replaceChildren(form,' · '+gloss,rule,verbButton(v.inf,{card:v,tense,label:'Conjugaison'}));
  }
  get('.go').onclick=()=>{dialog.close();start({tense,irregular,ending,target})};
  draw();
  dialog.showModal();
}
