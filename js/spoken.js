import { acceptedAccent } from './correction.js';
import { spokenNumber } from './quantities.js';

// Keep the whole transcription. A missing written accent can be feedback
// but a transcript is not evidence that the learner pronounced it wrong.
const words = value => value.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const subjects = {'tú':['tú','tu'],'él':['él','el'],nosotros:['nosotros','nosotras']};
// Same sound in spoken Colombian Spanish. Keep the written model on reveal.
const homophones = new Map([['sé','se'],['tuvo','tubo'],['haces','ases'],['hice','ice']]);
const join = (...parts) => parts.filter(Boolean).join(' ');

// A model may say « Ella vive… » or « ¿Vive usted…? ». Spanish also
// allows the subject to be implicit, or explicit before the verb. Change
// only the requested subject at an identified boundary of the model.
function targetsFor(item,guided,spoken=true) {
  const form = words(item.form);
  const subject = words(item.subject.s);
  const variants = subjects[subject] || [subject];
  const targets = new Set([form]);
  for (const pronoun of variants) targets.add(join(pronoun,form));
  if (guided && item.cue?.es) {
    const line = words(item.cue.es);
    targets.add(line);
    const sentence = line.startsWith(subject+' ') ? line.slice(subject.length+1) : line;
    if (sentence === form || sentence.startsWith(form+' ')) {
      let rest = sentence.slice(form.length).trim();
      const question = item.cue.es.includes('?');
      if (question && (rest === subject || rest.startsWith(subject+' '))) rest = rest.slice(subject.length).trim();
      targets.add(join(form,rest));
      for (const pronoun of variants) {
        targets.add(join(pronoun,form,rest));
        if (question) targets.add(join(form,pronoun,rest));
      }
    } else if (!line.startsWith(subject+' ')) {
      for (const pronoun of variants) targets.add(join(pronoun,line));
    }
  }
  const alias = spoken && homophones.get(form);
  if (alias) {
    for (const target of [...targets]) {
      const tokens = target.split(' ');
      const at = tokens.indexOf(form);
      if (at !== -1) {
        tokens[at] = alias;
        targets.add(tokens.join(' '));
      }
    }
  }
  return [...targets];
}

export function speechResult(transcript,item,guided) {
  const targets = targetsFor(item,guided);
  const said = words(spokenNumber(transcript,targets));
  const model=said && !targets.includes(said) && targets.find(t=>acceptedAccent(said,t));
  return {
    amber:!!model,model,
    exact: !!said && targets.includes(said),
    prefix: !!said && targets.some(target => target.startsWith(said+' ')),
  };
}

export function matchesSpeech(text,item,guided){
  const {exact,amber}=speechResult(text,item,guided);
  return exact || amber;
}
export const matchesEditedLine = (text,item) => targetsFor(item,true,false).includes(words(text));

// Capture may receive « Tú vas », then « a salir », then the rest of
// the question. Only finish early if no longer model is still possible.
export function speechDelay(text,item,guided) {
  const {exact,prefix,amber} = speechResult(text,item,guided);
  if(amber && !prefix)return 0;
  if (exact && !prefix) return 0;
  if (prefix && !exact) return 2200;
  return undefined; // Use the shared pause for an ambiguous or unknown reply.
}
