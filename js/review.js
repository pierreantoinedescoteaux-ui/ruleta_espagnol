// Recognition schedules a first recall. Only successful, unassisted recall
// when due can lengthen the interval. A retry never erases the first miss.
import { keyFor } from './stars.js';

const days = [1, 3, 7, 14, 30];
const tenMinutes = 600000;
export function validReviews(records) {
  return !!records && typeof records === 'object' && !Array.isArray(records) &&
    Object.values(records).every(row => row && Number.isInteger(row.level) &&
      row.level >= 0 && row.level <= days.length && Number.isSafeInteger(row.due) &&
      row.due >= 0 && typeof row.missed === 'boolean');
}

function nextDay(time, n) {
  const d = new Date(time);
  d.setDate(d.getDate() + n);
  return d.setHours(0,0,0,0);
}

export function recordWord(st, item, result, now = Date.now()) {
  const key = keyFor(item.source || item);
  const prev = st.wordReview[key];
  if (result === 'seen') {
    // Having seen the choices is not evidence of independent production.
    if (prev || st.saved.includes(key)) return;
    st.wordReview[key] = { level:0, due:nextDay(now,1), missed:false };
  } else if (result === 'recalled') {
    if (prev && prev.due > now) return;
    const level = Math.min((prev?.level || 0) + 1, days.length);
    st.wordReview[key] = {level, due:nextDay(now,days[level-1]), missed:false};
  } else if (result === 'miss' || result === 'help') {
    st.wordReview[key] = {level:0, due:result === 'miss' ? now : now + tenMinutes, missed:true};
  }
}

export function dueWords(st, items, now = Date.now()) {
  const stars = new Set(st.saved);
  const waiting = [];
  for (const item of items) {
    const key = keyFor(item);
    const row = st.wordReview[key];
    if (row ? row.due > now : !stars.has(key)) continue;
    waiting.push({item, rank:row?.missed ? 0 : stars.has(key) ? 1 : 2, due:row?.due || 0});
  }
  return waiting.sort((a,b)=>a.rank-b.rank || a.due-b.due).map(x=>x.item);
}

// In a topic or Mes mots, mix in cards that haven't come up recently.
// Practice remains available even when nothing is due.
export function practiceWords(st, items, now = Date.now()) {
  const due = dueWords(st, items, now);
  const picked = new Set(due);
  const more = items.filter(card=>!picked.has(card)).map(item=>({
    item, due:st.wordReview[keyFor(item)]?.due || 0, tie:Math.random()
  })).sort((a,b)=>a.due-b.due || a.tie-b.tie);
  return due.concat(more.map(x=>x.item)).slice(0,5);
}

const clean = text => text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const plain = text => text.normalize('NFD').replace(/\u0301/g,'').normalize('NFC');
const article = /^(el|la|los|las|un|una|unos|unas) /;
export const needsArticle = item => article.test(clean(item.es));
export function checkWord(text, item) {
  const said = clean(text);
  const target = clean(item.es);
  if (!said) return 'miss';
  if (said === target || (target === 'adónde' && said === 'a dónde') ||
      (target === 'podría usted' && said === 'podría')) return 'exact';
  if (plain(said) === plain(target)) return 'accent';
  if (needsArticle(item) && target.replace(article,'') === said.replace(article,'')) return 'article';
  return 'miss';
}

export function reportChoice(item, right, number = 1) {
  if (number > 5) return;
  window.dispatchEvent(new CustomEvent('word-choice', {detail:{item, right}}));
}
