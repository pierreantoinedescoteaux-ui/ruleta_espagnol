// Offline bulk check. Run after a dictionary, category or notebook change.
// No learner profile required. Never use display position as an identifier.
import assert from 'node:assert/strict';
import { entries } from '../js/dictionary-data.js';
import { exactSenses } from '../js/dictionary.js';
import { sheetChoices } from '../js/notebook-ui.js';
import { catalogSense } from '../js/notebook.js';
import { keyFor } from '../js/stars.js';
import { genderFor } from '../js/word-hints.js';

const groups=Map.groupBy(entries,([es])=>es.trim().normalize().toLowerCase());
const counts={entries:entries.length,spellings:groups.size,repeated:0,meanings:0,sharedTranslations:0,nounChecks:0};
function key(row){
  const known=catalogSense(row);
  return known ? keyFor(known) : JSON.stringify([row.es,row.fr,row.pos]);
}
for(const [word,rows] of groups){
  const meanings=exactSenses(word);
  assert.equal(meanings.length,rows.length,'Lost source entry for '+word);
  if(rows.length<2)continue;
  counts.repeated++;
  counts.meanings+=rows.length;
  const pairs=Map.groupBy(meanings,row=>row.fr);
  for(const pair of pairs.values())if(pair.length>1)counts.sharedTranslations++;
  assert.equal(new Set(meanings.map(key)).size,meanings.length,'Merged meanings for '+word);
  const options=new Set(sheetChoices(word).map(key));
  const nounOptions=new Map();
  for(const row of meanings){
    const id=key(row);
    assert.ok(options.has(id),'Missing choice '+id);
    // Exercise article input as a search prefix, not a grammar judgment
    // about count, stress, proper names or the correct definite article.
    const gender=genderFor(row);
    if(row.pos!=='Nom' || !gender)continue;
    const query=(gender==='f'?'la ':'el ')+word;
    if(!nounOptions.has(query))nounOptions.set(query,new Set(sheetChoices(query).map(key)));
    assert.ok(nounOptions.get(query).has(id),'Article query lost '+id);
    counts.nounChecks++;
  }
}
console.log('Dictionary and notebook',JSON.stringify(counts));
