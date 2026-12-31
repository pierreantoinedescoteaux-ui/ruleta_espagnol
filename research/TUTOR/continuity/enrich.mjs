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
  if(/ (de|para|a|por|en|con|sin)$/u.test(es)||/ (de|à|pour|avec|sans)$/u.test(fr))return
  const plural=/^l[ao]s /.test(es), pluralFr=fr.startsWith('les ')
  const add=(id,opening,cue,model,parts)=>{
    const q=task(id+'/'+k,id,opening,cue,model,[k,...parts])
    q.source=links==='catalog'?'catalog':'surface'
    b.add(q)
  }
  add('report','Estamos preparando una revista. ¿Sobre qué piensas escribir?',
    'Si j’ai le temps'+', je vais faire un reportage sur '+fr+'.',
    'Si tengo tiempo, voy a hacer un reportaje sobre '+es+'.',['condition','plan'])
  add('taste','En esta exposición hay de todo. ¿Qué destacarías?',fr[0].toUpperCase()+fr.slice(1)+(pluralFr?' me plaisent':' me plaît')+'.',
    'Me gusta'+(plural?'n':'')+' '+es+'.',['number'])
  add('read','La biblioteca ya casi cierra. ¿Por qué quieres ir?',
    'Parce que j’ai envie de lire quelque chose sur '+fr+'.',
    'Porque tengo ganas de leer algo sobre '+es+'.',['reason','desire','link'])
}

// Linear number of optional joint probes. Neighbours are proposals, never
// evidence. Each question needs a second independently retrievable word.
export function pairUses(b,task){
  const nouns=[...b.cards].filter(([k])=>b.tasks.has('taste/'+k))
  const de=fr=>fr.startsWith('le ')?'du '+fr.slice(3):fr.startsWith('les ')?'des '+fr.slice(4):'de '+fr
  for(let i=0;i<nouns.length;i++){
    const [k,a]=nouns[i]
    for(const jump of [1,4]){
      if(!nouns[i+jump])continue
      const [l,z]=nouns[i+jump]
      if(a.es.includes(z.es)||z.es.includes(a.es)||a.fr.includes(z.fr)||z.fr.includes(a.fr))continue
      const q=jump===1?task(JSON.stringify(['agenda',k,l]),'agenda',
        '¿En qué orden presentamos los temas?',
        'D’abord, je vais parler '+de(a.fr)+', puis '+de(z.fr)+'.',
        'Primero voy a hablar sobre '+a.es+' y después sobre '+z.es+'.',[k,l,'plan']):
        task(JSON.stringify(['interests',k,l]),'interests',
          'Solo nos queda tiempo para un tema. ¿Cuál prefieres?',
          a.fr[0].toUpperCase()+a.fr.slice(1)+(a.fr.startsWith('les ')?' m’intéressent':' m’intéresse')+' plus que '+z.fr+'.',
          'Me interesa'+(/^l[ao]s /.test(a.es)?'n':'')+' más '+a.es+' que '+z.es+'.',[k,l,'compare'])
      q.pair=true
      b.add(q)
    }
  }
  // A real question can itself be the learner's response to a partner.
  for(const t of b.tasks.values()){
    if(t.format==='production'&&/^¿[^?¿]+\?$/u.test(t.model)&&/\?$/u.test(t.cue)){
      t.opening='¿Qué más quieres saber?'
      t.context='follow-up'
      t.format='reply'
    }
    if(t.opening){
      const tokens=x=>' '+x.toLowerCase().replace(/[^\p{L}]+/gu,' ').trim()+' '
      const leaks=line=>t.skills.some(k=>tokens(line).includes(tokens(b.tasks.get('unit/'+k).model)))
      if(leaks(t.opening))t.opening=['¿Alguna pregunta?','Te escucho.','Adelante.'].find(x=>!leaks(x))||''
    }
  }
}
