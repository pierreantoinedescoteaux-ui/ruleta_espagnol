// Optional read-only COMPOSE/REUSE consumer. Install the entire supply once,
// including competitors for the same target. No selected answers in the feed.
import {course,task,norm} from './tasks.mjs'
import {receive} from './handoff.mjs'
import {surface} from './novelty.mjs'
import {interpret} from './conversation.mjs'

function link(key,tip,cue,model){
  const basic=task(key,'lien · '+key,cue,model,{format:'gap'})
  return {key,basic,tip,gaps:[basic],full:[],type:'construction'}
}

export function register(cards,pairs){
  const extras=[
    link('recipient','Indique à qui cela plaît.','Cela me plaît. ___ gusta.','me'),
    link('reason','Introduis la raison avec porque.','Je reste parce que je veux lire. Me quedo ___ quiero leer.','porque')
  ]
  const bank=course(cards,extras)
  // Same fixed sequence in the missing, reference and discovery arms.
  bank.path.splice(-extras.length)
  bank.path.splice(10,0,...extras.map(e=>e.key))
  const accepted=[],seen=new Set(),skips={}
  const reject=reason=>skips[reason]=(skips[reason]??0)+1
  for(const [request,t] of pairs){
    const k=request.item
    if(!t?.es||!t.fr){reject('missing');continue}
    if(t.keys?.[0]!==k||!bank.byKey.has(k)||request.facts?.[k]?.roles?.[request.role]!==true){
      reject('unbound');continue
    }
    const slot=receive({...t,target:'lexeme'},{locations:[]})?.q
    if(!slot?.skills.every(x=>bank.byKey.has(x))){reject('unsupported');continue}
    const label=norm(t.es)
    if(seen.has(label)){reject('repeated');continue}
    seen.add(label)
    const row=bank.byKey.get(k)
    const question=({
      wear:'¿Qué ropa eliges?',carry:'¿Qué necesitas para salir?',eat:'¿Cuál es tu elección para comer?',
      drink:'¿Qué bebida prefieres?',ride:'¿Qué transporte escoges?',activity:'¿Cuál es tu plan?'
    })[request.role]+' Explica tu elección.'
    const concise=t.fr.split(',')[0]+'… · '+request.lexeme.fr
    const q={...slot,opening:question,registered:t,identity:surface(t.es),
      intention:bank.exposed(concise).includes(k)?undefined:concise}
    // Interleave just after a first application. Keep related replies,
    // contrasts, the existing vocabulary card and the fixed course intact.
    if(!row.imported)row.imported=[]
    row.imported.push(q)
    accepted.push(q)
  }
  for(const row of bank.byKey.values()){
    if(!row.imported)continue
    row.full.splice(1,0,...row.imported)
  }
  return {bank,accepted,skips}
}

export function readTurn(index,reader,q,answer,help=[]){
  if(q.clarify){
    const i=q.models.findIndex(x=>norm(x)===norm(answer))
    return [q,{message:i<0?'unknown':'met',help,evidence:{},reference:['objects','action'][i]}]
  }
  if(!q.registered)return interpret(index,q,answer,help)
  const raw=reader(q.registered,answer,help)
  const result=receive({...q.registered,target:'lexeme'},{...raw,help},answer,q)
  if(!result)return [q,{message:'unknown',help,evidence:{}}]
  return [q,result.o]
}
