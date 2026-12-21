import { wordCue } from './word-cue.js';
import { checkWord } from './review.js';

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
  const expectedWord=a.length && change.b===1 && change.a<=1 ? to.raw : '';
  let kind='mismatch';
  if (rating==='article') kind='article';
  else if (rating==='accent') kind='accent';
  else if (a.length && !change.a && change.b===1) kind='missing';
  else if (b.length && change.a===1 && !change.b) kind='extra';

  if (onePair && kind!=='article') {
    const actual=tokens(from.raw,letters,from.start);
    const model=tokens(to.raw,letters,to.start);
    const diff=difference(actual,model);
    if (kind==='mismatch' && spelling(actual,model,diff)) kind='typo';
    if (kind==='accent' || kind==='typo' || (diff.a===1 && diff.b===1)) {
      inputRange=diff.inputRange;
      expectedRange=diff.expectedRange;
    }
  }
  const close=kind==='accent' || kind==='article' || kind==='typo' ||
    ((kind==='missing' || kind==='extra') && b.length>=4);
  return {exact:false,status:close?'close':'wrong',kind,message:messages[kind],
    inputRange,expectedRange,expectedWord};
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

export function renderCorrection(parent,input,expected) {
  const result=compareAnswer(input,expected);
  const block=document.createElement('div');
  block.className='correction';
  block.dataset.status=result.status;
  const label=document.createElement('b');
  label.textContent=result.message;
  block.append(label);
  if (!result.exact && input.trim()) {
    const typed=document.createElement('div');
    typed.lang='es';
    typed.className='correction-attempt';
    highlight(typed,input,result.inputRange);
    block.append(typed);
  }
  const target=document.createElement('strong');
  target.lang='es';
  target.className='target';
  highlight(target,expected,result.expectedRange);
  block.append(target);
  parent.append(block);
  return result;
}
