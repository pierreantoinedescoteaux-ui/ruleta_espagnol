import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {read,intentions} from './io.mjs';
import {jobs,bank,decisions} from './compare.mjs';
import {methods,trial,mining,metrics,linked} from './score.mjs';

const first=read('first.psv'), revised=read('revised.psv');
const panels=[...read('blind-review.psv'),...read('delta-review.psv')];
const sheets=[...read('blind.psv'),...read('delta.psv')];
const reviews=new Map(panels.map(v=>[v.key,v]));
assert.equal(reviews.size,sheets.length);
for(const {key} of sheets)assert(reviews.has(key));
const byID=new Map(jobs.map(job=>[job.row.id,job]));
const table=(head,rows)=>[head,head.map(()=> '---'),...rows].map(r=>'| '+r.join(' | ')+' |').join('\n');
const output=[];
const section=(...lines)=>output.push(...lines);
const names={author:'Authored',search:'Retrieval',compose:'Verified generation',linked:'With source gate'};
const axes=['message','grammar','target'];
const groups={p:'Clothing',m:'Market',g:'Preferences',x:'Desire',d:'Duration',c:'Plan + reason'};
const prediction=(rec,m)=>axes.map(axis=>rec.responses.map(r=>r.result[m][axis]).join(''));
const frozen=intentions.length;

function unpack(rows,ledger,verify) {
  for(const rec of rows){
    assert.equal(rec.responses.length,3);
    const candidates={};
    for(const method of methods){
      const row=ledger.find(x=>x.id===rec.id&&x.method===method);
      if(verify){
        assert.deepEqual(prediction(rec,method),axes.map(a=>row[a]));
        assert.equal(row.candidate,method==='linked'?rec.linked?rec.candidates.compose:'-':rec.candidates[method]);
      }
      candidates[method]=row.candidate;
      if(row.candidate!=='-') {
        assert(reviews.has(row.candidate));
      }
      for(const [i,response] of rec.responses.entries()){
        response.result[method]=Object.fromEntries(axes.map(a=>[a,row[a][i]]));
      }
    }
    rec.candidates=candidates;
  }
  assert.equal(ledger.length,rows.length*methods.length);
  return rows;
}
const usable=(rec,m)=>reviews.get(rec.candidates[m])?.usable==='y';
const total=(rows,method)=>rows.filter(r=>usable(r,method)).length;
// Apply the same review bar to all methods. No viable exercise means no grade.
function reviewed(rows) {
  const copy=structuredClone(rows);
  for(const r of copy)for(const method of methods)if(!usable(r,method)){
    for(const answer of r.responses)answer.result[method]={message:'?',grammar:'?',target:'?'};
  }
  return copy;
}

function familyTable(rows) {
  const lines=[];
  const kept=reviewed(rows);
  for(const [family,label] of [...Object.entries(groups),['','All']]){
    const subset=kept.filter(r=>r.id.startsWith(family));
    for(const m of methods){
      const s=metrics(subset,m);
      const n=subset.filter(r=>r.candidates[m]!=='-').length;
      const field=a=>[a.accepted+'/'+a.positive,a.fp,a.fr,a.uncertain].join(' · ');
      lines.push([label,names[m],total(subset,m)+'/'+subset.length,n,n-total(subset,m),s.message.n,
        field(s.message),field(s.target),field(s.grammar)]);
    }
  }
  return table(['Family','Method','Usable','Proposed','Rejected','Trials','Message','Target','Grammar'],lines);
}
function counts(rows){
  const lines=[];
  for(const m of methods){
    const scores=metrics(rows,m);
    for(const a of axes){
      const z=scores[a];
      lines.push([names[m],a,z.positive,z.negative,z.ambiguous,z.accepted,z.fp,z.fr,z.uncertain,z.missed,z.overreach]);
    }
  }
  return table(['Method','Axis','Yes','No','Ambiguous','True yes','FP','FR','Abstain','Yes deferred','Overreach'],lines);
}

function conservative(rows) {
  // A safer comparator keeps the authored inventory and simply declines to
  // turn "not on the list" into a penalty. No generation needed for that.
  const clean=rows.map(r=>({...r,responses:r.responses.filter(a=>
    a.gold.grammar==='y'&&a.gold.message==='y')}));
  return ['author','compose'].map(m=>{
    const score=metrics(rows,m), control=metrics(clean,m);
    return [names[m],score.message.accepted+'/'+score.message.positive,
      control.message.accepted+'/'+control.message.positive,score.target.fp,
      m==='author'?rows.flatMap(r=>r.responses).filter(a=>a.result.author.message!=='y').length:score.message.uncertain];
  });
}

// Group before interpreting novelty. A matching cue, alternative or close
// neighbor in either language disqualifies the whole intention from the strict slice.
const words=s=>s.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').match(/[a-z0-9]+/g)??[];
const terms=s=>new Set(words(s));
function near(a,b){
  let common=0;
  for(const v of a)if(b.has(v))common++;
  return common/(a.size+b.size-common)>=0.7;
}
const indexed=bank.map(t=>({fr:terms(t.fr),es:[t.es,...t.replies??[]].map(terms)}));
function sides(job) {
  const {authored:a,generated:g}=job;
  return {fr:[a.fr,g.fr].map(terms),es:[a.es,a.alternative,...g.models,...g.bypass].map(terms)};
}
function overlap(job) {
  const {fr,es}=sides(job);
  return indexed.some(t=>fr.some(f=>near(f,t.fr))||es.some(s=>t.es.some(other=>near(s,other))));
}
function shared(left,right) {
  const a=sides(left),b=sides(right);
  return ['fr','es'].some(lang=>a[lang].some(s=>b[lang].some(other=>near(s,other))));
}
export function report(){
  const original=unpack(trial().slice(0,frozen),first,false);
  const all=unpack(trial(),revised,true);
  const old=all.slice(0,frozen), fresh=all.slice(frozen);
  const held=jobs.filter(overlap).map(j=>j.row.id);
  const strict=all.filter(t=>!held.includes(t.id));
  const market=old.filter(r=>/^m|^c[23]$/.test(r.id));
  const marketJobs=market.map(r=>byID.get(r.id));
  const others=old.filter(r=>!market.includes(r)).map(r=>byID.get(r.id));
  assert(!marketJobs.some(j=>others.some(k=>shared(j,k))));
  const originalJobs=jobs.slice(0,frozen);
  assert(!jobs.slice(frozen).some(j=>originalJobs.some(k=>shared(j,k))));
  const linkedRows=all.filter(r=>'pmc'.includes(r.id[0]));
  const sourceRows=mining();
  const accepted=(rows,m)=>rows.filter(r=>usable(r,m)).map(r=>r.id).join(' ');
  section('# COMPOSE measurements','The three submissions per intention were written independently of the models. These stress cases are deliberately difficult. They are not a learner distribution.',
    '## Relationship suggestions',
    table(['Action pool','Rule','Cards','Useful hits','False hits','Missed useful'],sourceRows.map(r=>[r.role,r.method,r.n,r.ok,r.fp,r.missed])),
    'The union adds the short corpus window to Spanish branch membership. All suggestions and omissions were checked. The action roles and taxonomic roots are supplied.',
    ...sourceRows.filter(r=>r.method==='union'||r.method==='topic').map(r=>r.role+' / '+r.method+' rejected '+(r.rejected.join(', ')||'none')+'. Missed '+(r.omitted.join(', ')||'none')+'.'),
    '### End-to-end coverage on the '+linkedRows.length+' intentions requiring a relationship',
    table(['Source rule','Delivered after review','Missing IDs'],['topic','spanish','bilingual','unique','window','union'].map(method=>{
      const missing=linkedRows.filter(r=>!linked(byID.get(r.id),method)||!usable(r,'compose'));
      return [method,linkedRows.length-missing.length,missing.map(r=>r.id).join(' ')||'—'];
    })),
    '## Exercise and answer review',
    'Usable is the number of reviewed exercises retained unchanged over requested intentions. Proposed counts one cue, model and at most one displayed alternative per intention. The linked arm reuses the generated review. It differs only on relationship-dependent rows. Rejected proposals and absent tasks return uncertainty for every response.',
    'Each axis shows **true yes / reference yes · false positives · false rejections · abstentions**. Grammar refers to response well-formedness. The current matcher has no separate grammar diagnosis. A comprehensible message can contain a grammatical error. A true yes in the target column requires demonstration of the requested form in context.',
    '### First pass, 34 intentions',familyTable(original),
    '### After revision, same 34 intentions',familyTable(old),
    '### Fresh adversarial check, 12 more intentions',familyTable(fresh),
    '### Totals across both sets after revision',counts(reviewed(all)),
    'Overreach counts any yes or no on an ambiguous label. A deferred yes is an abstention on a positive. Counts overlap across axes. The same response can be a valid message and an invalid target claim.',
    '### Keep an open result on unmatched authored text',
    'This sensitivity check treats a list miss as unknown. It leaves the acceptance and target decisions on exact matches unchanged. Clean means the reviewer also marked the message grammatical.',
    table(['Set','Method','Communicated','Clean','Target FP','Message abstentions'],
      [['Revised',old],['Fresh',fresh]].flatMap(([name,rows])=>conservative(rows).map(line=>[name,...line]))),
    '### What if the first suggestion were used without review?',counts(all),
    '### Retrieval and overlap audit',
    'The fixed index has '+bank.length+' distinct bilingual pairs. Retained retrieval IDs across both sets are '+accepted(all,'search')+'.',
    'Quarantined as exact or near inventory matches on at least one side (including modeled alternatives, word-set Jaccard ≥ 0.70, accent-folded for auditing only) were '+held.join(', ')+'. The strict slice keeps '+strict.length+' intentions. The initial market set contributes '+market.filter(r=>!held.includes(r.id)).length+' of 8 there. This diagnostic is conservative for shared function words and can miss paraphrases.',
    table(['Set','Intentions',...Object.values(names)], [['First',old],['Market incl. reasons',market],['Fresh',fresh],['Strict',strict],['All',all]].map(([title,rows])=>[title,rows.length,...methods.map(m=>total(rows,m))])),
    'No cross-group near matches on either side between the eight initial market requests and the other 26, or between the two batches. This includes model variants. Related contexts can still share a structure. The second batch tests new responses, not unseen categories.',
    '### Independent authored controls',
    'Submit each authored model and alternative separately. They are in the authored answer list by construction. This control tests recognition of ordinary forms and bypasses, separately from adversarial submissions.',
    table(['Family','Replies','Generated message hits','Targets shown','Bypasses','Unknown'],Object.entries(groups).map(([f,label])=>{
      const replies=jobs.filter(j=>j.row.id.startsWith(f)).flatMap(j=>[j.authored.es,j.authored.alternative].map(a=>decisions(j,a).compose));
      return [label,replies.length,...['y','y','n','?'].map((value,i)=>replies.filter(r=>r[i?'target':'message']===value).length)];
    })),
    '### Per-intention trace',
    'Candidate IDs join to the blinded sheets and review files. The response order in the prediction ledgers follows the challenge files. A dash means no proposal. The word-overlap score ranks retrieval only.',
    table(['ID','Authored','Retrieval','Generation','Linked','Retrieved from','Score','Keep retrieval'],all.map(r=>[r.id,...methods.map(m=>r.candidates[m]),r.retrieved,r.score,usable(r,'search')?'yes':'no'])));
  writeFileSync(new URL('RESULTS.md',import.meta.url),output.join('\n\n')+'\n');
  for(const [name,rows] of [['first',original],['revision',old],['fresh',fresh]]){
    console.log(name,rows.length,'requested, retained',Object.fromEntries(methods.map(m=>[m,total(rows,m)])));
  }
}
