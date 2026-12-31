// Read-only export of the course a new learner follows today: ordered stops with the Spanish each one teaches.
// Usage: node course.mjs > WORK/course.json
import {unitPath} from '../../../js/unit-path.js';
import {load} from '../../../js/store.js';
import {topicEntry} from '../../../js/topics.js';
import {progression} from '../../../js/levels.js';
import {keyFor} from '../../../js/stars.js';
import {lessons} from '../../../js/rule-data.js';
import * as V from '../../../js/verbs.js';
import {resolveVerb} from '../../../js/verb-roster.js';
import {conjugate} from '../../../js/conjugate.js';
const st=load(),out=[],verbs=Object.values(V).find(x=>Array.isArray(x)&&x[0]?.inf);
const byInf=new Map(verbs.map(v=>[v.inf,v]));
const forms=(v,t)=>{const f=conjugate(v,t);return Array.isArray(f)?f:Object.values(f)};
for(const r of unitPath(st)){
  const o={id:r.id,title:r.title,kind:r.kind,city:r.city,order:r.order,teaches:[]};
  if(r.kind==='topic'){const {topic}=topicEntry(r.id,st),p=progression(topic,st);
    for(const c of new Map(topic.items.map(c=>[keyFor(c),c])).values())o.teaches.push([c.es,p.rankOf(c)]);
  }else if(r.kind==='grammar'){const l=lessons.find(l=>'rule-'+l.id===r.id);
    for(const it of l?.items||[])if(it.es)o.teaches.push([it.es,1]);else if(it.answer)o.teaches.push([it.answer,1]);
  }else{const [v,t]=r.id.split('|');o.tense=t;
    const model=v.startsWith('-')?({'-ar':'hablar','-er':'comer','-ir':'vivir'})[v]:v;const x=byInf.get(model)||resolveVerb(model);
    o.pattern=v.startsWith('-');
    if(x){const f=forms(x,t);o.verb=model;o.teaches=f.map(s=>[typeof s==='string'?s:JSON.stringify(s),1]);}else o.missing=true;}
  out.push(o);
}
console.log(JSON.stringify(out));
