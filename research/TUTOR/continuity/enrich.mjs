import {resolveVerb} from '../../../js/verb-roster.js'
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
  if(/ (de|para|a|por|en|con|sin)$/u.test(es)||/ (de|à|pour|avec|sans)$/u.test(fr))return
  // Bare imported instruction fragments can participate without a lesson.
  // Do not infer a form for reflexives or change the supplied inflection.
  if(!card.example&&/^[\p{L} ]+$/u.test(es)&&/^[\p{L} ’'-]+$/u.test(fr)){
    const free=(id,opening,cue,model,parts=[])=>{
      const q=task(id+'/'+k,id,opening,cue,model,[k,...parts])
      q.source='raw construction'
      b.add(q)
    }
    // A Spanish homograph alone (pilar) does not license an activity.
    // Require separate evidence about the intended sense or the French head.
    const verb=resolveVerb(es.split(' ')[0],card)
    const corroborated=card.pos==='Verbe'||card.frInfinitive===true||
      !verb?.imported&&verb?.fr&&verb.fr.split(' ')[0]===fr.split(' ')[0]
    if(verb&&corroborated&&/^[\p{L}]+(?:er|ir|re)(?: |$)/u.test(fr)){
      free('volunteer','¿Quién se encarga de eso?', 'Je vais '+fr+'.','Voy a '+es+'.',['plan'])
      free('assignment','¿Qué te toca hacer hoy?', 'Aujourd’hui, je dois '+fr+'.','Hoy tengo que '+es+'.')
    }else if(/^(en|a) /u.test(es)&&/^(en|à) /u.test(fr)){
      free('alter','¿Así está bien?', 'Non, plutôt '+fr+'.','No, mejor '+es+'.')
      free('instruction','¿Cómo lo prefieres?',fr[0].toUpperCase()+fr.slice(1)+', s’il te plaît.',
        es[0].toUpperCase()+es.slice(1)+', por favor.')
    }
  }
  if(!/^(?:la|el|los|las) [\p{L} ]+$/u.test(es)||links==='catalog'&&card.pos!=='Nom'||
    !/^(?:(?:le|la|les) |l[’'])[\p{L} ’'-]+$/u.test(fr))return
  const plural=/^l[ao]s /.test(es), pluralFr=fr.startsWith('les ')
  const add=(id,opening,cue,model,parts)=>{
    const q=task(id+'/'+k,id,opening,cue,model,[k,...parts])
    q.source=links==='catalog'?'catalog':'surface'
    b.add(q)
  }
  add('report','Estamos preparando una revista. ¿Sobre qué piensas escribir?',
    'Si j’ai le temps, je vais faire un reportage sur '+fr+'.',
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
      if(jump===1){
        const afterDe=s=>s.replace(/^el /u,'del ').replace(/^(?!del )/u,'de ')
        q.variants=[{answer:'Primero voy a hablar '+afterDe(a.es)+' y después '+afterDe(z.es)+'.',overrides:{}}]
      }
      // One changed article is a reason to probe that referent. It can
      // change the sense, so this local aligned fixture cannot penalize it.
      q.articleSpans=[[k,a.es],[l,z.es]]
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
    if(t.format==='production'&&t.skills.length===1){
      const s=t.model
      const m=s.match(/^(El|La|Los|Las|Ese|Esa|Este|Esta) ([^,.]{2,45}?) (es|son|está|están) ([^,.]+)\.$/u)
      const subject=m&&m[1].toLowerCase()+' '+m[2]
      const show=(label,line)=>{t.opening=line;t.context=label;t.format='reply'}
      const c=b.cards.get(t.skills[0])
      if(m&&t.pos==='Adjectif')show('description','¿Cómo '+m[3]+' '+subject+'?')
      else if(/^(Voy a |Vamos a |Tengo que |Tenemos que |Podemos )/u.test(s))show('next action','¿Qué propones?')
      else if(/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:amos|imos|é|í) /u.test(s)&&
        !/^Aquí /u.test(s)&&!t.id.includes('|pres|')&&
        (/[éí] /u.test(s.split(' ').slice(0,1).join(' ')+' ')||/avons |sommes |hier/i.test(t.cue)))show('debrief','¿Qué pasó?')
      else if(t.pos==='Verbe'&&c){
        const first=b.tasks.get('unit/'+c.es+'|pres|0')?.model
        if(first&&s.toLowerCase().startsWith(first+' '))
          show('story','Tú protagonizas la historia. ¿Qué pasa ahora?')
        else if(/^(?:J’|Je )/.test(t.cue)&&/^[A-Z][a-záéíóúñ]+o /.test(s))
          show('routine','¿Qué tienes en mente?')
      }
    }
    if(t.opening){
      const tokens=x=>' '+x.toLowerCase().replace(/[^\p{L}]+/gu,' ').trim()+' '
      const leaks=line=>t.skills.some(k=>tokens(line).includes(tokens(b.tasks.get('unit/'+k).model.replace(/^(el|la|los|las|un|una) /u,''))))
      if(leaks(t.opening)&&['description','next action','debrief','routine'].includes(t.context)){
        t.opening=''
        t.format='production'
      }else if(leaks(t.opening)){
        const backups=t.context==='follow-up'?['¿Alguna pregunta?']:['¿Qué propones?']
        t.opening=[...backups,'Te escucho.','Adelante.'].find(x=>!leaks(x))||''
      }
    }
  }
}
