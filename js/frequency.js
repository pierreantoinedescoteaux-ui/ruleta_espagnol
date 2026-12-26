// Usage in Spanish subtitles, independent of the learner's review history.
// Equal spellings share a rank across senses, never a card or a grade.
import { accepts, multiSelect } from './filter-menu.js';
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

// Keep the original single-value URLs and history entries readable.
function decode(mode){
  const include=[],exclude=[];
  if(typeof mode==='string')for(const token of mode.split('+')){
    const value=token.replace(/^!/,'');
    if(value && choices.some(([id])=>id===value))(token.startsWith('!')?exclude:include).push(value);
  }
  return {include,exclude};
}

// Keep relevance/alphabetical order for ties. Never mutate a topic or a review queue.
export function byFrequency(rows,mode,cardOf=row=>row.card || row) {
  if (!mode)return rows;
  const {include,exclude}=decode(mode);
  if(!include.length && !exclude.length)return rows;
  return rows.map(row=>({row,rank:frequencyRank(cardOf(row))}))
    .filter(({rank})=>accepts(v=>v==='rank' || band(rank)===v,include,exclude))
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
  note.className='frequency-note';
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
  box.append(field,note);
  host.append(box);
  const {include,exclude}=decode(initial);
  const changed=()=>{
    note.hidden=!field.value;
    onChange(field.value);
  };
  const menu=multiSelect(field,include,changed,document,{
    direct:true,tri:true,excluded:exclude,exclusive:'rank',
    encode:(yes,no)=>yes.concat(no.map(v=>'!'+v)).join('+')
  });
  note.hidden=!field.value;
  field.onchange=()=>{
    const {include,exclude}=decode(field.value);
    menu.refresh(include,exclude);
    changed();
  };
  return field;
}
