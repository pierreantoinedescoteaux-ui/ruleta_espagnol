// Local editorial worksheet. Never publishes a suggestion or reads a learner's save.
import { readFileSync,statSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { scenariosFor } from '../js/scenario-engine.js';
import { batches } from '../js/learning-batches.js';
import { topics } from '../js/catalog.js';
import { collections,metadata } from '../js/taxonomy.js';
import { keyFor } from '../js/stars.js';
import { topicArt } from '../js/topic-art.js';
import { preview } from './preview-subject.mjs';

import { resolveVerb } from '../js/verb-roster.js';
import { practicePack, scenes } from '../js/group-practice.js';
import { examples, variations } from '../js/free-engine.js';
import { socialRoles } from '../js/social.js';

const cache=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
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

// Inspect the same exercises, table resolver and assets used by the app.
// Candidate links in preview() alone never count as shipped practice.
function inventory(here,art) {
  if (!here) return null;
  const {id,group}=here;
  const pack=group.pack ? {
    rows:[...examples(group.pack),...variations(group.pack)],
    social:socialRoles(group.pack,group.items)
  } : practicePack(group,id,scenes[topics.indexOf(group)]);
  const verbs=group.items.filter(c=>metadata(c).pos==='Verbe');
  const uncovered=group.items.filter(c=>!pack.rows.some(r=>
    (r.sense ? r.sense===keyFor(c) : r.headword===c.es) && r.es && r.fr));
  return {
    prompts:pack.rows.length,uncovered:uncovered.map(c=>c.es),
    verbCount:verbs.length,noTable:verbs.filter(c=>!resolveVerb(c.es,c)).map(c=>c.es),
    roles:pack.social.map(r=>r.key),
    scenarios:scenariosFor(group.pack || id).map(s=>'L'+s.level+' '+s.title+' ('+s.steps.length+')'),
    reward:batches.find(b=>b.unit===id && b.reward)?.art,
    cached:!!art && (cache.includes("'"+art.path+"'") || cache.includes('"'+art.path+'"'))
  };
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
  const art=here?asset(p.source):null;
  return {
    id:p.source,title:p.title,kind,goal:goal.trim(),reviewRequired:true,
    core:here?.group.items.length ?? 0,authored:here?.group.pack,flags:p.issues.length,
    links:p.links.slice(0,4).map(g=>g.title),
    roles:p.recipes.map(r=>r.role),unassigned:p.unassigned.length,
    art,production:inventory(here,art),references,move:move?.trim() || ''
  };
}

export function worksheet(b) {
  const v=b.production;
  const tasks=[
    '- [ ] Source or create bilingual cards, stable IDs, type, parent, tags and support links. Record source and rights.',
    '- [ ] Connect search, book and Libre. Check new, recalled and timed words, imports, deletion and previous progress.',
    '- [ ] Source or build examples and verb tables for eligible targets. Verify both languages and every missing target.',
    '- [ ] Connect a compatible shared role or record why dialogue is deferred. Test two decisions, a recap and an exit.',
    '- [ ] Supply the tile, scene or inherited art, feedback, motion and sound. Record reuse, credits and any missing recording.',
    '- [ ] Verify offline files, mobile layout and reduced motion. Log shipped work, gaps, tests and next trial before acceptance.'
  ];
  const art=a=>a?a.path+' ('+a.bytes+' bytes)':'choose a silhouette or inherit a parent tile';
  return [
    '# '+b.title+' · '+b.kind+' · '+b.id+' · draft',
    b.goal,
    '', '## Production inventory',
    ...(v ? [
      '- '+v.prompts+' practice rows · missing bilingual targets · '+(v.uncovered.join(', ') || 'none'),
      '- '+v.verbCount+' verbs · missing tables · '+(v.noTable.join(', ') || 'none'),
      '- Enabled shared roles · '+(v.roles.join(', ') || 'none'),
      '- Generated scenarios · '+(v.scenarios.join(', ') || 'none'),
      '- Five-success reward · '+(v.reward || 'shared feedback'),
      '- Offline tile · '+(v.cached?'listed':'check inheritance or add to sw.js')
    ] : ['- No published group. Build the inventory below, then rerun with the catalog title.']),
    ...tasks,
    '', '## Prior content bugs · docs/CONTENT-CHECKS.md',
    '- [ ] Vocabulary · tap the actual forms, compare meanings and check credit for one wrong part.',
    '- [ ] Subject · reject a tempting mismatch, replay two draws and check prerequisites against the selected replies.',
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
