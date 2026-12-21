// One dialogue planner for categories, subjects and places. The renderer
// consumes the same turn/choose protocol as the hand-authored exchanges.
import { intentExchange, validOpenings } from './intent.js';
import { roles, diversions, bindings } from './social-data.js';

const line=(es,fr,...alternatives)=>({es,fr,alternatives});
const spell=([es,fr],item)=>line(es.replace('@',item.es),fr.replace('@',item.fr));
const grammar=(inf,person=0,tense='pres')=>({inf,person,tense});
const days=[line('el viernes','vendredi'),line('el sábado','samedi'),line('el domingo','dimanche')];
const hours=[line('a las cuatro','à quatre heures'),line('a las cinco','à cinq heures'),line('a las seis','à six heures')];
// A question can be neutral, or contain separate familiar and polite pairs.
const questionFor=(row,polite)=>line(...(polite && row.length===4?row.slice(2):row.slice(0,2)));
const without=(list,item)=>list.filter(x=>x!==item);
const combine=(a,b)=>({...line(a.es+' '+b.es,a.fr+' '+b.fr),...(a.local?{local:a.local}:{})});
const sample=(list,random)=>list[Math.floor(random()*list.length)];

// Used by the editor for drafts and the app for approved combinations.
// Require an exact bilingual sense, sufficient options and reviewed frames.
const tuple=(row,n=2)=>Array.isArray(row) && row.length===n && row.every(v=>typeof v==='string' && v.trim());
const list=(rows,n=2)=>Array.isArray(rows) && rows.length>0 && rows.every(row=>tuple(row,n));
// Safe verbs can be shared by all terms. Where combinations matter, each
// bilingual sense must carry its own reviewed actions. The optional French
// object handles transformations like « des squats » → « dix squats ».
const actionsFor=(role,es)=>Array.isArray(role.actions) ? role.actions : role.actions?.[es];
function planFor(role,item,index){
  const actions=actionsFor(role,item.es);
  const [verb,frVerb,object]=actions[index%actions.length];
  const [es,fr]=role.surface?.[item.es] || [item.es,item.fr];
  return line(verb+' '+es,frVerb+(frVerb.endsWith('’')?'':' ')+(object || fr));
}
// Check what the learner will actually see in each language, including
// transformed articles, counted objects and elided French prepositions.
function distinct(rows){
  return [0,1].every(i=>new Set(rows.map(row=>row[i].trim().toLowerCase().normalize())).size===rows.length);
}
const framePair=row=>row.slice(0,2).every(x=>x.split('@').length===2);
const applies=(follow,es,verb)=>follow.terms.includes(es) && (!follow.afterActions || follow.afterActions.includes(verb));
function validFollow(role,ids,f){
  if(!tuple([f?.aim,f?.instruction]) || !(tuple(f.question) || tuple(f.question,4)) ||
    !list(f.options,4) || f.options.length<2 || !distinct(f.options) ||
    !Array.isArray(f.terms) || !f.terms.length || !f.terms.every(es=>ids.has(es)))return false;
  if(!f.afterActions)return true;
  if(!Array.isArray(f.afterActions) || !f.afterActions.length)return false;
  // Every declared term and every action must participate in a legal pair.
  const matches=(es,action)=>actionsFor(role,es).some(([verb])=>verb===action);
  return f.afterActions.every(action=>f.terms.some(es=>matches(es,action))) &&
    f.terms.every(es=>f.afterActions.some(action=>matches(es,action)));
}
export function validRole(r){
  const side=diversions[r?.side];
  if(r?.openings && !validOpenings(r.openings))return false;
  if(r?.narrow && (!validOpenings(r.narrow.openings) || !Array.isArray(r.narrow.terms) ||
    !list(r.terms) || !r.narrow.terms.every(term=>r.terms.some(([es])=>es===term))))return false;
  if(r?.openings && !r.actions && !r.reason)return !!side && list(r.terms) && r.terms.length>=2 && distinct(r.terms);
  if(!r || !list(r.terms) || !list(r.reason,4) || r.reason.length<2 ||
     !tuple(r.question,4) || ![r.formal,r.outing,r.place,r.alternative,r.blocked,r.conflict].every(row=>tuple(row)))return false;
  if(!distinct(r.reason) || (r.sentenceFrames && (!list(r.sentenceFrames,4) || r.sentenceFrames.length!==4 ||
    !r.sentenceFrames.every(framePair))))return false;
  const ids=new Set(r.terms.map(([es])=>es));
  if(ids.size!==r.terms.length || ids.size<2)return false;
  for(const table of [r.surface,r.introduce,Array.isArray(r.actions)?null:r.actions]){
    if(table && Object.keys(table).some(key=>!ids.has(key)))return false;
  }
  if(r.surface && !Object.values(r.surface).every(v=>tuple(v)))return false;
  if(!distinct(r.terms.map(([es,fr])=>r.surface?.[es] || [es,fr])))return false;
  const plans=[];
  for(const [es,fr] of r.terms){
    const actions=actionsFor(r,es);
    if(!Array.isArray(actions) || !actions.length || !actions.every(pair=>tuple(pair) || (!Array.isArray(r.actions) && tuple(pair,3))))return false;
    actions.forEach((_,i)=>{
      const plan=planFor(r,{es,fr},i);
      plans.push([plan.es,plan.fr]);
    });
  }
  if(!distinct(plans))return false;
  if(r.followUps && (!Array.isArray(r.followUps) || !r.followUps.every(f=>validFollow(r,ids,f))))return false;
  if((r.opening || r.advice) && (!tuple(r.opening,4) || !tuple(r.advice,4)))return false;
  if(!side || !tuple(side.formal) || !tuple(side.prompt) || !tuple(side.frame) ||
     !framePair(side.frame) || !list(side.choices,4) || side.choices.length<2 || !distinct(side.choices))return false;
  if(r.introduce && !r.terms.every(([es])=>tuple(r.introduce[es],4) && tuple(r.surface?.[es])))return false;
  return true;
}
export function matchRoles(items,library=roles) {
  return Object.entries(library).flatMap(([key,role])=>{
    if(!validRole(role))return [];
    const matching=terms=>terms.map(([es,fr])=>items.find(c=>c.es===es && c.fr===fr)).filter(Boolean);
    const pool=matching(role.terms);
    const support=matching(role.cues || []);
    return pool.length>=2 ? [{...role,key,pool,support}] : [];
  });
}
export function socialRoles(id,items){
  return matchRoles(items).filter(r=>bindings[id]?.includes(r.key));
}

// Keep proposed and accepted values separate. A new practice sheet creates
// a fresh memory object. Never store a transcript or infer a preference from
// a rejected transcript, a model answer or a cancelled scene.
export function socialExchange(available,{sequence=0,level=1,focus='',random=Math.random,memory={},scope}={}){
  if(!available.length)throw new RangeError('Aucun scénario vérifié');
  const pick=list=>sample(list,random);
  const advanced=level===3 || level===0;
  const novice=level===1;
  const scoped=available.map(r=>({...r,pool:r.pool.filter(c=>!scope || scope.includes(c))})).filter(r=>r.pool.length>=2);
  if(!scoped.length)throw new RangeError('Pas assez de choix dans ce niveau');
  const role=scoped.find(r=>r.pool.some(c=>c.es===focus)) || scoped[sequence%scoped.length];
  const {pool,outing,place,reason,side}=role;
  const last=memory[role.key];
  const prior=pool.find(c=>c.es===last?.es);
  const first=pool.find(c=>c.es===focus) || pick(without(pool,prior));
  const other=prior && prior!==first ? prior : pick(without(pool,first));
  const pair=random()<.5 ? [first,other] : [other,first];
  // A narrow strength set or a focused Mix task still needs the specific
  // movement. In a broad setting, rotate openers with the existing activities.
  const hasCue=!role.cues || role.support?.some(card=>!scope || scope.includes(card));
  if(role.openings && (!role.actions || (!focus && hasCue && sequence%(role.openings.length+1)!==role.openings.length))){
    return intentExchange(role,{sequence,level,focus,memory,scope,pair,surface});
  }
  const tone=['friendly','brief','polite'][sequence%3];
  const polite=tone==='polite';
  const brief=tone==='brief';
  const conflict=random() < (novice ? .09 : advanced ? .68 : .34);
  const switchPlace=conflict && random()<.5;
  const recommendation=sequence%2===1;
  // Rotate action variants across question types as well as across sessions.
  const cycle=Math.floor(sequence/scoped.length);
  const actionIndex=cycle+Math.floor(cycle/4);
  function surface(item){
    return role.surface?.[item.es] ? line(...role.surface[item.es]) : item;
  }
  const introducing=!!role.introduce;
  function partner(item){
    const terms=role.introduce[item.es];
    return line(...(polite?terms.slice(2):terms.slice(0,2)));
  }
  const plan=item=>planFor(role,item,actionIndex);
  const de=text=>(/^[aeioué]/i.test(text)?'d’':'de ')+text;
  const previous=prior && !introducing ? planFor(role,prior,last.actionIndex ?? 0) : null;
  const intro=previous ? line('La última vez hablamos de '+previous.es+'.',
    'La dernière fois, on a parlé '+de(previous.fr)+'.') : null;
  let agreed;
  function ask(aim,prompt,instruction,options,form){
    return {aim,prompt,instruction,options,grammar:form};
  }
  function* introduce(){
    const who=polite?line('¿A quién me quiere presentar?', 'Qui souhaitez-vous me présenter ?')
      :line('¿A quién me quieres presentar?', 'Tu veux me présenter qui ?');
    const lead=prior?combine(line('¡Qué bueno volver a vernos!', 'Ça fait plaisir de se revoir !'),who):who;
    const options=pair.map(card=>{
      const {es,fr}=surface(card);
      return {...line((polite?'Le':'Te')+' quiero presentar a '+es+'.',
        (polite?'Je veux vous présenter ':'Je veux te présenter ')+fr+'.',
        'Quiero presentar'+(polite?'le':'te')+' a '+es+'.','A '+es+'.'),word:card.es};
    });
    const choice=yield ask('Présenter un proche',brief?undefined:lead,
      'Présente quelqu’un · '+pair.map(c=>surface(c).fr).join(' ou ')+'.',options,grammar('querer'));
    const person=partner(pair[choice]);
    return {choice,reaction:line('¡Qué bien! Me encantaría conocer a '+person.es+'.',
      'Super ! J’aimerais beaucoup rencontrer '+person.fr+'.')};
  }
  function* propose(){
    // A peer and a more reserved stranger can have the same communicative goal.
    // Keep person and degree of familiarity consistent within the exchange.
    const opening=polite ? line('¿Qué le gustaría hacer '+place[0]+'?', 'Que voudriez-vous faire '+place[1]+' ?')
      :brief ? line('¿Qué hacemos '+place[0]+'?', 'On fait quoi '+place[1]+' ?')
      :line('¿Qué te gustaría hacer '+place[0]+'?', 'Qu’est-ce que tu aimerais faire '+place[1]+' ?');
    const start=sequence%4===1;
    const question=recommendation?role.advice:role.opening;
    const lead=question ? questionFor(question,polite) : recommendation
      ? polite ? line('¿Qué me recomienda hacer '+place[0]+'?', 'Que me conseillez-vous de faire '+place[1]+' ?')
        : line('¿Qué me recomiendas hacer '+place[0]+'?', 'Que me conseilles-tu de faire '+place[1]+' ?')
      : opening;
    const greeting=polite ? line('Buenas tardes.', 'Bonjour.') : line('¡Hola!', 'Salut !');
    const openingLine=intro ? combine(intro,lead) : lead;
    const preference=pair.map(c=>{
      const v=plan(c);
      const option=recommendation && !start ?
        line((polite?'Le':'Te')+' recomiendo '+v.es+'.', (polite?'Je vous conseille ':'Je te conseille ')+de(v.fr)+'.','Recomiendo '+v.es+'.') :
        start ? line('¿Qué tal si vamos a '+v.es+'?', 'Et si on allait '+v.fr+' ?', '¿Vamos a '+v.es+'?')
        :line('Quiero '+v.es+'.','Je veux '+v.fr+'.','Me gustaría '+v.es+'.','Prefiero '+v.es+'.');
      return {...option,word:c.es};
    });
    const choice=yield ask('Faire un choix',start?undefined:brief?openingLine:combine(greeting,openingLine),
      (start?'Propose une activité':recommendation?'Fais une recommandation':'Dis ce que tu préfères')+' · '+pair.map(c=>plan(c).fr).join(' ou ')+'.',
      preference,start?grammar('ir',3):recommendation?undefined:grammar('querer'));
    const chosen=plan(pair[choice]);
    let reaction=line('¡Listo! Vamos a '+chosen.es+'.','D’accord ! On va '+chosen.fr+'.');
    if(!novice && tone==='friendly'){
      reaction={...line('¡De una! Vamos a '+chosen.es+'.','Carrément ! On va '+chosen.fr+'.'),
        local:{es:'¡De una!',fr:'Carrément !',neutral:'¡Claro que sí!',region:'Colombie',register:'familier',relationship:'entre amis',function:'accepter avec enthousiasme'}};
    }
    return {choice,reaction};
  }
  function* exchange(){
    const opening=yield* (introducing ? introduce() : propose());
    const {choice}=opening;
    let {reaction}=opening;
    let selected=pair[choice];
    let chosen=plan(selected);
    // A counterproposal can change the activity. Avoid asking about
    // its details until there is a settled choice.
    const counterproposal=!introducing && !novice && sequence%3===1;
    const actions=actionsFor(role,selected.es);
    const verb=actions[actionIndex%actions.length][0];
    const follows=role.followUps?.filter(f=>applies(f,selected.es,verb));
    if(!novice && !counterproposal && follows?.length && sequence%2===0){
      const follow=follows[Math.floor(cycle/2)%follows.length];
      const response=yield ask(follow.aim,combine(reaction,questionFor(follow.question,polite)),follow.instruction,
        follow.options.map(([es,fr])=>line(es,fr)));
      reaction=line(...follow.options[response].slice(2));
    }else if(!novice){
      const why=yield ask(introducing?'Parler de ses proches':'Expliquer sa motivation',combine(reaction,
        introducing?line('¿Qué les gusta hacer juntos?', 'Qu’aimez-vous faire ensemble ?'):polite?line('¿Por qué le interesa?', 'Pourquoi cela vous intéresse-t-il ?')
        :brief?line('¿Por qué?', 'Pourquoi ?'):line('Cuéntame, ¿por qué te interesa?', 'Dis-moi, pourquoi ça t’intéresse ?')),
        introducing?'Parle d’une activité en commun.':'Explique ce qui te motive.',reason.map(([es,fr])=>line(es,fr)));
      reaction=line(...reason[why].slice(2));
    }
    // A linked vocabulary set adds a bounded detour, never a new grading target.
    if(side && (advanced || (!novice && random()<.65))){
      const tangent=diversions[side];
      const a=pick(tangent.choices), b=pick(without(tangent.choices,a));
      const options=[a,b].map(([es,fr])=>spell(tangent.frame,{es,fr}));
      const response=yield ask('Faire une parenthèse',combine(reaction,line(...(polite?tangent.formal:tangent.prompt))),
        'Choisis une réponse · '+[a[1],b[1]].join(' ou ')+'.',options);
      reaction=line(...[a,b][response].slice(2));
    }
    if(advanced){
      const extra=role.question;
      const index=yield ask('Relancer',reaction,'Pose une question pour mieux connaître la personne.',[
        line(...(polite?role.formal:extra.slice(0,2))),
        polite?line('¿Viene aquí a menudo?', 'Vous venez souvent ici ?'):line('¿Vienes mucho por aquí?', 'Tu viens souvent ici ?', '¿Vienes aquí a menudo?'),
      ]);
      reaction=index===0?line(...extra.slice(2)):line('Sí, casi todos los fines de semana.', 'Oui, presque tous les week-ends.');
    }
    // In a live outing the partner may prefer the other choice. Both
    // answers are legitimate. Carry the final choice through the recap.
    if(counterproposal){
      const other=pair[1-choice];
      const counter=plan(other);
      const change=yield ask('Comparer les options',combine(reaction,
        line('Yo prefiero '+counter.es+'. ¿Qué opinas?', 'Je préfère '+counter.fr+'. Tu en penses quoi ?')),
        'Garde ton idée ou accepte la proposition.',[
          line('Yo sigo prefiriendo '+chosen.es+'.','Je préfère toujours '+chosen.fr+'.','Prefiero '+chosen.es+'.'),
          line('Está bien, vamos a '+counter.es+'.','D’accord, on va '+counter.fr+'.','Me parece bien.','De acuerdo.'),
        ]);
      if(change){selected=other;chosen=counter;}
      reaction=change ? line('¡Perfecto!', 'Parfait !') : line('Bueno, probemos tu idea.', 'D’accord, essayons ton idée.');
    }
    // The second route happens on the spot. There is no booking or calendar.
    if(!introducing && (sequence%3===1 || sequence%6===3)){
      const company=yield ask('Proposer de continuer ensemble',combine(reaction,
        polite?line('¿Le gustaría que le acompañara?', 'Voulez-vous que je vous accompagne ?')
          :line('¿Te acompaño?', 'Je t’accompagne ?')),
        'Accepte, propose de retrouver les autres ou décline.',[
          line('Sí, vamos juntos.', 'Oui, allons-y ensemble.', 'Sí, gracias.', '¡Vamos!'),
          line('Mejor vamos con el grupo.', 'Allons plutôt avec le groupe.', 'Vamos con los demás.'),
          line('No, gracias. Prefiero ir por mi cuenta.', 'Non, merci. Je préfère y aller de mon côté.', 'No, gracias.'),
        ]);
      if(company===2)return line('Está bien. ¡Hasta luego!', 'D’accord. À plus tard !');
      const who=company?line('con el grupo','avec le groupe'):line('juntos','ensemble');
      let spot=place;
      let response=company ? line('Les aviso de una vez.', 'Je les préviens tout de suite.') : line('¡Vamos!', 'Allons-y !');
      if(conflict){
        const alt=role.alternative;
        const option=yield ask('Improviser',combine(response,line(role.blocked[0]+' ¿Qué hacemos?',role.blocked[1]+' Qu’est-ce qu’on fait ?')),
          'Propose une autre option ou demande des idées.',[
            line('¿Qué tal '+alt[0]+'?', 'Et '+alt[1]+' ?', 'Mejor '+alt[0]+'.'),
            polite?line('¿Qué sugiere?', 'Que suggérez-vous ?'):line('¿Qué se te ocurre?', 'Tu as une idée ?'),
          ]);
        spot=alt;
        response=option?line('Podemos vernos '+alt[0]+'.','On peut se retrouver '+alt[1]+'.')
          :line('Buena idea.','Bonne idée.');
      }
      if(!novice){
        const request=yield ask('Faire connaissance',response,'Demande un conseil ou une anecdote.',[
          polite?line('¿Tiene algún consejo?', 'Avez-vous un conseil ?'):line('¿Tienes algún consejo?', 'Tu as un conseil ?'),
          polite?line('¿Cómo conoció este lugar?', 'Comment avez-vous découvert cet endroit ?'):line('¿Cómo conociste este lugar?', 'Comment as-tu découvert cet endroit ?'),
        ]);
        response=request?line('Me lo recomendó una amiga.', 'Une amie me l’a recommandé.')
          :line('Entre semana hay menos gente.', 'En semaine, il y a moins de monde.');
      }
      if(advanced){
        const askBack=yield ask('Parler de ses habitudes',combine(response,polite
          ?line('¿Es su primera vez aquí?', 'C’est votre première fois ici ?')
          :line('¿Es tu primera vez aquí?', 'C’est ta première fois ici ?')),
          'Dis si tu connais déjà cet endroit.',[
            line('Sí, es mi primera vez.', 'Oui, c’est ma première fois.', 'Nunca había venido.'),
            line('No, vengo a menudo.', 'Non, je viens souvent.', 'No, ya conozco este lugar.'),
          ]);
        response=askBack?line('Entonces ya conocemos el lugar.', 'Alors, on connaît déjà les lieux.')
          :line('Yo puedo mostrar el camino.', 'Je peux montrer le chemin.');
      }
      const leave=yield ask('Décider quand partir',combine(response,line('¿Salimos ya?', 'On y va maintenant ?')),
        'Pars maintenant ou demande cinq minutes.',[
          line('Sí, vamos ya.', 'Oui, on y va.', 'Sí, ya estoy aquí.', 'Vamos.'),
          line('Necesito cinco minutos.', 'Il me faut cinq minutes.', 'En cinco minutos.'),
        ]);
      agreed={...last,es:selected.es,actionIndex,people:who.es,place:spot[0]};
      const timing=leave?line('En cinco minutos','Dans cinq minutes'):line('Ahora','Maintenant');
      return line(timing.es+' vamos '+who.es+' a '+chosen.es+' '+spot[0]+'.',
        timing.fr+', on va '+chosen.fr+' '+who.fr+' '+spot[1]+'.');
    }
    const dayA=pick(days.filter(d=>d.es!==last?.day)),dayB=pick(without(days,dayA));
    const invitation=line('¿Cuándo nos vemos para '+outing[0]+'?', 'Quand est-ce qu’on se voit pour '+outing[1]+' ?');
    const decline=line('No, gracias. Otro día.', 'Non, merci. Une autre fois.', 'No, gracias.');
    const dayIndex=recommendation
      ? yield ask('Répondre à une invitation',combine(reaction,line('¿Nos vemos '+dayA.es+' para '+outing[0]+'?', 'On se voit '+dayA.fr+' pour '+outing[1]+' ?')),
        'Accepte, propose un autre jour ou décline.',[
          line('Sí, '+dayA.es+' me queda bien.', 'Oui, '+dayA.fr+' me convient.', 'Sí, claro.', polite?'Sí, de acuerdo.':'¡De una!'),
          line('No puedo. ¿Qué tal '+dayB.es+'?', 'Je ne peux pas. Et '+dayB.fr+' ?', 'Mejor '+dayB.es+'.'),
          decline,
        ])
      : yield ask('Proposer un jour',combine(reaction,invitation),'Propose un jour · '+dayA.fr+' ou '+dayB.fr+' · ou décline.',
        [dayA,dayB].map(d=>line('¿Nos vemos '+d.es+'?', 'On se voit '+d.fr+' ?', '¿Qué tal '+d.es+'?',d.es)).concat(decline));
    if(dayIndex===2)return line('No hay problema. ¡Hasta luego!', 'Pas de souci. À plus tard !');
    const day=[dayA,dayB][dayIndex];
    const timeA=hours.find(h=>h.es===last?.hour) || pick(hours),timeB=pick(without(hours,timeA));
    const timeQuestion=last?.hour ? line('¡Listo, '+day.es+'! ¿Otra vez '+timeA.es+'?', 'D’accord pour '+day.fr+' ! Encore '+timeA.fr+' ?')
      :line('Perfecto, '+day.es+'. ¿A qué hora?', 'Parfait, '+day.fr+'. À quelle heure ?');
    const when=yield ask('Fixer une heure',timeQuestion,
      'Choisis une heure · '+timeA.fr+' ou '+timeB.fr+'.',
      [timeA,timeB].map(t=>line('Nos vemos '+t.es+'.','On se voit '+t.fr+'.',t.es,'¿Qué tal '+t.es+'?')));
    let hour=[timeA,timeB][when];
    let venue=place;
    if(switchPlace){
      const alt=role.alternative;
      const where=yield ask('Changer de lieu',line(role.blocked[0]+' ¿Nos vemos '+alt[0]+'?',role.blocked[1]+' On se voit '+alt[1]+' ?'),
        'Accepte ce lieu ou propose de te retrouver à l’entrée pour en discuter.',[
          line('Sí, nos vemos '+alt[0]+'.','Oui, on se voit '+alt[1]+'.','Sí, me parece bien.'),
          line('Mejor en la entrada. Ahí decidimos.','Plutôt à l’entrée. On décidera sur place.','Mejor en la entrada.'),
        ]);
      venue=where===0 ? alt : ['en la entrada','à l’entrée'];
    } else if(conflict){
      const replacement=[timeB,timeA][when];
      const change=yield ask('Réagir à un imprévu',combine(line(...role.conflict),line('¿Mejor '+replacement.es+'?', 'Plutôt '+replacement.fr+' ?')),
        'Accepte le changement ou garde l’heure prévue.',[
          line('Sí, mejor '+replacement.es+'.','Oui, plutôt '+replacement.fr+'.','Sí, de acuerdo.','Mejor '+replacement.es+'.'),
          line('Prefiero mantener la hora original.', 'Je préfère garder l’heure prévue.', 'Mejor '+hour.es+'.'),
        ]);
      if(change===0)hour=replacement;
    }
    let people=line('','');
    if(!novice){
      const group=yield ask('Inviter des amis',line('Listo, '+hour.es+'. ¿Invitamos a alguien más?', 'D’accord, '+hour.fr+'. On invite quelqu’un d’autre ?'), 'Choisis avec qui y aller.',[
        line('Voy a invitar a mis amigos.', 'Je vais inviter mes amis.', 'Voy a invitar a unos amigos.'),
        introducing?line('No, así está bien.', 'Non, c’est bien comme ça.'):line('Mejor solo los dos.', 'Plutôt tous les deux.', 'Solo los dos.'),
      ],grammar('ir'));
      people=group===0?line('con tus amigos','avec tes amis'):line('solo los dos','tous les deux');
      if(introducing && group===1)people=line('','');
      if(polite && group===0)people=line('con sus amigos','avec vos amis');
    }
    let reminder=false;
    if(advanced){
      const wrong=pair[1-choice];
      const correct=pick([0,1]);
      const options=[selected,wrong].map(c=>{
        if(!Array.isArray(role.actions)){
          const v=plan(c);
          return {...line('No, dije que quería '+v.es+'.','Non, j’ai dit que je voulais '+v.fr+'.','Dije que quería '+v.es+'.'),word:c.es};
        }
        const {es,fr}=surface(c);
        return {...line('No, dije '+es+'.', 'Non, j’ai dit « '+fr+' ».','Dije '+es+'.'),word:c.es};
      });
      if(correct)options.reverse();
      const check=introducing ? line('Entonces, ¿me va'+(polite?'':'s')+' a presentar a '+partner(wrong).es+'?',
        (polite?'Alors, vous allez me présenter ':'Alors, tu vas me présenter ')+partner(wrong).fr+' ?')
        :line('Una cosa… ¿dijimos que íbamos a '+plan(wrong).es+'?', 'Une seconde… on avait dit qu’on allait '+plan(wrong).fr+' ?');
      yield {...ask('Corriger un détail',check,
        'Rappelle ton premier choix.',options,grammar('decir',0,'pret')),target:correct,targets:[selected.es]};
      reminder=yield ask('Confirmer',line('¡Ah, claro! ¿Todo listo para '+day.es+'?', 'Ah oui ! Tout est prêt pour '+day.fr+' ?'),
        'Confirme ou demande un rappel.',[line('Sí, ya está todo listo.', 'Oui, tout est prêt.', 'Todo listo.'),
          line('¿Me recuerda la hora?', 'Vous me rappelez l’heure ?')].map((o,i)=>i && !polite ? line('¿Me recuerdas la hora?', 'Tu me rappelles l’heure ?') : o));
    }
    agreed={es:selected.es,actionIndex,day:day.es,hour:hour.es,people:people.es,place:venue[0]};
    if(introducing){
      const person=partner(selected);
      return line('¡Listo! Nos vemos '+day.es+' '+hour.es+' '+venue[0]+(people.es?' '+people.es:'')+'. ¡Qué ganas de conocer a '+person.es+'!',
        'D’accord ! On se voit '+day.fr+' '+hour.fr+' '+venue[1]+(people.fr?' '+people.fr:'')+'. J’ai hâte de rencontrer '+person.fr+' !');
    }
    const detail=venue===place || venue===role.alternative ? [chosen.es,chosen.fr] :
      ['decidir dónde '+chosen.es,'décider où '+chosen.fr];
    return line((reminder?'¡Claro! ':'¡Listo! ')+'Nos vemos '+day.es+' '+hour.es+' '+venue[0]+(people.es?' '+people.es:'')+' para '+detail[0]+'.',
      (reminder?'Bien sûr ! ':'D’accord ! ')+'On se voit '+day.fr+' '+hour.fr+' '+venue[1]+(people.fr?' '+people.fr:'')+' pour '+detail[1]+'.');
  }
  const iterator=exchange();
  let current=iterator.next();
  return {
    tone, conflict, role:role.key,
    get turn(){return current.done ? null : current.value},
    choose(index){
      if(current.done || !Number.isInteger(index))return null;
      const {options,target}=current.value;
      const selected=options[index];
      if(!selected || (target!=null && index!==target))return null;
      current=iterator.next(index);
      const result=selected.word?{hits:[selected.word]}:{};
      if(current.done)result.reply=current.value;
      return result;
    },
    commit(){
      if(agreed)memory[role.key]=agreed;
    },
  };
}

// For a newly reviewed role, derive sentence practice from the same
// grammatical contract as the conversation. Do not invent a slot for
// unrelated cards in the topic. Keep more specific authored prompts.
const standardFrames=[
  ['¿Quieres @?', 'Tu veux @ ?', 'Ahora no. ¿Más tarde?', 'Pas maintenant. Plus tard ?'],
  ['Me gustaría @.', 'J’aimerais @.', '¡Qué buena idea!', 'Quelle bonne idée !'],
  ['¿Podemos @?', 'On peut @ ?', 'Sí, hagámoslo.', 'Oui, allons-y.'],
  ['Quiero @.', 'Je veux @.', '¡Yo también!', 'Moi aussi !'],
];
export function socialLines(recipes){
  return recipes.filter(role=>role.actions).flatMap(role=>role.pool.flatMap(card=>actionsFor(role,card.es).flatMap(([verb,frVerb],index)=>{
    // When an action depends on the object, keep the whole action together
    // in the gap. A treadmill can never become a distractor after « levantar ».
    const paired=!Array.isArray(role.actions);
    const object=c=>paired ? planFor(role,c,index) : role.surface?.[c.es] ? line(...role.surface[c.es]) : c;
    const {es:answer,fr}=object(card);
    const options=[answer,...without(role.pool,card).slice(0,3).map(c=>object(c).es)];
    const offset=(index%2)*2;
    const frames=(role.sentenceFrames || standardFrames).slice(offset,offset+2);
    return frames.map(([esFrame,frFrame,reply,replyFr])=>{
      const [start,after]=esFrame.split('@');
      const before=start+(paired?'':verb+' ');
      return {
        aim:before.startsWith('¿')?'Faire une proposition':'Exprimer une envie',headword:card.es,
        es:before+answer+after,fr:frFrame.replace('@',(paired?'':frVerb+' ')+fr),frame:before+'@'+after,
        before,after,answer,options,reply,replyFr,
      };
    });
  })));
}
