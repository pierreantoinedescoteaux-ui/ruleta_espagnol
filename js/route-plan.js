import { places } from './catalog.js';
import { slugs } from './lesson.js';

// A suggested order only. Existing round IDs and bookmarks stay valid.
const suggested = ['cafe','gym','salsa','bus'];
export const route = [...new Set([...suggested, ...slugs])];
export function goals(place) {
  const start = place.defaultRound || 0;
  return place.rounds.map((_,i) => (start+i)%place.rounds.length);
}
export const path = route.flatMap(slug => {
  const place = places[slugs.indexOf(slug)];
  return goals(place).map(round => ({slug, round, place, title:place.rounds[round].title}));
});

export function nextGoal(slug, round) {
  const n = path.findIndex(row=>row.slug===slug && row.round===round);
  return path[(n+1) % path.length];
}
