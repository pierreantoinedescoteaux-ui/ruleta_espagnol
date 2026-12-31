import {inflect} from './engine.mjs';

const activities={
  correr:['cours','cours','courons'],
  cantar:['chante','chantes','chantons'],
  'vivir en Cali':['habite à Cali','habites à Cali','habitons à Cali'],
  entrenar:['m’entraîne','t’entraînes','nous entraînons'],
  'vivir aquí':['habite ici','habites ici','habitons ici'],
  esperar:['attends','attends','attendons'],
  'estudiar español':['étudie l’espagnol','étudies l’espagnol','étudions l’espagnol'],
  'trabajar aquí':['travaille ici','travailles ici','travaillons ici']
};
const spans={'tres meses':'trois mois','dos años':'deux ans','seis semanas':'six semaines',
  'veinte minutos':'vingt minutes','un año':'un an','dos meses':'deux mois'};

// Only the ongoing reading. A completed span or a start date needs a different cue.
export function duration({verb,argument,person},p) {
  if(!activities[verb]||!spans[argument])return;
  const frVerb=activities[verb][['je','tu','nous'].indexOf(person)];
  const fr=(person==='je'&&/^[haé]/.test(frVerb)?'j’':person+' ')+frVerb+' depuis '+spans[argument];
  const [base,...rest]=verb.split(' ');
  const gerund=base.slice(0,-2)+(base.endsWith('ar')?'ando':'iendo');
  const core=[inflect(base,'pres',p.index),...rest].join(' ');
  const carry=inflect('llevar','pres',p.index);
  const progressive=[inflect('estar','pres',p.index),gerund,...rest].join(' ');
  const forms=base==='esperar'?[progressive,core]:[core,progressive];
  const models=[], bypass=[];
  for(const subject of p.subject){
    for(const form of forms) {
      const line=[subject,form].filter(Boolean).join(' ');
      models.push(line+' desde hace '+argument,'desde hace '+argument+' '+line);
      bypass.push('hace '+argument+' que '+line);
    }
    bypass.push([subject,carry,argument,gerund,...rest].filter(Boolean).join(' '));
  }
  return {fr,skill:'duration',models,bypass,clarify:[],badAgreement:[],
    contrast:{gap:core+' ___ '+argument,answer:'desde hace',options:['desde hace','hasta','en']}};
}
