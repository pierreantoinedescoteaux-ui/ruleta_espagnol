// Exécuter avec node inventaire.cjs après avoir régénéré le lecteur.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
process.chdir(__dirname)
const order = require('./ordre.json')
const plates = require('./planches.cjs')
require('./catalogue.cjs')(plates)
const paints = require('../references/mesures.json')
const icons = require('./symboles.json')
const reader = fs.readFileSync('index.html','utf8')
const css = ['fondations.css','bibliotheque.css'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
const ids = order.all.map(([id])=>id)
const pilot = ['01','15','26a','32a','41e']
const key = id => id==='01' ? 'home' : 'p'+id
const unique = list => [...new Set(list)]
const count = (id, token) => plates.get(id).html.split(token).length-1
const assets = s=>unique([...s.matchAll(/\.\.\/\.\.\/((?:assets|vendor)\/[\w\/.-]+\.(?:woff2|png|webp))/g)].map(m=>m[1])).sort()
const save=(name,data)=>fs.writeFileSync(name,JSON.stringify(data,null,2)+'\n')
const roles = {
  decouverte:'discovery7', irregularite:'exception7', objectifLecon:'lesson7', edition:'field7', structure:'bar nav actions content', feuille:'sheet centered', calendrier:'month4 day4 goalTile',
  depart:'uStart uLexActions', formats:'uPicker', parametres:'uConfig', progression:'uProgress',
  lexique:'entry levelDots', reponse:'uSentence uBlank uInput uMics', aide:'uTools uPromptBar hintBar',
  correction:'solution6 grade6', succes:'uGood uAdvance', reference:'uRule uTable vTable',
  roulette:'uMachine', sprint:'uStage challenge6', bilan:'uFrame uDay uTotals', pause:'uPaused uPause'
}
assert.deepEqual([...reader.matchAll(/<template id="(.*?)">/g)].map(m=>m[1]),ids.map(key))
assert.equal(new Set(ids).size,plates.size)
assert.equal(plates.size,212)
for(const id of [...order.short,...order.focus])assert(plates.has(id))
for(const id of pilot)for(const width of [320,412])for(const theme of ['clair','sombre']){
  assert(fs.existsSync('../references/'+id+'-'+width+'-'+theme+'.png'))
  assert(paints[width+'-'+theme][id])
}
for(const id of ['46','46a','46b','47','48','48a','49','50','50a'])assert.equal(count(id,'class="uReel"'),3,id)
for(const id of ['41e','50a'])assert.equal(count(id,'class="grade6"'),3,id)
assert.equal(count('41e','class="scrim"'),0)
for(const id of ['40','40a','41g','50'])assert.equal(count(id,'class="grade6"'),1,id)
for(const id of ['74c','74f'])assert.equal(count(id,'class="field7"'),1,id)
assert(count('74a','lesson7')&&!count('74a','family6'))
for(const id of ['27d','45l'])assert.equal(count(id,'class="discovery7"'),1,id)
assert.equal(count('45r','class="uReel"'),3)
const {corrections}=require('./bibliotheque.cjs')
for(const n of [0,1,2,3,6,30]){
 const parts = Array.from({length:n},(_,i)=>({id:'verb'+i,original:'fue',expected:'fui'}))
 const html=corrections(['Ayer ',...parts,'.'],{open:'verb1'})
 for(const name of ['grade6','uSelect','fix6'])assert.equal(html.split('class="'+name+'"').length-1,n)
 assert.equal(html.split('class="menu6"').length-1,n>1?1:0)
 if(!n)assert(!html.includes('correction'))
}
for(const id of ['01','01g','01h'])for(const m of ['homeLogo4','goalTile','<nav '])assert(count(id,m),id)
for(const id of ['31','31a','32a','39a','39b','50a'])for(const m of ['context6','uProgress','Pause'])assert(count(id,m),id)
for(const id of ['71b','71c'])assert.equal(count(id,'uStage'),0)
for(const id of ['72','72a','72g'])assert(count(id,'skip6')&&!count(id,'grade6'))
const screens=ids.map((id,i)=>{
  const {html,name,part}=plates.get(id)
  assert(reader.includes('<section id="glass" inert>'+html+'</section>'),id)
  if(html.includes('guided6'))assert.equal(count(id,'uMark chosen'),count(id,'class="uOption'),id)
  const classes=new Set([...html.matchAll(/class="([^"]+)"/g)].flatMap(m=>m[1].split(/\s+/)))
  const components=Object.keys(roles).filter(k=>roles[k].split(' ').some(c=>classes.has(c)))
  let status = 'maquette'
  if (/^[IC]/.test(id)) status='bibliothèque'
  else if (/^(65|66|67|68|69|70|77)$/.test(id)) status='provisoire'
  else if (/^(51a|64b|64c)$/.test(id)) status='exploration'
  else if(['71b','71c','45q'].includes(id)) status='à calibrer'
  return {id,page:i+1,name,part,status,pilot:pilot.includes(id),link:'index.html#'+key(id),components,images:assets(html)}
})
const files=assets(reader+'\n'+css)
for(const f of files)assert(fs.existsSync(path.join('../..',f)),f)
for(const f of ['index.html','mouvement.html','planches.cjs','revue.cjs','fondations.css','bibliotheque.css','fragments.json']){
  assert(!/\.\.\/(?:archive|0\d)\//.test(fs.readFileSync(f,'utf8')),f)
}
save('registre.json',{version:7,base:'ff1a774',pilot,roles,files,screens})
const themes = {}
for(const theme of ['clair','sombre']){
  const size=paints['412-'+theme]
  const c=size.roles
  themes[theme]={surface:c.paper,card:c.card,text:c.ink,secondary:c.soft,divider:c.line,link:c.green,
    emphasis:c.blue,action:c.sun,actionText:size['01'].principal.color,success:c.mint,help:c.honey,
    review:c.pink,error:c.red,irregular:c['exception7'],irregularText:c['onException7'],overlay:c.shade,reelCase:c.shell5,reelEdge:c.edge5,
    mistake:c.bad6,mistakeText:c.err6,achievement:c.sun6}
}
save('jetons.json',{themes,fonts:{title:'Baloo 2',body:'Nunito'},px:{space:[8,12,16],margin:20,
  narrowMargin:14,touchMin:44,navMin:48,primaryMin:52,radius:20,actionRadius:18},
  rem:{title:2,heading:1.5,body:1,secondary:.875,answer:1.37,correction:1.4}})
console.log(screens.length,'planches,',files.length,'ressources locales,',Object.keys(icons).length,'noms de pictogrammes.')

const examples=require('./pilote.json')
assert.deepEqual(new Set(Object.keys(examples.screens)), new Set(pilot))
assert.equal(examples.storage,'memory-only')
for(const [n,props] of Object.entries(examples.screens)){
 const h=plates.get(n).html
 for(const value of [props.title,props.prompt,props.query,props.scope?.title,props.priority?.unitTitle].filter(Boolean)){
   assert(h.includes(value), n+' '+value)
 }
}
