import { batches } from './learning-batches.js';
// Stable catalog order shared with search, saved links and progress.
const models = 'questions wish bridge friends colombia link clock verbs writing people speed pronouns objects agreement restaurant bus salsa cafe gym body landscape animals run feel coffee colors time quantities daily hike meet'.split(' ');
const art=new Map(batches.filter(b=>b.art).map(b=>[b.unit.slice(6),b.art]));
const collections = {'collection-emotions':'tastes','collection-plein-air':'outdoors','collection-mouvement':'motion','collection-course':'group-run'};
export function topicArt(id) {
  const index=String(id).replace(/^theme-/,'');
  const model = art.get(index) || models[index] || collections[id] ||
    (['run','feel','coffee'].includes(id) && id);
  if(!model) return '';
  const directory=['bus','salsa','cafe','gym'].includes(model)?'cities':'topics';
  return 'assets/'+directory+'/'+model+'.webp';
}

export function miniature(id) {
  const img=document.createElement('img');
  img.className='topic-model';
  img.alt='';
  img.src=topicArt(id);
  return img;
}

// Keep the source label as a search alias and preserve all saved IDs.
export function topicTitle(id, fallback) {
  return id==='theme-19' ? 'Parties du corps' : fallback;
}
