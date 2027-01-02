// Étude locale. Les exemples reprennent directement les planches du lecteur.
const fs = require('node:fs')
process.chdir(__dirname)
const plates = require('./planches.cjs')
const htmlHead = fs.readFileSync('index.html','utf8').split('<body>')[0].replace('Planches fixes','Essai guidé')
const {page,head,body,small,corrections,foot,nextButton}=require('./bibliotheque.cjs')
const long=require('./pilote.json').longExample
const ids = ['74a','74c','74f','74d','41e','50','six']
plates.set('six',{html:page(head('Ta réponse'),body(small(long.prompt),corrections(long.parts)),foot(nextButton()))})
function study(){
  const find = selector=>document.querySelector(selector)
  const glass = find('#glass'), chooser = find('#scenario'), note = find('#note')
  const copy = id=>find('#p'+id).content.cloneNode(true)
  const say = text=>{note.textContent = text}
  const instructions = {
    '74a':'Touchez Continuer pour essayer la leçon.',
    '74c':'Micro simulé. Touchez le champ ou le carré rouge pour corriger le mot.',
    '74f':'Touchez « abrigo », remplacez-le par « abrimos » puis vérifiez.',
    '74d':'Réponse validée. Continuez pour essayer le classement des erreurs.',
    '41e':'Choisissez une catégorie. Le menu se ferme et les autres choix restent en place.',
    'six':'Classez séparément les deux occurrences de « fue ». Les six choix sont indépendants.',
    '50':'Une seule erreur. Ouvrez le sélecteur et changez son classement.'
  }
  function classify(){
    const rows = [...glass.querySelectorAll('.uSelect')]
    const menu = glass.querySelector('.menu6') || copy('41e').querySelector('.menu6')
    menu.id = 'categories'
    menu.setAttribute('role','group')
    const check = menu.querySelector('svg')
    let current
    function close(restore){
      if(!current)return
      current.setAttribute('aria-expanded','false')
      current.querySelector('svg').style.transform=''
      menu.hidden=true
      if(restore)current.focus({preventScroll:true})
      current=null
    }
    function toggle(row){
      const same = current===row
      close(false)
      if(same)return
      current=row
      row.setAttribute('aria-expanded','true')
      row.querySelector('svg').style.transform='rotate(180deg)'
      row.closest('.grade6').append(menu)
      menu.setAttribute('aria-label',row.previousElementSibling.textContent)
      menu.hidden=false
      for(const option of menu.querySelectorAll('button')){
        const selected=option.querySelector('b').textContent===row.textContent
        option.classList.toggle('active6',selected)
        option.setAttribute('aria-pressed',String(selected))
        if(selected)option.append(check)
        option.onclick=()=>{
          row.firstChild.nodeValue=option.querySelector('b').textContent
          close(true)
        }
      }
    }
    for(const row of rows){
      const description = row.previousElementSibling
      description.id='segment-'+rows.indexOf(row)
      row.setAttribute('aria-describedby',description.id)
      row.setAttribute('aria-controls','categories')
      row.setAttribute('aria-expanded','false')
      row.querySelector('svg').replaceWith(copy('41e').querySelector('.uSelect svg'))
      row.onclick=()=>toggle(row)
    }
    glass.onkeydown=e=>{if(e.key==='Escape')close(true)}
    if(rows.length>1)toggle(rows[1])
    else {rows[0].closest('.grade6').append(menu);menu.hidden=true}
  }
  function show(id){
    chooser.value=id
    glass.onkeydown=null
    glass.replaceChildren(copy(id))
    say(instructions[id])
    const main=glass.querySelector('main')
    const primary=main.querySelector('.sheet .primary') || main.querySelector('.primary')
    if(id==='74a')primary.onclick=()=>show('74c')
    if(id==='74c'){
      const stop=main.querySelector('.uMainMic')
      stop.onclick=()=>show('74f')
      const field=document.createElement('button')
      field.type='button'
      field.className='field7'
      field.setAttribute('aria-label','Arrêter et modifier la transcription')
      field.innerHTML='&nbsp;'
      field.onclick=()=>{
        show('74f')
        glass.querySelector('input').focus()
      }
      main.querySelector('.field7').replaceWith(field)
    }
    if(id==='74f'){
      const field=main.querySelector('.field7')
      const input=document.createElement('input')
      input.type='text'
      input.lang='es'
      input.spellcheck=false
      input.autocomplete='off'
      input.setAttribute('aria-label','Forme de abrir pour nosotros')
      input.value=field.textContent
      input.className='field7'
      field.replaceWith(input)
      input.onfocus=()=>input.select()
      input.oninput=()=>{primary.disabled=!input.value.trim()}
      primary.onclick=()=>{
        if(input.value.trim().toLowerCase()==='abrimos')return show('74d')
        say('Essayez « abrimos ». Le brouillon reste modifiable.')
        input.focus()
      }
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)primary.click()}
    }
    if(id==='74d')primary.onclick=()=>show('41e')
    if(main.querySelector('.grade6')){
      classify()
      primary.onclick=()=>show(id==='41e'?'50':id==='50'?'74c':'74a')
    }
    for(const button of main.querySelectorAll('button')){
      if(!button.onclick && !button.matches('.choice6')){
        button.setAttribute('aria-disabled','true')
        button.tabIndex=-1
      }
    }
    window.scrollTo(0,0)
    main.focus({preventScroll:true})
  }
  chooser.onchange=()=>show(chooser.value)
  find('#reset').onclick=()=>show(chooser.value)
  find('#theme').onclick=()=>document.documentElement.classList.toggle('dark')
  show('74a')
}
fs.writeFileSync('essai.html',htmlHead+`<style>
#note{max-width:412px;padding:9px 14px;margin:auto;background:var(--mint);color:var(--green);font-weight:850}
#glass main{min-height:calc(100dvh - 96px)}
#glass main button:not([aria-disabled]),#glass main button:not([aria-disabled]) *{cursor:pointer}
#glass main .field7:is(input){cursor:text;width:6em;font-weight:900}
#glass [hidden]{display:none!important}
#glass button[aria-disabled]{pointer-events:none}
#glass main:focus{outline:none}
</style><body>
<header id="review">
<select id="scenario" aria-label="Essai guidé">
<option value="74a">74a · Leçon</option><option value="74c">74c · Écoute simulée</option>
<option value="74f">74f · Modifier le mot</option><option value="74d">74d · Vérification</option>
<option value="41e">41e · Trois erreurs</option><option value="50">50 · Une erreur</option>
<option value="six">Essai · Six erreurs</option>
</select>
<button id="reset" aria-label="Recommencer cette étape">↺</button>
<button id="theme" aria-label="Changer de thème">◐</button>
</header>
<p id="note" role="status"></p>
<section id="glass"></section>
`+ids.map(id=>'<template id="p'+id+'">'+plates.get(id).html+'</template>').join('\n')+
  '\n<script>('+study.toString()+')()</script>\n</body></html>\n')
