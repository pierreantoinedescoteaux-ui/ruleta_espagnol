// Compare the transcript, never infer pronunciation quality from speech-to-text.
const words = value => value.normalize('NFC').toLowerCase().replace(/[^a-záéíóúüñ]+/gu, ' ').trim();
export function matchesSpeech(transcript, item, guided) {
  const said = words(transcript);
  const form = words(item.form);
  const targets = [form];
  if (guided) targets.push(words(item.cue.es));
  const subject = words(item.subject.s);
  return targets.some(target => said === target || (!target.startsWith(subject+' ') && said === subject+' '+target));
}
