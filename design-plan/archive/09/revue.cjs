// Génère le lecteur hors ligne avec les seules maquettes, sans importer l’application.
const fs=require('node:fs')
const {icon}=require('./bibliotheque.cjs')
const index=require('./planches.cjs')
require('./catalogue.cjs')(index)
const short='01g 32a 41 41b 41c 41d 41e 42 43 44a 45 45a 45d 45f 46 47 50 51 55f 55d 56 57a 59d 71b 72c 72d 74 74a 78 C4'.split(' ')
const focus=['41e','45d','71b','74a','01g']
const sort=n=>n.startsWith('I')?9000+Number(n[1]):n.startsWith('C')?9100+Number(n[1]):parseInt(n)*100+(n[2]?n.charCodeAt(2)-96:0)
const sorted=[...index.values()].sort((a,b)=>sort(a.id)-sort(b.id))
let tags='',last='',templates='',notes='# Village 5 · Index\n\n◆ Revue courte · ★ Décision à examiner en priorité. Les numéros restent ceux des séries initiales. Les écrans 56a et 78b sont retirés. Les fiches I et C sont des références.\n'
for(const {id,name,part,note,html} of sorted){
 if(!html||!part||!name||!note||html.includes('undefined'))throw Error('Planche incomplète '+id)
 if(last!==part){tags+=(last?'</optgroup>':'')+'<optgroup label="'+part+'">';last=part;notes+='\n## '+part+'\n'}
 const key=id==='01'?'home':'p'+id
 const prefix=focus.includes(id)?'★ ':short.includes(id)?'◆ ':''
 tags+='<option value="'+key+'">'+prefix+id+' · '+name+'</option>'
 notes+='\n'+prefix+'**'+id+'** · ['+name+'](index.html#'+key+') — '+note+'\n'
 templates+='<template id="'+key+'"><section id="glass" inert>'+html+'</section><aside><div class="eyebrow">Planche '+id+' · '+part+'</div><h2>'+name+'</h2><p>'+note+'</p><p><span>Maquette de conception</span> · ◆ Sélection courte · ★ À arbitrer</p></aside></template>\n'
}
const source=fs.readFileSync('../08/index.html','utf8')
const header=source.slice(0,source.indexOf('<optgroup')).replaceAll('Village 4','Village 5').replace('href="commun.css">','href="../08/commun.css">\n<link rel="stylesheet" href="bibliotheque.css">')
const actions=source.slice(source.lastIndexOf('</optgroup>'),source.indexOf('<template id="home"'))
const script=source.slice(source.lastIndexOf('<script>')).replaceAll('Village 4','Village 5')
fs.writeFileSync('index.html',header+tags+actions+templates+script)
fs.writeFileSync('reperes.md',notes.trim()+'\n')
fs.writeFileSync('ordre.json',JSON.stringify({all:sorted.map(o=>[o.id,o.name,o.part]),short,focus},null,2)+'\n')
console.log('Planches',sorted.length,'Sélection',short.length)
