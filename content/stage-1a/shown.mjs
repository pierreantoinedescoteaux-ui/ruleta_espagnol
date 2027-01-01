// Does a correct Spanish reply visibly use a tested skill? Only for replies already known to be good Spanish.
import {VERBS} from '../../js/verbs.js';
import {extraVerb} from '../../js/extra-verbs.js';
import nouns from './nouns.mjs';
import {conjugate,regular,family} from '../../js/conjugate.js';
const used=['cortar','picar','preparar','lavar','cocinar','entrenar','descansar','estirar','tomar','caminar','trotar','comprar','llamar','mandar','enviar','almorzar','cenar','beber','comer','correr','leer','vivir','abrir','compartir','escribir','vender','recibir','arreglar','encargar','ocupar','reposar','dejar','olvidar','practicar','bajar','subir','trabajar'];
const verbs=used.map(i=>VERBS.find(v=>v.inf===i)||extraVerb(i)).filter(Boolean);
const forms={};
for(const v of verbs)for(const t of ['pres','pret'])conjugate(v,t).forEach((f,n)=>{
  if(f===regular(v,t)[n])(forms[`ending-${family(v)}-${t}-${n}`]??=new Set()).add(f);
});
const words=s=>s.normalize('NFC').toLowerCase().match(/[\p{L}]+/gu)||[];
const inf=/(?:ar|er|ir|ír)$/;
// After lo/la/los/las these are nouns, adjectives or numbers. Anything else makes it a pronoun.
const articleBefore=new Set(nouns),nounAfter=w=>!w||articleBefore.has(w);
const pron=['lo','la','los','las'];
export function pronouns(es){
  const w=words(es);
  return w.map((x,i)=>pron.includes(x)&&!nounAfter(w[i+1])?i:-1).filter(i=>i>=0);
}
const objectWord=x=>/(?:[aei]r|[áéí]r(?:me|te|se))(?:lo|la|los|las)$/.test(x)||/ándol[oa]s?$/.test(x)||/^(d[eé]mel|d[aá]mel|dejémosl|lavémosl|hagámosl)[oa]s?$/.test(x);
const modalInf=(w,i)=>{let j=i+2;if(['a','que','de'].includes(w[j]))j++;return inf.test(w[j]||'')};
export function shown(k,es){
  const w=words(es);
  if(k.startsWith('ending-'))return w.some(x=>forms[k]?.has(x));
  switch(k){
    case 'mente':return w.some(x=>/mente$/.test(x));
    case 'idad':return w.some(x=>/(dad|dades|tad|tades)$/.test(x)&&x!=='ciudad');
    case 'cion':return w.some(x=>/(ción|ciones)$/.test(x)||/^(preguntas?|preguntica|respuesta|reserva)$/.test(x));
    case 'object':return w.some(objectWord)||pronouns(es).length>0;
    case 'pronoun-before':return pronouns(es).some(i=>!modalInf(w,i));
    case 'infinitive':return w.some(x=>objectWord(x)&&!/^(d[eéaá]mel|dejémosl|lavémosl|hagámosl)/.test(x)&&!/ándol/.test(x))||pronouns(es).some(i=>modalInf(w,i));
    case 'gustar-number':return w.some(x=>/^gustan?$/.test(x));
    case 'plural':return w.some(x=>/^(los|las|estas|esas|estos|esos|manzanas|limones)$/.test(x));
    case 'en-ant-ante':return w.some(x=>/antes?$/.test(x)&&x!=='antes');
    case 'en-ent-ente':return w.some(x=>/entes?$/.test(x)&&!/mente$/.test(x));
    case 'trap-fr-large':return w.some(x=>/^larg/.test(x));
    case 'trap-fr-subir':return w.some(x=>/^sub/.test(x));
    case 'trap-fr-entendre':return w.some(x=>/^ent(i?end|end)/.test(x));
    case 'trap-fr-vase':return w.some(x=>/^vas(o|os|ito|itos)$/.test(x));
    case 'trap-fr-prouver':return w.some(x=>/^pr(o|ue)b/.test(x));
    case 'trap-en-actual':return w.some(x=>/^actual/.test(x));
    case 'agreement':return w.some(x=>/^(car|bonit|lind|pequeñ|chiquit|chiquitic|costos|baratas?|barat|cansad|content|agotad|muert|cansadit|list|preparad|maduros?|madur|madurit|bland|blandit|dur|aguad|verdes?|amarill|blanc|negr|alt|marrón|buen|pequeñit|roj|trist|enferm|lesionad|apretad|traser|larg|cort|aburrid|viej|lind)(o|a|os|as|es)?$/.test(x)||/^(firmes|verdes|grandes|chéveres|alegres|felices)$/.test(x));
  }
  throw Error('No reader for '+k);
}
