// Use only lemma, spelling and inflection data. No authored examples or topics.
import {VERBS} from '../../js/verbs.js'
import {verbBatches} from '../../js/extra-verb-data.js'
import {conjugate} from '../../js/conjugate.js'
import {genders} from '../../js/dictionary-gender.js'
import {entries} from '../../js/dictionary-data.js'

const verbs = new Map()
for (const [words, rules] of verbBatches)
  for (const inf of words.split(' ')) verbs.set(inf,{inf,...rules})
for (const v of VERBS) verbs.set(v.inf,v)
const forms = {}
for (const [inf, v] of verbs) {
  const pres = conjugate(v,'pres')
  forms[inf] = [pres[0],pres[2],conjugate(v,'pret')[0],...['impf','fut','cond'].map(t=>conjugate(v,t)[0])]
}
const pos = {}, dictionary = {}
for (const [i,[word,fr,code]] of entries.entries()) {
  if (code==='n'||code==='v') {
    if (!Object.hasOwn(dictionary,word)) dictionary[word]=[]
    dictionary[word].push([code,genders[i],fr.toLowerCase()])
  }
  if (!Object.hasOwn(pos,word)) pos[word] = []
  if (!pos[word].includes(code)) pos[word].push(code)
}
console.log(JSON.stringify({forms,pos,dictionary}))
