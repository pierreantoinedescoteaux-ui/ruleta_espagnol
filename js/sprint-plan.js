import { needsIntro, sprintReady } from './review.js';
import { keyFor } from './stars.js';
import { choiceDeck, choiceTargets } from './target-kind.js';

export const sprintMinimum = 4;
export const players = [
  {name:'Conga', at:5}, {name:'Basse', at:11}, {name:'Maracas', at:18}, {name:'Bongó', at:26},
];
export const layersAt = score => players.filter(player => score >= player.at).length;

const label = value => value?.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();

// Keep one card per cue and response, including when two collections overlap.
export function sprintPool(items) {
  const cues = new Set(), answers = new Set();
  const pairs=items.filter(item => {
    const cue = label(item.fr), answer = label(item.es);
    if (!cue || !answer || cues.has(cue) || answers.has(answer)) return false;
    cues.add(cue);
    answers.add(answer);
    return true;
  });
  return pairs.length>=sprintMinimum ? choiceTargets(pairs) : pairs;
}

// Every launcher checks the same bilingual scope. Distinct recalled pairs
// take precedence over overlapping imports when preparing the warm-up.
// Neither a self-mark nor opening a word puts it in a timed round.
export function sprintAvailability(items, st) {
  const ready = st ? sprintPool(items.filter(item => sprintReady(st,item))) : [];
  const pool = sprintPool([...ready,...items]);
  return {available:pool.length >= sprintMinimum, timed:ready.length >= sprintMinimum, pool, ready};
}

function shuffle(cards) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Prefer unseen cards. An overlapping label must never displace a word already
// in play, even when the same meaning occurs in several source collections.
export function studyCards(st, items, active, count = 2) {
  const pending = shuffle(items.filter(item => !sprintReady(st, item)))
    .sort((a,b) => Number(needsIntro(st,b)) - Number(needsIntro(st,a)));
  return sprintPool([...active, ...pending]).slice(active.length, active.length + count);
}

// Keep the unfinished part of each shuffled pass across score screens. Newly
// recalled words go first, then the rest of the pass. Memory stays bounded in
// continuous play, regardless of how often the learner extends a round.
const historyLimit=2048;
export const validSprintHistory=rows=>Array.isArray(rows) && rows.length<=historyLimit &&
  rows.every(k=>typeof k==='string' && k.length<=1024);

// Use the shared meaning key across all launchers. Store order, never answers
// or transcripts. A new pass shuffles ties, then prefers least recent targets.
const identity=item=>keyFor(item.source || item);
export function makeSprint(items, length = 30, st) {
  const pool = sprintPool(items);
  if (pool.length < sprintMinimum) throw new RangeError('Quatre mots distincts sont nécessaires.');
  const batch = length;
  const recent=new Set(st?.sprintRecent || []);
  function freshPass(){
    const rank=new Map([...recent].map((k,i)=>[k,i]));
    const order=shuffle(pool).sort((a,b)=>(rank.get(identity(a)) ?? -1)-(rank.get(identity(b)) ?? -1));
    // Shuffle in blocks once the pool has been seen, otherwise every pass
    // would replay the exact chronological order of the previous one.
    const fresh=order.filter(c=>!rank.has(identity(c))).length;
    const block=Math.min(batch,Math.floor(pool.length/2));
    const pass=order.slice(0,fresh);
    for(let i=fresh;i<order.length;i+=block)pass.push(...shuffle(order.slice(i,i+block)));
    return pass;
  }
  let deck = choiceDeck(pool,st,shuffle);
  const seen = new Set(), missed = new Set();
  let completed = 0, score = 0, recovered = 0, queue = [], last, repairs, fixed = 0, current;
  return {
    summary: () => ({score, recovered, length, unique:seen.size, missed:[...missed]}),
    study: (st, items, count) => studyCards(st, items, pool, count),
    unlock(st, candidates) {
      const ready = candidates.filter(item => sprintReady(st, item));
      const added = sprintPool([...pool, ...ready]).slice(pool.length);
      if (added.length) {
        pool.push(...added);
        deck = choiceDeck(pool,st,shuffle);
        queue.unshift(...shuffle(added));
      }
      return added.length;
    },
    extend() {
      if (length === Infinity || completed !== length || repairs && fixed < repairs.length) return false;
      length += batch;
      if (repairs) {
        repairs = null;
        missed.clear();
        recovered = fixed = 0;
      }
      return true;
    },
    repair() {
      if (completed === length && !repairs) repairs = shuffle(missed);
    },
    next() {
      if (current) return current;
      const repair = !!repairs;
      if (repair ? fixed === repairs.length : completed === length) return null;
      if (!repair && !queue.length) {
        queue = freshPass();
        if (queue[0] === last) [queue[0], queue[1]] = [queue[1], queue[0]];
      }
      const item = repair ? repairs[fixed] : queue.shift();
      const number = repair ? fixed + 1 : completed + 1;
      if (!repair) {
        seen.add(item);
        const k=identity(item);
        if(st && k.length<=1024){
          recent.delete(k);
          recent.add(k);
          if(recent.size>historyLimit)recent.delete(recent.values().next().value);
          st.sprintRecent=[...recent];
        }
        last = item;
      }
      const options=deck.options(item);
      const question = {
        item, number, options, repair, total:repair ? repairs.length : length,
        answer(value) {
          if (current !== question || !options.includes(value)) return;
          current = null;
          const right = value === item.es;
          if (repair) {
            fixed++;
            if (right) recovered++;
          } else {
            completed++;
            if (right) score++;
            else missed.add(item);
          }
          return right;
        }
      };
      current = question;
      return question;
    }
  };
}
