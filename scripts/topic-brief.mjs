// Local editorial worksheet. Never publishes a suggestion or reads a learner's save.
import { statSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { topics } from '../js/catalog.js';
import { collections } from '../js/taxonomy.js';
import { keyFor } from '../js/stars.js';
import { topicArt } from '../js/topic-art.js';
import { preview } from './preview-subject.mjs';

const groups = [
  ...topics.map((g,i)=>({group:g,id:'theme-'+i})),
  ...collections.map(g=>({group:g,id:'collection-'+g.id}))
];
function asset(id) {
  const path = topicArt(id);
  if (!path) return null;
  const file = statSync(new URL('../'+path,import.meta.url),{throwIfNoEntry:false});
  return file?.isFile() ? {path,bytes:file.size} : null;
}

export function brief({title,keywords=[],kind,goal,move}) {
  if (!['category','subject','situation'].includes(kind) || !goal?.trim())
    throw Error('Supply --kind category|subject|situation and a practical --goal.');
  const p=preview({title,keywords});
  const here=groups.find(g=>g.id===p.source);
  // Rank references by distinct, directly linked bilingual meanings. Never
  // treat a similar title or an indirect link as a match for a prop or pose.
  const linked=new Set(p.links.flatMap(g=>g.terms.filter(t=>t.confidence==='high').map(t=>t.id)));
  // Grammar decks often share generic verbs with places. They are useful
  // language links, but their tiles are poor references for a physical scene.
  const visualStart=14; // First situation in the stable catalog (theme-14).
  const physical=g=>collections.includes(g.group) || topics.indexOf(g.group)>=visualStart;
  const references=groups.filter(g=>g!==here && physical(g)).map(({id,group})=>{
    const matches=new Map(group.items.filter(c=>linked.has(keyFor(c))).map(c=>[keyFor(c),c.es]));
    return {id,title:group.title,shared:matches.size,examples:[...matches.values()].slice(0,3)};
  }).filter(g=>g.shared>=2).sort((a,b)=>b.shared-a.shared).slice(0,3)
    .map(r=>({...r,art:asset(r.id)}));
  return {
    id:p.source,title:p.title,kind,goal:goal.trim(),reviewRequired:true,
    core:here?.group.items.length ?? 0,authored:here?.group.pack,flags:p.issues.length,
    links:p.links.slice(0,4).map(g=>g.title),
    roles:p.recipes.map(r=>r.role),unassigned:p.unassigned.length,
    art:here?asset(p.source):null,references,move:move?.trim() || ''
  };
}

export function worksheet(b) {
  const art=a=>a?a.path+' ('+a.bytes+' bytes)':'choose a silhouette or inherit a parent tile';
  return [
    '# '+b.title+' · '+b.kind+' · '+b.id+' · draft',
    b.goal,
    '', '## Language',
    '- '+b.core+' catalog entries · '+b.flags+' review flags · '+b.unassigned+' meanings outside proposed shared roles',
    '- Review links · '+(b.links.join(' / ') || 'no match, refine keywords'),
    '- Candidate shared roles · '+(b.roles.join(', ') || 'none')+
      (b.authored?' · also inspect existing authored dialogue in '+b.authored:''),
    ...(!b.core?['- No catalog group yet. Inspect the proposed meanings before defining a core.']:[]),
    '- [ ] Check bilingual senses, core vs support, two natural exchanges and an early exit where applicable.',
    '', '## Visual references',
    '- Tile · '+art(b.art),
    ...(!b.references.length?['- No close visual reference. Review the existing asset kit manually.']:[]),
    ...b.references.map(r=>'- '+r.title+' · '+r.shared+' linked meanings including '+r.examples.join(', ')+' · '+art(r.art)),
    '- [ ] Check the silhouette at 56 px on cream and plum, then the book and practice screen.',
    '', '## Reward',
    b.move?'- Proposed action · '+b.move+' · try after five earned successes. Check the held pose and reduced motion.'
      :'- Start with shared feedback. Add a character only if the action fits the goal.',
    '- [ ] Choose a Spanish cheer and French gloss. Check the recording, credit and permission before adding speech.',
    '- [ ] Review correct, missed and assisted answers, mute, answer playback and the microphone.',
    '- [ ] Record one useful link, one mismatch and the next adjustment. Check search, saved progress and offline size.'
  ].join('\n');
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {values,positionals:[title,...keywords]}=parseArgs({
    options:{kind:{type:'string'},goal:{type:'string'},move:{type:'string'}},allowPositionals:true
  });
  console.log(worksheet(brief({title,keywords,...values})));
}
