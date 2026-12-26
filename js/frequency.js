// Usage in Spanish subtitles, independent of the learner's review history.
// Equal spellings share a rank across senses, never a card or a grade.
import { ranks } from './frequency-data.js';

const choices = [
  ['', 'Fréquence d’usage'],
  ['rank', 'Plus fréquents d’abord'],
  ['high', 'Très fréquents · 1 à 1 000'],
  ['medium', 'Fréquents · 1 001 à 5 000'],
  ['low', 'Moins fréquents · 5 001 à 50 000'],
  ['unknown', 'Sans rang'],
];

export function frequencyRank(card) {
  let word = card.es.trim().toLowerCase().normalize();
  if (!card.pos || card.pos==='Nom') word = word.replace(/^(?:el|la|los|las|un|una|unos|unas)\s+/,'');
  return Object.hasOwn(ranks,word) ? ranks[word] : null;
}

function band(rank) {
  return rank===null ? 'unknown' : rank<=1000 ? 'high' : rank<=5000 ? 'medium' : 'low';
}

// Keep relevance/alphabetical order for ties. Never mutate a topic or a review queue.
export function byFrequency(rows,mode,cardOf=row=>row.card || row) {
  if (!mode || !choices.some(([id])=>id===mode)) return rows;
  return rows.map(row=>({row,rank:frequencyRank(cardOf(row))}))
    .filter(({rank})=>mode==='rank' || band(rank)===mode)
    .sort((a,b)=>(a.rank ?? 50001)-(b.rank ?? 50001))
    .map(({row})=>row);
}

export function showRank(host,card) {
  const rank=frequencyRank(card);
  const label=document.createElement('small');
  label.className='frequency-rank';
  label.textContent=rank ? 'Rang '+rank.toLocaleString('fr-FR') : 'Sans rang';
  host.append(label);
}

export function mountFrequency(host,onChange,initial='') {
  const box=document.createElement('div');
  box.className='frequency-filter';
  const field=document.createElement('select');
  field.name='frequency';
  field.setAttribute('aria-label','Fréquence d’usage en espagnol');
  for (const [value,text] of choices) field.add(new Option(text,value));
  const note=document.createElement('small');
  note.textContent='Rang de la forme seule dans les sous-titres, tous sens confondus. Expressions et formes absentes sans rang.';
  const credits=document.createElement('span');
  for(const [name,url] of [
    ['OpenSubtitles','https://www.opensubtitles.org/'],
    ['Hermit Dave','https://github.com/hermitdave/FrequencyWords/blob/master/content/2018/es/es_50k.txt'],
    ['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/deed.fr'],
  ]){
    const link=document.createElement('a');
    link.href=url;
    link.rel='noopener noreferrer';
    link.target='_blank';
    link.textContent=name;
    credits.append(link);
  }
  note.append(credits);
  function set(value) {
    field.value=choices.some(([id])=>id===value) ? value : '';
    note.hidden=!field.value;
  }
  set(initial);
  field.onchange=()=>{
    set(field.value);
    onChange(field.value);
  };
  box.append(field,note);
  host.append(box);
  return field;
}
