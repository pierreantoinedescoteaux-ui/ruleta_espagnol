// Deterministic fixture producer. New subject matter is data. Aesthetic rank
// cannot ban an ordinary literal meaning. No attempt inferred from a neighbour.
import {SUBJECTS} from '../../../js/verbs.js'
import {hasExample,example} from '../../../js/sentences.js'
export function contexts(b,t,v,form,i){
  if(!hasExample(v.inf))return
  for(const variant of [0,1]){
    const {es,fr}=example(v,t.tense,SUBJECTS.find(x=>x.f===i),form,variant)
    if(es&&fr&&!/undefined|null/.test(es+fr))
      b.add({id:t.id+'/in/'+variant,skills:t.skills,format:'production',cue:fr,opening:'',
        model:es,context:'use '+variant})
  }
}
export function expand(b,card,k,links,task){
  if(links==='missing')return
  const {es,fr}=card
  if(!/^(?:la|el|los|las) [\p{L} ]+$/u.test(es)||links==='catalog'&&card.pos!=='Nom'||
    !/^(?:(?:le|la|les) |l[’'])[\p{L} ’'-]+$/u.test(fr))return
  const plural=/^l[ao]s /.test(es), pluralFr=fr.startsWith('les ')
  const add=(id,opening,cue,model,parts)=>{
    const q=task(id+'/'+k,id,opening,cue,model,[k,...parts])
    q.source=links==='catalog'?'catalog':'surface'
    b.add(q)
  }
  add('report','¿Cuál va a ser el tema de tu reportaje?',
    'Si j’ai le temps'+', je vais faire un reportage sur '+fr+'.',
    'Si tengo tiempo, voy a hacer un reportaje sobre '+es+'.',['condition','plan'])
  add('taste','¿Qué te gusta de este lugar?',fr[0].toUpperCase()+fr.slice(1)+(pluralFr?' me plaisent':' me plaît')+'.',
    'Me gusta'+(plural?'n':'')+' '+es+'.',['number'])
  add('read','¿Por qué vas a la biblioteca?',
    'Parce que j’ai envie de lire quelque chose sur '+fr+'.',
    'Porque tengo ganas de leer algo sobre '+es+'.',['reason','desire','link'])
}
