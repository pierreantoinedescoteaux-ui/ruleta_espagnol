import { correctionTip } from './repair-practice.js';
import { showContrast } from './similar.js';
import { classify } from './meaning-map.js';
import { creditForm, acceptedWords, shoesNote, generalShoes } from './accepted-answers.js';
import { metadata } from './taxonomy.js';
import { wordCue } from './word-cue.js';
import { uniqueCards } from './catalog.js';
import { variants, synonymGroupOf } from './phrase-variants.js';
import { keyFor } from './stars.js';
import { contractionIndex, grammarWord, timeSpans } from './word-parts.js';
import { sentenceCards, observeSentence } from './sentence-memory.js';
import { difficultDue, observe, recordWord, evidenceFor, checkWord, recallModel, recallText } from './review.js';

// Match only the part between the common prefix and suffix. This stays
// linear on long personal notes and keeps offsets in the original strings,
// including decomposed Spanish accents and punctuation dictated by a phone.
const words = /[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu;
const letters = /[\p{L}\p{N}]\p{M}*/gu;
function tokens(text,pattern,offset=0) {
  return Array.from(text.matchAll(pattern),match=>({
    raw:match[0], value:match[0].normalize('NFC').toLowerCase(),
    start:offset+match.index, end:offset+match.index+match[0].length,
  }));
}

function difference(a,b) {
  let start=0, left=a.length, right=b.length;
  while (start<left && start<right && a[start].value===b[start].value) start++;
  while (start<left && start<right && a[left-1].value===b[right-1].value) {
    left--;
    right--;
  }
  function range(tokens,end) {
    const anchor=tokens[start]?.start ?? tokens.at(-1)?.end ?? 0;
    return [anchor, end===start ? anchor : tokens[end-1].end];
  }
  return {start, a:left-start, b:right-start, inputRange:range(a,left), expectedRange:range(b,right)};
}

function spelling(a,b,diff) {
  const {start:i,a:n,b:m}=diff;
  // ñ is a distinct letter. A change of person or plural is not a simple
  // spelling slip either. Be conservative with substitutions on short words.
  if ([...a.slice(i,i+n),...b.slice(i,i+m)].some(t=>t.value==='ñ')) return false;
  const length=Math.max(a.length,b.length);
  if (n+m===1) {
    const longer=n ? a : b;
    if (i && longer[i].value===longer[i-1].value) return true;
    return length>=5 && i<length-1;
  }
  if (n===1 && m===1) return length>=5 && i<length-1;
  return n===2 && m===2 && length>=4 &&
    a[i].value===b[i+1].value && a[i+1].value===b[i].value;
}

const messages = {
  exact:'¡Muy bien! · Très bien !',
  accent:'Attention à l’accent',
  article:'Vérifie l’article',
  missing:'Un mot manque',
  extra:'Un mot en trop',
  typo:'Presque · orthographe',
  mismatch:'À revoir',
};

export function verbContrast(input,expected){
  const pattern=/^lle([gv])(ar|o|as|a|amos|an|aba|abas|ábamos|aban|ando|ado|ó|aste|aron|aré|arás|ará|aremos|arán)$/iu;
  const a=pattern.exec(input.toLowerCase()),b=pattern.exec(expected.toLowerCase());
  if(a && b && a[1]!==b[1] && a[2]===b[2])
    return 'Llegar = arriver · llevar = porter, apporter';
}

// Contrast only attested subject pairs. This must not turn every novel
// spelling or an inflected adjective into an automatic vocabulary miss.
const groupPronouns=new Map([
  ['nosotros','nous · groupe masculin ou mixte'],['nosotras','nous · groupe féminin'],
  ['ellos','ils'],['ellas','elles']
]);
function subjectContrast(from,to){
  if(!groupPronouns.has(from) || !groupPronouns.has(to) || from.slice(0,-2)!==to.slice(0,-2))return;
  return to+' = '+groupPronouns.get(to)+' · '+from+' = '+groupPronouns.get(from);
}
export function compareAnswer(input,expected) {
  // Keep existing accepted variants such as « a dónde » for « adónde ».
  const rating=checkWord(input,{es:expected});
  if (rating==='exact') return {exact:true,status:'exact',kind:'exact',message:messages.exact,
    inputRange:[0,0],expectedRange:[0,0],expectedWord:''};

  const a=tokens(input,words), b=tokens(expected,words);
  const change=difference(a,b);
  let {inputRange,expectedRange}=change;
  const from=a[change.start], to=b[change.start];
  const onePair=change.a===1 && change.b===1;
  const expectedWord=a.length && change.b===1 && (change.a<=1 || contractionIndex(a,b)===change.start) ? to.raw : '';
  let kind='mismatch';
  if (rating==='article') kind='article';
  else if (rating==='accent') kind='accent';
  else if (a.length && !change.a && change.b===1) kind='missing';
  else if (b.length && change.a===1 && !change.b) kind='extra';

  // Two different verbs can be one letter apart. Only annotate reviewed
  // pairs in matching forms. Never turn every one-letter typo into a lapse.
  const pronoun=onePair && subjectContrast(from.value,to.value);
  const contrast=pronoun || onePair && verbContrast(from.raw,to.raw);
  const grammar=!!expectedWord && grammarWord(expectedWord);
  if (onePair && kind!=='article') {
    const actual=tokens(from.raw,letters,from.start);
    const model=tokens(to.raw,letters,to.start);
    const diff=difference(actual,model);
    if (!contrast && kind==='mismatch' && !(grammar && grammarWord(from.raw)) && spelling(actual,model,diff)) kind='typo';
    if (kind==='accent' || kind==='typo' || (!grammar && !pronoun && diff.a===1 && diff.b===1)) {
      inputRange=diff.inputRange;
      expectedRange=diff.expectedRange;
    }
  }
  const close=kind==='accent' || kind==='article' || kind==='typo' ||
    ((kind==='missing' || kind==='extra') && b.length>=4);
  return {exact:false,status:close?'close':'wrong',kind,message:contrast || messages[kind],
    inputRange,expectedRange,expectedWord,...grammar && {grammar},...pronoun && {pronoun:true}};
}

// Only a missing Spanish acute accent is forgiven. Do not strip ñ, ü,
// extra accents, shifted stress, or substitute a different vowel.
export function acceptedAccent(input,expected) {
  if(checkWord(input,{es:expected})!=='accent')return false;
  const actual=tokens(input,words);
  return tokens(expected,words).every(({value},i)=>{
    const raw=actual[i]?.value;
    if(value===raw)return true;
    if(!raw)return false;
    return [...value].every((ch,j)=>raw[j]===ch || raw[j]===ch.normalize('NFD').replace(/́/g,''));
  });
}

// Match only a unique bilingual alternative. Article-free dictionary
// entries use the same reviewed nominal sense as the full course label.
function variantCard(card,answer){
  const group=synonymGroupOf(card);
  const form=creditForm(card,answer);
  const concept=form && classify(card,'Nom').concept;
  const noun=form && /^(?:el|la|los|las) /u.test(form);
  const meaning=fr=>fr.toLowerCase().normalize('NFC').replace(/^(?:le |la |les |l['’])/u,'');
  const matching=uniqueCards.filter(c=>{
    if(c.es!==(form || answer))return false;
    if(group)return synonymGroupOf(c)===group;
    if(concept && classify(c,'Nom').concept===concept)return true;
    if(noun && meaning(c.fr)===meaning(card.fr))return true;
    return c.fr===card.fr || (form && acceptedWords(c.es,c.fr).includes(card.es));
  });
  if(matching.length===1)return matching[0];
}

// Remember a reviewed answer, never a transcript. A later explicit miss
// can reopen this prompt without erasing the independently produced word.
function solved(st,card,answer){
  observe(st,card,'shown');
  const row=evidenceFor(st,card);
  if(difficultDue(st,row)<=Date.now())row.difficultSince=Date.now();
  row.synonym=answer;
  row.missed=false;
  delete row.verify;
  const r=st.wordReview?.[keyFor(card.source || card)];
  if(r?.missed){r.missed=false;r.errors=0;}
}
export function creditVariant(st,card,answer,assisted,helped){
  if(!variants(card.es,card.fr).includes(answer))return;
  const other=variantCard(card,answer);
  if(assisted || helped?.has(keyFor(card.source || card)) || other && helped?.has(keyFor(other))){
    observe(st,card,'guided');
    return;
  }
  solved(st,card,answer);
  if(other){
    recordWord(st,other,'recalled');
    if(answer.includes(' '))observeSentence(st,answer,{kind:'context',exclude:other,helped});
  }
}

// The sentence itself must authorize the substitution AND the corresponding
// word prompt must admit it. In « el piso » for « el apartamento », don't
// credit « l’étage » just because the prose reader found that spelling.
export function sentenceVariant(st,row,answer,card,helped){
  if(!row?.fr || !answer || row.es===answer)return helped;
  const plain=s=>' '+s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
  const given=plain(answer),model=plain(row.es);
  const bound=row.bindings?.filter(({forms})=>forms?.some(v=>given.includes(plain(v))));
  const slot=bound?.length && row.alternatives?.some(v=>plain(v)===given);
  if(!slot && !variants(row.es,row.fr).some(v=>plain(v)===given))return helped;
  const exclude=new Set(helped);
  const before=slot ? bound.map(b=>b.source) : sentenceCards(st,row.es,{support:row.support});
  if(card && !row.inf)before.push(card);
  if(generalShoes(row.es,row.fr))before.push({es:'los tenis',fr:'les chaussures'});
  const after=sentenceCards(st,answer);
  const bare=s=>s.replace(/^(?:el|la|los|las) /u,'');
  for(const c of before){
    if(given.includes(plain(bare(c.es))))continue;
    const choices=variants(c.es,c.fr);
    const alt=choices.find(v=>!model.includes(plain(bare(v))) &&
      (given.includes(plain(bare(v))) || after.some(a=>a.es===v && !before.some(b=>b.es===v))));
    if(!alt)continue;
    const produced=variantCard(c,alt);
    const hinted=helped?.has(keyFor(c.source || c)) || helped?.has('hint:'+c.es) || produced && helped?.has(keyFor(produced));
    for(const a of after)if(bare(a.es)===bare(alt) && (hinted || !produced || keyFor(a)!==keyFor(produced)))exclude.add(keyFor(a));
    if(!hinted)solved(st,c,alt);
  }
  return exclude;
}
export function recallResult(text,card) {
  if(!card.base && !card.cue && !card.contextOnly){
    const expected=variants(card.es,card.fr).find(v=>checkWord(text,{es:v})==='exact');
    if(expected)return {text,expected,comparison:compareAnswer(text,expected),
      right:true,amber:false,uncertain:false,equivalent:true,
      note:/^(?:los )?tenis$/u.test(card.es) ? shoesNote : 'Aussi possible · '+card.es};
  }
  const canonical=recallText(text,card);
  const expected=canonical===card.es ? card.es : recallModel(text,card);
  const comparison=compareAnswer(canonical,expected);
  const other=!comparison.exact && supportingError(text,card);
  if(other)return {text,...other,right:false,amber:false,uncertain:false};
  const noun=!card.base && !card.cue && !card.contextOnly &&
    (card.pos || metadata(card).pos)==='Nom';
  const article=comparison.kind==='article' && (noun || expected!==card.es);
  // The noun itself must match. Never forgive a different preposition,
  // a changed noun or a structure the learner is explicitly practising.
  const wrapped=noun && !comparison.exact && expected!==card.es &&
    /^(al|del|a|de|en|con|por|para|sin|sobre|desde|hasta) /iu.test(expected) &&
    comparison.kind!=='accent';
  const amber=article || wrapped || (comparison.kind==='accent' && acceptedAccent(text,expected));
  return {text,expected,comparison,amber,right:comparison.exact || amber,uncertain:false};
}

export const contextNotice='Mot juste · phrase à revoir';

// A word card can also accept a complete model. Use the *selected* gap,
// not a search for the target text, which can occur twice as in « la ».
// Only a single omitted or replaced token outside that gap can be routed
// to its own repair. Other wording and fragments provide no such evidence.
export function supportingError(input,card) {
  if(!input || !card?.example)return;
  return gapError(input,wordCue(card));
}

export function gapError(input,{gap,full}) {
  if(!full || !gap || !input || tokens(input,words).length<2)return;
  const [left,right,...more]=gap.split('___');
  if(right===undefined || more.length || !full.startsWith(left) || !full.endsWith(right) ||
    full.length<=left.length+right.length)return;
  const comparison=compareAnswer(input,full);
  if(!comparison.expectedWord)return;
  const start=left.length,end=full.length-right.length;
  const [a,b]=comparison.expectedRange;
  const changed=tokens(full,words).find(t=>t.start<=a && t.end>=b && t.raw===comparison.expectedWord);
  if(!changed || (changed.start<end && changed.end>start))return;
  return {expected:full,comparison,scope:'other'};
}

function highlight(parent,text,[start,end]) {
  if (start===end) {
    parent.textContent=text;
    return;
  }
  const mark=document.createElement('mark');
  mark.textContent=text.slice(start,end);
  parent.append(text.slice(0,start),mark,text.slice(end));
}

// Keep raw scoring offsets intact. In a confirmed one-slot contrast, a
// missing acute elsewhere must not cross out the learner's correct words.
export function correctionRanges(input,expected,plan,comparison=compareAnswer(input,expected)){
  if(!plan?.clear && !plan?.aligned)return comparison;
  const changes=plan.changes.filter(part=>!part.accent);
  if(changes.length!==1)return comparison;
  const {i,end,swap,repair}=changes[0];
  if(!swap && !(repair && plan.changes.length>1))return comparison;
  const a=tokens(input,words),b=tokens(expected,words);
  if(a.length!==b.length || !a[end-1])return comparison;
  if(!swap){
    const j=b.findIndex(t=>t.start===repair.expectedRange[0]);
    if(j<i || j>=end)return comparison;
    return {inputRange:[a[j].start,a[j].end],expectedRange:repair.expectedRange};
  }
  return {inputRange:[a[i].start,a[end-1].end],expectedRange:[b[i].start,b[end-1].end]};
}

// A checker can supply an exact replacement without scoring the whole reply.
// Use identical visual cues, and keep the original decision and explanation.
export function showReplacement(parent,said,right){
  const line=document.createElement('span');
  line.lang='es';
  line.className='correction replacement';
  line.dataset.status='wrong';
  const before=document.createElement('span');
  before.className='correction-attempt';
  const after=document.createElement('span');
  after.className='target';
  const diff=compareAnswer(said,right);
  highlight(before,said,diff.inputRange);
  highlight(after,right,diff.expectedRange);
  line.append(before,' → ',after);
  parent.append(line);
}

export function renderCorrection(parent,input,expected,accepted=false,plan,context=expected) {
  const result=compareAnswer(input,expected);
  const ranges=correctionRanges(input,expected,plan,result);
  const block=document.createElement('div');
  block.className='correction';
  block.dataset.status=accepted?'close':result.status;
  if(accepted)block.dataset.accepted='true';
  const label=document.createElement('b');
  label.textContent=accepted
    ? ['accent','article'].includes(result.kind)?'Accepté · '+result.message:'Cible juste · phrase à corriger'
    : result.message;
  block.append(label);
  if (!result.exact && input.trim()) {
    const typed=document.createElement('div');
    typed.lang='es';
    typed.className='correction-attempt';
    highlight(typed,input,ranges.inputRange);
    block.append(typed);
  }
  const target=document.createElement('strong');
  target.lang='es';
  target.className='target';
  highlight(target,expected,ranges.expectedRange);
  block.append(target);
  parent.append(block);
  const why=!accepted && correctionTip(expected,result);
  if(why){
    const tip=document.createElement('p');
    tip.className='recall-tip';
    tip.textContent=why;
    block.append(tip);
  }
  // Standalone dictionary glosses are unsafe for articles, contractions
  // and clock positions (cuarto can otherwise become a bedroom).
  const slot=timeSpans(context);
  const contextual=result.grammar || (context!==expected ? slot.size>0 :
    tokens(expected,words).some(t=>slot.has(t.start) && t.end>=ranges.expectedRange[0] && t.start<=ranges.expectedRange[1])) ||
    /^(?:y|menos) cuarto[.!?]?$/iu.test(context);
  if(!why && !result.pronoun && !contextual && !accepted && !result.exact && !verbContrast(input,expected) && !showContrast(parent,input,expected)){
    const a=tokens(input,words),b=tokens(expected,words),diff=difference(a,b);
    if(diff.a===1 && diff.b===1)showContrast(parent,a[diff.start].raw,b[diff.start].raw);
  }
  return result;
}
