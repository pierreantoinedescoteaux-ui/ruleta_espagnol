// Usage: node scripts/import-frequency.mjs /path/to/es_50k.txt [--check]
// Keep the corpus outside Git. See docs/FREQUENCY.md for source and license.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { entries } from '../js/dictionary-data.js';
import { studyCards } from '../js/study-cards.js';
import { sentenceTerms } from '../js/sentence-terms.js';

const [, , path, check] = process.argv;
if (!path || (check && check !== '--check')) throw Error('Expected es_50k.txt [--check]');
const source = readFileSync(path);
const hash = createHash('sha256').update(source).digest('hex');
if (hash !== 'dcff3ad4316192f4dc4ff7d26e637c6ff314ef1ca0f3f720c5649018a71056c0')
  throw Error('Expected the Spanish 2018 FrequencyWords top 50,000 file.');

const cards = studyCards({notebook:{cards:[]}});
const labels = [...entries.map(([es])=>es), ...[...cards.values(), ...sentenceTerms].map(card=>card.es)];
const inventory = new Set(labels.flatMap(es=>es.toLowerCase().normalize().match(/\p{L}+/gu) || []));
const ranks = [];
let previous, rank;
for (const [i,line] of source.toString('utf8').trim().split('\n').entries()) {
  const [word,count] = line.split(' ');
  if (previous !== count) rank = i+1; // Ties share the first position, even across a band boundary.
  previous = count;
  if (inventory.has(word)) ranks.push(JSON.stringify(word)+':'+rank);
}
const lines = [];
for (let i=0;i<ranks.length;i+=10) lines.push(ranks.slice(i,i+10).join(','));
const output = `// SPDX-License-Identifier: CC-BY-SA-4.0
// Adapted ranks from Hermit Dave, FrequencyWords (es, 2018) via OPUS OpenSubtitles.
// https://github.com/hermitdave/FrequencyWords/blob/master/content/2018/es/es_50k.txt
// https://www.opensubtitles.org/ · https://creativecommons.org/licenses/by-sa/4.0/
// Source, changes and license links in docs/FREQUENCY.md. Regenerate with scripts/import-frequency.mjs.
// Source SHA-256 ${hash}
export const ranks = {
${lines.join(',\n')}
};
`;
const file = new URL('../js/frequency-data.js',import.meta.url);
if (check) {
  if (readFileSync(file,'utf8') !== output) throw Error('Rebuild js/frequency-data.js');
} else writeFileSync(file,output);
console.log(ranks.length,'Spanish spellings ranked');
