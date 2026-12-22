// Editorial rehearsal only. No new runtime slots or learner scores.
// Audits two constraints that an order template cannot teach. Use approved
// bilingual identities AND grammatical properties, never a category alone.
import assert from 'node:assert/strict';
import { audit } from './metadata.mjs';
import { competencies } from '../js/competencies.js';
import { readingGloss, dictionaryGloss } from '../js/gloss.js';

const {active}=audit();
const id=(es,fr)=>JSON.stringify([es,fr]);
const roles={
  pain:{
    path:'Parties du corps', task:'a2-pharmacie',
    ids:[id('la muñeca','le poignet'),id('la rodilla','le genou'),id('el tobillo','la cheville'),
      id('la garganta','la gorge'),id('la mano','la main'),id('el codo','le coude')]
  },
  closure:{
    path:'Randonnée',task:'a2-detour',
    ids:[id('el camino','le chemin'),id('el puente','le pont'),id('el sendero','le sentier'),
      id('la subida','la montée'),id('la bajada','la descente')]
  }
};
function eligible(role,card){
  return role.ids.includes(card.id) && card.id===id(card.es,card.fr)
    && card.pos==='Nom' && card.paths.some(p=>p.includes(role.path))
    && card.number==='singular' && card.genders.length===1
    && ['m','f'].includes(card.genders[0])
    && card.article===(card.genders[0]==='f'?'la':'el') && card.es.startsWith(card.article+' ');
}
const cap=s=>s[0].toUpperCase()+s.slice(1);
const line=(es,fr)=>({es,fr});
const since=[line('desde ayer','depuis hier'),line('desde esta mañana','depuis ce matin')];
const when=[line('por la mañana','le matin'),line('por la tarde','l’après-midi')];
const returnLine=line('¿Puede repetir más despacio, por favor?','Pouvez-vous répéter plus lentement, s’il vous plaît ?');
const goodbye=line('Gracias por la información.','Merci pour les renseignements.');
function pharmacy(c,i){
  const where=c.fr.replace(/^le /,'au ').replace(/^la /,'à la ');
  const d=since[i];
  return {
    open:line('¿Qué le duele?', 'Où avez-vous mal ?'),
    say:line('Me duele '+c.es+'.','J’ai mal '+where+'.'),
    ask:line('¿Desde cuándo?', 'Depuis quand ?'),
    explain:line(cap(d.es)+'. ¿Dónde queda el centro de salud?',cap(d.fr)+'. Où se trouve le centre de santé ?'),
    answer:line('Está al lado del parque.','Il est à côté du parc.'),
    repeat:line('Junto al parque.','Juste à côté du parc.'),
    revise:line('¿Y si el centro está cerrado?', 'Et si le centre est fermé ?'),
    respond:line('Hay otro en la plaza.','Il y en a un autre sur la place.')
  };
}
function route(c,i){
  const end=c.genders[0]==='f'?'a':'o',frEnd=c.fr.startsWith('la ')?'e':'';
  return {
    open:line('¿Adónde va?', 'Où allez-vous ?'),
    say:line('Voy a la cascada. ¿Puedo pasar por '+c.es+'?', 'Je vais à la cascade. Je peux passer par '+c.fr+' ?'),
    ask:line('¿A qué hora piensa salir?', 'À quelle heure comptez-vous partir ?'),
    explain:line('Quiero salir '+when[i].es+'.','Je veux partir '+when[i].fr+'.'),
    answer:line(cap(c.es)+' está cerrad'+end+'. Puede ir por el pueblo.',cap(c.fr)+' est fermé'+frEnd+'. Vous pouvez passer par le village.'),
    repeat:line('Tiene que pasar por el pueblo.', 'Il faut passer par le village.'),
    revise:line('Pero solo tengo una hora. ¿Me alcanza el tiempo?', 'Mais je n’ai qu’une heure. Est-ce suffisant ?'),
    respond:line('Sí, son veinte minutos a pie.', 'Oui, c’est à vingt minutes à pied.')
  };
}
function exchange(key,c,i,band,branch){
  if(!eligible(roles[key],c))throw Error('Unapproved role for '+key);
  const s=(key==='pain'?pharmacy:route)(c,i);
  const path=[s.open,s.say,s.ask,s.explain,s.answer];
  if(branch==='repeat')path.push(returnLine,s.repeat);
  if(branch==='exit')return path.concat(goodbye);
  if(band==='A2')path.push(s.revise,s.respond);
  return path.concat(goodbye);
}
const show=process.argv.includes('--examples');
const missing=new Set(),counts={};
for(const [role,r] of Object.entries(roles)){
  assert.ok(competencies.some(t=>t.id===r.task && t.skill==='interact'));
  const pool=active.filter(c=>eligible(r,c));
  assert.deepEqual(new Set(pool.map(c=>c.id)),new Set(r.ids));
  const seen=new Set();
  const first=pool[0];
  for(const bad of [{fr:'la poupée'},{number:'plural'},{genders:[]},{paths:[]},{article:'las'},{pos:'Verbe'}])
    assert.throws(()=>exchange(role,{...first,...bad},0,'A1','exit'));
  for(const c of pool)for(const i of [0,1])for(const band of ['A1','A2'])for(const branch of ['complete','repeat','exit']){
    // An early exit is shared between levels. Only the changed-detail branch
    // distinguishes A2 from A1. Count unique exchanges once.
    const path=exchange(role,c,i,band,branch);
    seen.add(JSON.stringify(path));
    if(show && c.id===r.ids[0] && !i && band==='A2' && branch==='repeat')console.table(path);
    assert.equal(path.at(-1),goodbye);
    if(branch==='exit')assert.equal(path.length,6);
    for(const {es,fr} of path){
      assert.ok(es && fr && !/undefined|___/.test(es+fr));
      for(const m of es.matchAll(/\p{L}+/gu)){
        const word=m[0];
        if(!readingGloss({word,before:es.slice(0,m.index),after:es.slice(m.index+word.length)}).lines.length
            && !await dictionaryGloss(word))missing.add(word);
      }
    }
  }
  assert.equal(seen.size,8*pool.length);
  counts[r.task]={roles:pool.length,distinct:seen.size};
}
console.log(counts,'unresolved in drafts',Array.from(missing));
if(missing.size)process.exitCode=1;
