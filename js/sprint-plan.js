import { choicePool } from './target-kind.js';

export const players = [
  {name:'Conga', at:5}, {name:'Basse', at:11}, {name:'Maracas', at:18}, {name:'Bongó', at:26},
];
export const layersAt = score => players.filter(player => score >= player.at).length;

const label = value => value?.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();

// Keep one card per cue and response, including when two collections overlap.
export function sprintPool(items) {
  const cues = new Set(), answers = new Set();
  return items.filter(item => {
    const cue = label(item.fr), answer = label(item.es);
    if (!cue || !answer || cues.has(cue) || answers.has(answer)) return false;
    cues.add(cue);
    answers.add(answer);
    return true;
  });
}

function shuffle(cards) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// One shuffled pass per cycle. Repairs use the same option generator but
// have no score, no deadline and no review events.
export function makeSprint(items, length = 30) {
  const pool = sprintPool(items);
  if (pool.length < 4) throw new RangeError('Quatre mots distincts sont nécessaires.');
  const peers = choicePool(pool);
  const cards = [];
  const continuous = length === Infinity;
  const batch = continuous ? pool.length : length;
  while (cards.length < batch) {
    const cycle = shuffle(pool);
    if (cycle[0] === cards.at(-1)) [cycle[0], cycle[1]] = [cycle[1], cycle[0]];
    cards.push(...cycle.slice(0, batch - cards.length));
  }
  const missed = new Set();
  let completed = 0, score = 0, recovered = 0, index = 0, queue = cards, repair = false;
  return {
    summary: () => ({score, recovered, length, unique:new Set(cards).size, missed:[...missed]}),
    repair() {
      if (continuous || repair || index !== cards.length) return;
      queue = shuffle(missed);
      repair = true;
      index = 0;
    },
    next() {
      if (continuous && index === queue.length) {
        const last = queue.at(-1);
        queue = shuffle(pool);
        if (queue[0] === last) [queue[0], queue[1]] = [queue[1], queue[0]];
        completed += index;
        index = 0;
      }
      const item = queue[index];
      if (!item) return null;
      const number = completed + ++index;
      const others = shuffle(peers(item).filter(c => c !== item)).slice(0,3);
      const options = shuffle([item, ...others]).map(c => c.es);
      let answered = false;
      return {
        item, number, options, repair, total:continuous ? Infinity : queue.length,
        answer(value) {
          if (answered || !options.includes(value)) return;
          answered = true;
          const right = value === item.es;
          if (repair) {
            if (right) recovered++;
          } else if (right) score++;
          else missed.add(item);
          return right;
        }
      };
    }
  };
}
