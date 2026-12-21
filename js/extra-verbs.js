// Additional conjugation rules for imported vocabulary. Meanings and examples
// belong to the learner's card. The course still owns its own authored verbs.
import { verbBatches } from './extra-verb-data.js';

let index;
export function extraVerb(value) {
  if (typeof value!=='string') return null;
  const inf=value.trim().toLowerCase().normalize('NFC');
  if (!/^[a-zñü]*[aeií]r$/u.test(inf)) return null;
  if (!index) {
    index=new Map();
    for (const [words,rules] of verbBatches) {
      for (const word of words.split(' ')) index.set(word,rules);
    }
  }
  const rules=index.get(inf);
  if (!rules) return null;
  const verb={inf,...rules};
  if (verb.pres) verb.pres=verb.pres.slice();
  if (verb.pret) verb.pret=verb.pret.slice();
  return verb;
}
