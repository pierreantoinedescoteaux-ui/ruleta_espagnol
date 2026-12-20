import { VERBS } from './verbs.js';
import { conjugate } from './conjugate.js';

// A complement belongs to a meaning of the verb. Keep translations and articles together.
const patterns = [
  ['tomar', ['prends','prends','prenons'], 'pris', 'prendre', [
    ['un tinto','un café noir'], ['un café con leche','un café au lait'], ['un jugo de mango','un jus de mangue'], ['un vaso de agua','un verre d’eau']]],
  ['llegar', ['arrive','arrives','arrivons'], 'arrivé', 'arriver', [
    ['a la terminal','à la gare routière'], ['al paradero','à l’arrêt de bus'], ['al centro','au centre-ville'], ['al aeropuerto','à l’aéroport']]],
  ['bailar', ['danse','danses','dansons'], 'dansé', 'danser', [
    ['salsa','la salsa'], ['bachata','la bachata'], ['con la orquesta','au son de l’orchestre'], ['en la pista','sur la piste']]],
  ['entrenar', ['m’entraîne','t’entraînes','nous entraînons'], 'entraîné', 's’entraîner', [
    ['en el gimnasio','à la salle de sport'], ['con pesas','avec des poids'], ['por la mañana','le matin'], ['en el parque','au parc']]],
];
const pronouns = ['Yo','Tú','Nosotros'];
export function phrases(place, tense) {
  const [inf,present,pp,frInf,objects]=patterns[place];
  const verb=VERBS.find(v=>v.inf===inf) || {inf};
  const forms=conjugate(verb,tense);
  const reflexive=place===3, motion=place===1;
  const past=reflexive ? ['Je me suis','Tu t’es','Nous nous sommes'] :
    motion ? ['Je suis','Tu es','Nous sommes'] : ['J’ai','Tu as','Nous avons'];
  return objects.flatMap(([es,fr])=>[0,1,3].map((person,i)=>{
    const form=forms[person];
    const future=reflexive ? ['m’entraîner','t’entraîner','nous entraîner'][i] : frInf;
    const start = tense==='pres' ? (motion && !i ? 'J’' : ['Je ','Tu ','Nous '][i])+present[i] :
      tense==='pret' ? past[i]+' '+pp+((motion||reflexive) && i===2?'s':'') :
      ['Je vais','Tu vas','Nous allons'][i]+' '+future;
    return {es:pronouns[i]+' '+form+' '+es+'.', fr:start+' '+fr+'.', form, inf,
      cue:pronouns[i]+' ___ '+es+'.'};
  }));
}
