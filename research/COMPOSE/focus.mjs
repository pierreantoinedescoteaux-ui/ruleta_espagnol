import {load} from '../../js/store.js';
import {verbTransfer} from '../../js/transfer.js';
import {inflect} from './engine.mjs';
import {nouns} from './nouns.mjs';
import {fits} from './relations.mjs';

export const key='comer|pret|3';
export const original=verbTransfer(load(),[{key,grade:3}]).rows;

// The same produce relation now supplies completed-event production.
// The extra place or time is supplied by the lesson author.
const settings=[
  ['Retour du marché','un mango','au marché','en el mercado'],
  ['Avant la course','una mandarina','avant de courir','antes de correr'],
  ['Repas en plein air','una sandía','dans le parc','en el parque'],
  ['En famille','una papaya','hier','ayer']
];
export function focusTasks() {
  const base=original.map(({es,fr,after})=>({context:'Repas terminé',fr,answer:es,changed:('comí'+after).toLowerCase()}));
  const more=settings.map(([context,es,place,where])=>{
    const card=nouns.find(n=>n.role==='produce'&&n.es===es);
    if(!card||!fits(card))throw Error('Review required for '+es);
    return {context,fr:'Nous avons mangé '+card.fr+' '+place,answer:inflect('comer','pret',3)+' '+es+' '+where,
      changed:'comí '+es+' '+where};
  });
  return [...base,...more].map(({context,fr,answer,changed},i)=>({
    id:'past'+i,context,fr,skill:key,models:['','nosotros ','nosotras '].map(s=>s+answer.toLowerCase()),
    changed:[changed],bypass:[],clarify:[],badAgreement:[]
  }));
}
