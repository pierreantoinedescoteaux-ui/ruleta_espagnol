import {aligned} from './align.mjs'
import {build,part,choice,finish,norm} from './parts.mjs'
import {observe} from './read.mjs'

export const full=['description','preference','comparison','plan','condition','past','reason']
export const books={es:'los libros',fr:'les livres'}
export const library={es:'a la biblioteca',fr:'à la bibliothèque'}
export const fine={es:'evitar una multa',fr:'éviter une amende'}
export const tomorrow={es:'mañana',fr:'demain'}
export function ongoing(span,{es='vivimos',fr='nous habitons',person='nous',place={es:'en Cali',fr:'à Cali'}}={}) {
  return finish({person,context:'residence',target:'duration',span},[
    part('ongoing',es,fr,{actor:'independent'}), part('place',place.es,place.fr,{place:'independent'}),
    part('duration','desde hace '+span.es,'depuis '+span.fr,{duration:'independent',quantity:'independent'})
  ],{action:es,place:place.es,quantity:span.es,person})
}
export function trial(byEs,spans) {
  const item=byEs('las botas'), role='wear'
  const plan={role,item,parts:['plan']}
  const colors=['rojo','negro']
  return [
    build({...plan,parts:full,colors,target:'pronoun'}),
    build({...plan,item:byEs('los calcetines'),parts:['plan','description'],colors:['blanco'],target:'color'}),
    build({...plan,parts:['preference','description'],colors:['rojo'],target:'number'}),
    build({item:byEs('correr'),role:'activity',parts:['desire'],time:tomorrow,target:'desire'}),
    ongoing(spans.find(q=>q.unit==='month'&&q.number===3)),
    build({item:books,role:'return',qty:{es:'dos',fr:'deux'},parts:['plan','description','purpose'],colors:['azul'],
      purpose:fine,time:tomorrow,place:library,context:'library',target:'purpose'}),
    build({...plan,target:'pronoun'}),
    build({role:'buy',item:byEs('un mango'),colors:['blanco'],parts:['plan','description'],target:'color'})
  ]
}
// A separate contrast set for the same intention. No reference answers or
// labels are consulted. Suppress credit on a unique but contradicted reading.
export function interpret(t,answer,help=[]) {
  const direct=observe(t,answer,help)
  if(!t?.nodes||typeof answer!=='string'||direct.locations.length)return direct
  if(t.spec.span){
    const [v,place,d]=t.nodes
    const qty=t.spec.span.es
    const variants=[
      [part('ongoing','llevamos',v.fr,{actor:'independent'}),
       part('duration',qty+' viviendo',d.fr,{duration:'bypassed',quantity:'independent'}),place],
      [part('duration','hace '+qty+' que',d.fr,{duration:'bypassed',quantity:'independent'}),v,place]
    ]
    for(const nodes of variants){
      const r=observe({...t,nodes},answer,help)
      if(r.locations.length)return r
    }
  }
  return aligned(t,answer,help)||direct
}
