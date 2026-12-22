// The baseline records editorial review only. It never changes what learners see.
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {reviewCatalog} from './related.mjs';

const baseline = new URL('../data/reviewed-topics.json', import.meta.url);
const help = `node scripts/content-review.mjs [--check | --accept <id> | --help]
  No flags   List added, changed or deleted topics and their leading related groups.
  --check    Report the same changes and exit 1 if any review is pending.
  --accept   Record one reviewed addition, change or deletion in data/reviewed-topics.json.
  --help     Show this message.

Before accepting, inspect the bilingual content and metadata. Check related meanings
and topic-specific scenarios with node scripts/related.mjs --all --since data/reviewed-topics.json.
For a deletion, verify saved links and progress. Review the baseline diff before committing.
Acceptance never adds vocabulary, publishes recommendations or deploys the app.`;

function index(rows) {
  const byId = new Map();
  for(const row of rows) {
    if(!row?.id || !row.title || !row.fingerprint || byId.has(row.id))
      throw new Error('Invalid or duplicate topic in review data.');
    byId.set(row.id,row);
  }
  return byId;
}

export function changes(previous, current) {
  const before=index(previous), after=index(current);
  const result=[];
  for(const row of current) {
    const old=before.get(row.id);
    if(!old || old.title!==row.title || old.fingerprint!==row.fingerprint)
      result.push({kind:old?'changed':'added',row});
  }
  for(const row of previous)if(!after.has(row.id))result.push({kind:'deleted',row});
  return result;
}

function describe({kind,row}) {
  const related=(row.groups || []).slice(0,3).map(g=>g.title+' ('+g.confidence+')');
  return [kind+' '+row.id,row.title,...related].join(' · ');
}

export function run(args, file=baseline, catalog=reviewCatalog, log=console.log) {
  if(args.length===1 && args[0]==='--help') {
    log(help);
    return 0;
  }
  const check=args.length===1 && args[0]==='--check';
  const accept=args.length===2 && args[0]==='--accept' && args[1];
  if(args.length && !check && !accept)throw new Error('Invalid arguments. See --help.');
  const previous=JSON.parse(readFileSync(file,'utf8'));
  const current=catalog();
  const pending=changes(previous,current);
  if(accept) {
    const change=pending.find(({row})=>row.id===accept);
    if(!change)throw new Error('No pending review for '+accept+'.');
    const reviewed=index(previous);
    if(change.kind==='deleted') reviewed.delete(accept);
    else {
      const {id,title,fingerprint}=change.row;
      reviewed.set(id,{id,title,fingerprint});
    }
    writeFileSync(file,JSON.stringify([...reviewed.values()],null,2)+'\n');
    log('Reviewed '+accept+' · '+(pending.length-1)+' pending.');
    return 0;
  }
  log('Content review · '+current.length+' groups · '+pending.length+' pending.');
  for(const entry of pending)log(describe(entry));
  if(pending.some(entry=>entry.kind!=='deleted'))
    log('Before acceptance · docs/CONTENT-CHECKS.md · sense, forms, links, replay and credit.');
  return check && pending.length ? 1 : 0;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try { process.exitCode=run(process.argv.slice(2)); }
  catch(error) { console.error(error.message); process.exitCode=2; }
}
