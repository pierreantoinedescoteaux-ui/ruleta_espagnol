// Run with Node 24 from the root of a local TUTOR checkout.
// node path/to/tutor-probes.mjs [optional path to a trusted TUTOR repository]
// Synthetic module-level probes. No app data, learner profile, or network.
// Prints observed outcomes, including known failures. Exit code is not a verdict.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const root = process.argv[2] || process.cwd()
const load = name => import(pathToFileURL(resolve(root, 'research/TUTOR', name + '.mjs')))
const {catalog} = await load('catalog')
const {course} = await load('tasks')
const {compile} = await load('contexts/bank')
const {indexAnswers,interpret} = await load('conversation')
const {next,request,submit,start,save,restore,revise,focus} = await load('tutor')
const {present:topicDisplay,answer} = await load('contexts/session')
const {present} = await load('present')
const {guarded} = await load('horizon/display')

const cards = catalog(63)
const {bank:topics,choices} = compile(cards)
const withGuard = guarded(topics)
const cases = [
  ['core',course(cards),present],
  ['topics',topics,topicDisplay],
  ['topicsWithBaseDisplay',topics,present],
  ['topicsWithHorizonGuard',withGuard,present],
  ['topicsWithBoth',withGuard,topicDisplay]
]
const report = {incidental:[],paraphrase:[],undo:{}}
for (const [name,bank,display] of cases) {
  const index = indexAnswers(bank)
  // Show a different vocabulary card and leave it unanswered. Immediately
  // switch to one chosen grammar exercise without asking for any help.
  for (const [es,key,text] of [['el abrigo','condition','hace'],['rojo','color','rojos']]) {
    const k = cards.find(c => c.es === es).key
    const s = start()
    const intro = request(bank,s,k,'new',1)
    display(bank,s,intro,1)
    focus(s,[key])
    const direct = next(bank,s,1)
    display(bank,s,direct,1)
    const e = submit(s,...interpret(index,direct,text),'1',1)
    report.incidental.push({name,model:intro.model,cue:direct.cue,text,credit:e.credit,shown:e.shown})
  }

  if (name === 'core') continue // No supplementary pairs in the base bank.
  const counts = {name,total:0,firstHit:0,unassisted:0,unassistedTransfer:0,
    afterReveal:0,afterRevealTransfer:0,firstFailure:null}
  // Both histories receive the same two directed exchanges. In one, the
  // learner sees the second model and leaves without responding. After
  // reload, the learner gives a registered alternate answer in both arms.
  // Independent recall can return. The revealed situation is no longer new.
  for (const [k,[a,b]] of choices) {
    counts.total++
    function attempt(s,q,d,text) {
      display(bank,s,q,d)
      return submit(s,...interpret(index,q,text),'id'+d,d)
    }
    const s = start()
    const first = attempt(s,a,1,a.models[0])
    if (first.credit.includes(k)) counts.firstHit++
    const clean = restore(save(s))
    const t = attempt(clean,b,14,b.variants[0].text)
    if (t.credit.includes(k)) counts.unassisted++
    if (clean.memory[k].transfers === 1) counts.unassistedTransfer++
    display(bank,s,b,2,['full'])
    const copy = restore(save(s))
    const e = attempt(copy,b,14,b.variants[0].text)
    if (e.credit.includes(k)) counts.afterReveal++
    if (copy.memory[k].transfers === 1) {
      counts.afterRevealTransfer++
      counts.firstFailure ??= [b.models[0],b.variants[0].text]
    }
  }
  report.paraphrase.push(counts)
}

// The contexts helper generates IDs from log length. The core saved
// client has its own counter. Check the helper and a new explicit ID.
const k = [...choices.keys()].find(k => topics.byKey.get(k).card.es === 'diez minutos')
const [first] = choices.get(k)
const index = indexAnswers(topics)
let state = start()
function reply(day) {
  topicDisplay(topics,state,first,day)
  return answer(index,state,first,first.models[0],day)
}
const initial = reply(1)
state = restore(save(revise(state,initial.id)))
const retry2 = reply(2)
const retry3 = reply(3)
const unique = submit(state,...interpret(index,first,first.models[0]),'unique',3)
report.undo = {originalId:initial.id,retryDay2:retry2?.id??null,
  retryDay3:retry3?.id??null,explicitNewId:unique?.id??null,events:state.log.length}
console.log(JSON.stringify(report,null,2))
