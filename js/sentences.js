// Example sentences from templates: subject + verb form + complement + time word.
// Changes every time, no AI. Questions appear for tú / usted (to practise "¿Comiste arepas ayer?").
import { TIME } from './verbs.js';

const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function example(v, tense, subject, form) {
  const cx = rnd(v.cx);
  const time = rnd(TIME[tense]);
  const ask = (subject.s === 'tú' || subject.s === 'usted' || subject.s === 'ustedes') && Math.random() < 0.5;
  // Spanish drops "yo/tú/nosotros" most of the time; keep él/ella/usted/ellos for clarity.
  const showSubj = !['yo', 'tú', 'nosotros'].includes(subject.s) || Math.random() < 0.3;
  if (ask) {
    const tail = subject.s === 'tú' ? '' : ` ${subject.s}`;
    return `¿${cap(form)}${tail} ${cx} ${time}?`;
  }
  const body = `${showSubj ? subject.s + ' ' : ''}${form} ${cx} ${time}.`;
  return cap(body);
}
