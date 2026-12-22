// A reviewed transaction contributes the product class and exact permissible
// senses. A fruit tree, an ingredient or another drink in the same category
// is not automatically a sellable item. Keep the manifest order for replay.
import { line as l, grammar as g } from './exchange.js';
import { slotTerms } from './connections.js';

const pickup={
  prompts:[l('¿A qué hora viene por el pedido?', 'À quelle heure venez-vous chercher la commande ?'),
    l('¿Cuándo puede venir?', 'Quand pouvez-vous venir ?')],
  cue:'Propose de passer {hour} ou {hour2}.',
  answers:['Puedo venir','Puedo pasar'].map((verb,i)=>['{hour}','{hour2}'].map(h=>
    l(verb+' '+h+'.',(i?'Je peux passer ':'Je peux venir ')+h+'.',h))),
  select:{when:['hour','hour2'],alternativeTime:['hour2','hour']},grammar:g('poder',0)
};
const change={
  prompts:[l('Para {wanted}, solo puedo {alternativeTime}. Si viene {when}, tengo {other}. ¿Qué prefiere?',
    'Pour {wanted}, je peux seulement {alternativeTime}. Si vous venez {when}, j’ai {other}. Que préférez-vous ?'),
    l('Solo tengo {other} {when}. Para {wanted}, ¿le sirve {alternativeTime}?',
      'J’ai seulement {other} {when}. Pour {wanted}, {alternativeTime}, ça vous va ?')],
  cue:'Garde le produit ou garde l’heure.',
  answers:[[
    l('Prefiero venir {alternativeTime} por {wanted}.','Je préfère venir {alternativeTime} pour {wanted}.','Prefiero {wanted} {alternativeTime}.'),
    l('Prefiero {other} {when}.','Je préfère {other} {when}.','Mejor {other} {when}.')
  ]],
  select:{product:['wanted','other'],time:['alternativeTime','when'],wrong:['other','wanted']},grammar:g('preferir',0),
};
const question={
  prompts:[l('¿Tiene alguna pregunta?', 'Vous avez une question ?'),l('¿Algo más?', 'Autre chose ?')],
  cue:'Demande si tu peux payer ici ou à ton retour.',
  answers:[[
    l('¿Puedo pagar aquí?','Je peux payer ici ?'),
    l('¿Puedo pagar cuando vuelva?','Je peux payer à mon retour ?')
  ]],grammar:g('poder',0),
  reactions:[l('Sí, aquí mismo.','Oui, ici même.'),l('Claro, puede pagar después.','Bien sûr, vous pouvez payer plus tard.')],
};
const correct={
  prompts:[l('Entonces, ¿{wrong} {time}?','Alors, {wrong} {time} ?'),
    l('Confírmeme el pedido. ¿Era {wrong}?','Confirmez-moi la commande. C’était {wrong} ?')],
  cue:'Rectifie le produit. Tu peux aussi rappeler l’heure.',
  answers:[[l('No, quiero {product}.','Non, je voudrais {product}.','No, {product}.'),
    l('No, quiero {product} {time}.','Non, je voudrais {product} {time}.','No, {product} {time}.')]],
  grammar:g('querer',0)
};
const pay={
  prompts:[l('¿Cómo va a pagar?', 'Comment allez-vous payer ?'),
    l('¿Cómo prefiere pagar?', 'Comment préférez-vous payer ?')],
  cue:'Choisis le paiement · {payment} ou {payment2}.',
  answers:['Pago','Voy a pagar'].map((verb,i)=>['{payment}','{payment2}'].map(v=>
    l(verb+' '+v+'.',(i?'Je vais payer ':'Je paie ')+v+'.',v))),
  grammar:[g('pagar',0),g('ir',0)],select:{paid:['payment','payment2']}
};
const settings={
  fruit:{title:'Acheter un fruit',es:'¿Qué fruta busca?',fr:'Quel fruit cherchez-vous ?'},
  boisson:{title:'Commander un jus',es:'¿Qué jugo le preparo?',fr:'Quel jus je vous prépare ?'}
};
export function orderGoals({unit:pack,purpose,cards,path},hours){
  const style=settings[purpose];
  const permitted=slotTerms({context:pack,pos:'Nom',category:path.at(-1),number:'singular'},cards);
  if(!style || permitted.length!==cards.length || cards.length<4)throw Error('Incompatible order slots '+pack);
  const payment=[{...l('en efectivo','en espèces'),key:'el efectivo'},
    {...l('con tarjeta','par carte'),key:'la tarjeta'}];
  const item={
    prompts:[l(style.es,style.fr),l('Buenos días. ¿Qué desea?','Bonjour. Que désirez-vous ?'),
      l('¿Le puedo ofrecer {item} o {item2}?','Je peux vous proposer {item} ou {item2} ?')],
    cue:'Demande {item} ou {item2}.',
    answers:['Quiero','Prefiero'].map((verb,i)=>['{item}','{item2}'].map(v=>
      l(verb+' '+v+', por favor.',(i?'Je préfère ':'Je voudrais ')+v+', s’il vous plaît.',v,verb+' '+v))),
    grammar:[g('querer',0),g('preferir',0)],select:{wanted:['item','item2'],other:['item2','item']}
  };
  const products=permitted.map(source=>({...l(source.es,source.fr),source,key:source.es}));
  // The final two cards are introduced after Bronze in these small packs.
  const stages=[
    ['order',style.title,[item,pay]],
    ['change','Changer de produit ou d’heure',[item,pickup,change,pay]],
    ['correct','Négocier et rectifier la commande',[item,pickup,change,question,correct,pay]],
  ];
  const scenarios=stages.map(([suffix,title,steps],i)=>{
    const slots={item:products.slice(0,products.length-2+i),payment};
    if(i)slots.hour=hours;
    const summary=i?'{product} {time}':'{wanted}';
    const end=[l('Listo, '+summary+'. El pago es {paid}.','D’accord, '+summary+'. Paiement {paid}.'),
      l('Perfecto. Anoto '+summary+', {paid}.','Parfait. Je note '+summary+', {paid}.')];
    return {id:pack+'-'+suffix,title,level:i+1,slots,steps,end,focusSlot:'item'};
  });
  return {pack,scenarios};
}
