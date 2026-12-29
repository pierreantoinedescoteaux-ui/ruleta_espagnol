// Compile reviewed sets, never a whole topic or a bag of near neighbours.
// A row owns its spoken form, its cue and the consequence of choosing it.
// The regular scene sampler then handles scope, recent choices and bookmarks.
import {book,step} from './decisions.js';
import {sources} from './connections.js';
import {grammar as g,line as l} from './exchange.js';

const followups={
  pay:['¿Cómo prefieres pagar?','Comment préfères-tu payer ?','Par carte ou en espèces ?','pagar',
    ['Pago con tarjeta.','Je paie par carte.','Te paso el datáfono.','Je te passe le terminal.','Con tarjeta.','Con la tarjeta.','Pago con la tarjeta.','Tarjeta.'],
    ['Pago en efectivo.','Je paie en espèces.','Ya te traigo el cambio.','Je t’apporte la monnaie.','En efectivo.','Efectivo.','En plata.']],
  when:['¿Cuándo te queda bien?','Quand ça t’arrange ?','Maintenant ou plus tard ?','preferir',
    ['Prefiero ahora.','Je préfère maintenant.','Listo, de una.','Ça marche, tout de suite.','Ahora.','Ya.','Ahora mismo.','De una.','Ahorita mismo.'],
    ['Prefiero más tarde.','Je préfère plus tard.','Me avisas cuando puedas.','Préviens-moi quand tu peux.','Más tarde.','Luego.','Después.','Mejor más tarde.']],
  help:['¿Necesitas ayuda?','Tu as besoin d’aide ?','Demande un coup de main ou dis que tu peux te débrouiller.','necesitar',
    ['Sí, necesito ayuda.','Oui, j’ai besoin d’aide.','Claro, yo te ayudo.','Bien sûr, je t’aide.','Necesito ayuda.','Sí.','Sí, por favor.','¿Me ayudas?','Sí, gracias.'],
    ['No, puedo hacerlo sin ayuda.','Non, je peux le faire sans aide.','Bueno, aquí estoy por si acaso.','D’accord, je reste là au cas où.','No.','No, gracias.','Puedo solo.','Puedo sola.','Yo puedo.','No necesito ayuda.','Puedo hacerlo sin ayuda.','Yo puedo solo.','Yo puedo sola.']],
  who:['¿Para quién es?','C’est pour qui ?','Pour toi ou pour une amie ?',['ser',2],
    ['Es para mí.','C’est pour moi.','Entonces te lo dejo a ti.','Alors je te laisse ça.','Para mí.','Para mí, gracias.'],
    ['Es para una amiga.','C’est pour une amie.','Espero que le guste.','J’espère que ça lui plaira.','Para una amiga.','Para mi amiga.','Es para mi amiga.']],
  carry:['¿Te doy una bolsa?','Je te donne un sac ?','Accepte le sac ou dis que tu en as déjà un.','tener',
    ['Sí, por favor.','Oui, s’il te plaît.','Toma, aquí tienes una.','Tiens, en voilà un.','Sí.','Sí, gracias.','Una bolsa, por favor.'],
    ['Ya tengo una.','J’en ai déjà un.','Perfecto, así usamos menos plástico.','Parfait, ça fait moins de plastique.','No, gracias.','Tengo una.','Ya tengo bolsa.','No, ya tengo una.','No.']],
  send:['¿Cómo te envío los detalles?','Comment je t’envoie les détails ?','Par message ou par courriel ?','preferir',
    ['Prefiero un mensaje.','Je préfère un message.','Te escribo por WhatsApp.','Je t’écris sur WhatsApp.','Por mensaje.','Un mensaje.','Por WhatsApp.','Por mensaje, por favor.','Por WhatsApp, por favor.'],
    ['Prefiero un correo.','Je préfère un courriel.','Revisa tu correo en un rato.','Regarde tes courriels tout à l’heure.','Por correo.','Un correo.','Por correo electrónico.','Por correo, por favor.']],
  company:['¿Quieres que te acompañe?','Tu veux que je t’accompagne ?','Accepte ou dis que tu préfères y aller en solo.','preferir',
    ['Sí, vamos juntos.','Oui, allons-y ensemble.','Listo, espérame un momento.','Ça marche, attends-moi un instant.','Sí.','Sí, por favor.','Vamos juntos.','Sí, gracias.','Acompáñame.'],
    ['Prefiero ir por mi cuenta.','Je préfère y aller en solo.','Bueno, nos vemos después.','D’accord, à plus tard.','No.','No, gracias.','Prefiero ir solo.','Prefiero ir sola.','Voy solo.','Voy sola.','Por mi cuenta.']],
  pickup:['¿Cuándo pasas a recoger eso?','Quand viens-tu chercher ça ?','Maintenant ou demain ?','pasar',
    ['Paso ahora.','Je passe maintenant.','Aquí te espero.','Je t’attends ici.','Ahora.','Ya voy.','Ahora mismo.','Voy ahora.'],
    ['Paso mañana.','Je passe demain.','Te lo guardo hasta mañana.','Je te garde ça jusqu’à demain.','Mañana.','Voy mañana.']]
};
function grammar(verb){
  return Array.isArray(verb)?g(...verb):g(verb,verb==='ser'?2:0);
}
function next(key){
  const [es,fr,cue,verb,...branches]=typeof key==='string'?followups[key]:key;
  const turn=step(l('{reaction} '+es,'{reaction} '+fr),cue,grammar(verb),
    branches.map(([e,f,,, ...other])=>l(e,f,...other)),branches.map(([,,e,f])=>l(e,f)));
  if(key==='help')turn.ambiguous=/^no[,;.!]\s*necesito ayuda/iu;
  return turn;
}
const openings=[
  ['',''],['Hola. ','Salut. '],['Buenas. ','Bonjour. '],['Una pregunta. ','Petite question. '],
  ['Oye, una cosa. ','Dis, une chose. '],['A ver. ','Voyons. ']
];
const byPack=new Map(sources.map(s=>[s.id,s.group.items]));
function choice(pack,[key,cue,es,fr,reaction,translation,...options]){
  const [word,meaning]=Array.isArray(key)?key:[key];
  const matches=byPack.get(pack).filter(c=>c.es===word && (!meaning || c.fr===meaning));
  if(matches.length!==1)throw Error('Expected one meaning for '+pack+' / '+word);
  const source=matches[0];
  const {form,also}=typeof options.at(-1)==='object'?options.pop():{};
  const answer=l(es,fr,...options);
  if(form)answer.realized=form;
  if(also)answer.also=also;
  return {es:word,fr:source.fr,source,answer,reply:l(reaction,translation),cue:l(word,cue)};
}
export function transferBooks(rows){
  const packs=new Map();
  for(const [pack,slug,title,[es,fr],verb,items,follow] of rows){
    if(!packs.has(pack))packs.set(pack,[]);
    packs.get(pack).push(['use-'+slug,title,1,items.map(row=>choice(pack,row)),
      openings.map(([a,b])=>l(a+es,b+fr)),'Au choix · {xCue} ou {x2Cue}',grammar(verb),next(follow)]);
  }
  return [...packs].map(([id,recipes])=>{
    const result=book(id,[{}],recipes);
    for(const def of result.scenarios){
      def.transfer=true;
      const [setup]=def.wordings;
      // Rotate the second choice too. Keep each answer with its own
      // consequence, including when a saved draw reopens on this turn.
      const last=def.steps[1],answers=last.answers[0],replies=last.reactions;
      last.answers=[[l('{left}','{left}'),l('{right}','{right}')]];
      last.reactions=[l('{leftEnd}','{leftEnd}'),l('{rightEnd}','{rightEnd}')];
      def.wordings=[0,1].map(i=>facts=>{
        setup(facts);
        facts.xCue=facts.x.cue;
        facts.x2Cue=facts.x2.cue;
        for(const [label,j] of [['left',i],['right',1-i]]){
          facts[label]={...answers[j],otherForms:answers[j].alternatives};
          facts[label+'End']=replies[j];
        }
      });
    }
    return result;
  });
}
