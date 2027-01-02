// Étude muette de la transition, finale et réactions du duo.
const fs=require('node:fs')
const index=require('./planches.cjs')
const head=fs.readFileSync('index.html','utf8').split('<body>')[0].replace('Planches fixes','La finale')
const frames=['72d','41b','41c','01g','72e','72f','72a'].map(id=>'<template>'+index.get(id).html+'</template>').join('')
fs.writeFileSync('mouvement.html',head+frames+`
<style>
body{margin:0;padding:0;background:#112f41;overflow:hidden;display:grid;place-content:center;justify-items:center;height:100dvh;gap:8px}
#box{position:relative;overflow:hidden;border-radius:19px;background:#fff8eb}
#glass{width:400px;height:910px;transform-origin:0 0}
#glass main{min-height:910px}
#choices{display:flex;align-items:center;gap:9px}
#choices button{border:0;border-radius:16px;background:#d9f5ff;color:#113346;padding:9px 14px;font-weight:800;min-height:44px;cursor:pointer}
#choices button:first-child{background:#ffce37}
#choices button[aria-pressed=true]{background:#abe8cd}
#choices [hidden]{display:none!important}
#choices button:disabled{opacity:.45}
#caption{color:white;font-weight:800;font-size:15px}
#glass .uFrame.trace{background:var(--paper)}
#glass .traceOverlay{position:absolute;left:-5px;top:-5px;width:calc(100% + 10px);height:calc(100% + 10px);pointer-events:none}
#glass main .uAdvance svg:not(.ico){stroke-dasharray:100 100}
#scene6{font:inherit;color:white;background:#19445b;border:1px solid #82adbf;border-radius:12px;height:44px;padding:0 10px;max-width:96vw}
#glass .react6 .uDancers{transform:none;background-position-y:0%}
</style>
<body>
<div id="caption" role="status"></div>
<select aria-label="Choisir une étude" id="scene6"><option>Finale et médaille</option><option>Bonne réponse · saut</option><option>Erreur ou mot passé · faux pas</option></select>
<div id="box"><section id="glass" inert></section></div>
<div id="choices"><button id="play">Lire</button><button id="step">Suivant</button><button id="calm" aria-pressed="false">Réduit</button></div>
<script>
const $=id=>document.getElementById(id)
const glass=$('glass'), box=$('box'), play=$('play'), step=$('step'), calm=$('calm')
const frames=[...document.querySelectorAll('template')]
const labels=['72d · Finale','41b · Médaille','41c · Journée','01g · Accueil']
const times=[3000,2000,2200,0]
let part=0, timer, running=false, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function resize(){
 const k=Math.min(1,(innerWidth-14)/400,(innerHeight-155)/910)
 box.style.width=400*k+'px';box.style.height=910*k+'px'
 glass.style.transform='scale('+k+')'
}
addEventListener('resize',resize);resize()
function move(sel,frames,duration,easing='linear',delay=0,count=1){
 if(!running||reduced)return
 glass.querySelectorAll(sel).forEach(el=>el.animate(frames,{duration,delay:delay+parseFloat(el.style.getPropertyValue('--delay')||0),easing,iterations:count,fill:'both'}))
}
const scene=$('scene6')
function reaction(){
 clearTimeout(timer)
 const yes=scene.selectedIndex===1
 const idx=yes?4:5
 const display=i=>glass.replaceChildren(frames[i].content.cloneNode(true))
 running=true
 calm.setAttribute('aria-pressed',String(reduced))
 step.hidden=true
 play.textContent='Rejouer'
 $('caption').textContent=(yes?'72e · Réussite':'72f · Faux pas')+' · Étude sans son'
 display(idx)
 move('.uPeople i',[{backgroundPositionY:'0%'},{backgroundPositionY:'114.285714%'}],480,'steps(8)')
 move('.uDancers',[{backgroundPositionY:'0%'},{backgroundPositionY:'100%'}],480,'steps(16, jump-none)')
 move('.uDancers',yes?[{translate:'0 0'},{translate:'0 -14px',offset:.42},{translate:'0 0'}]:[{rotate:'0deg'},{rotate:'-9deg',translate:'-5px 0',offset:.38},{rotate:'3deg',offset:.72},{rotate:'0deg'}],410,'ease-in-out')
 timer=setTimeout(()=>{
  display(6)
  const content=glass.querySelector('.content')
  content.querySelector('.uProgress b').textContent='22 / 30'
  content.querySelector('.meter i').style.width='73.33%'
  content.querySelector('.uSentence').textContent='la ligne d’arrivée'
  const time=content.querySelector('.split b')
  if(time)time.textContent='0:27'
  running=false
 },620)
}
scene.onchange=()=>{if(scene.selectedIndex)reaction();else{step.hidden=false;running=false;show(0)}}
function show(n){
 clearTimeout(timer);part=n
 if(n===3)running=false
 glass.replaceChildren(frames[n].content.cloneNode(true))
 $('caption').textContent=labels[n]+' · Étude sans son'
 calm.setAttribute('aria-pressed',String(reduced))
 play.textContent=running?'Arrêter':n===3?'Rejouer':'Lire'
 step.disabled=n===3
 if(!running)return
 if(n===0){
  move('.uPeople i',[{backgroundPositionY:'0%'},{backgroundPositionY:'114.285714%'}],600,'steps(8)',0,5)
  move('.uDancers',[{backgroundPositionY:'0%'},{backgroundPositionY:'100%'}],1000,'steps(16, jump-none)',0,3)
 }
 if(n===1&&!reduced){
  const f=glass.querySelector('.uFrame')
  f.classList.add('trace')
  const x=f.offsetWidth, y=f.offsetHeight
  const path='M '+x/2+' 3 H '+(x-30)+' q 27 0 27 27 V '+(y-30)+' q 0 27 -27 27 H 30 q -27 0 -27 -27 V 30 q 0 -27 27 -27 Z'
  f.insertAdjacentHTML('afterbegin','<svg class="traceOverlay"><defs><linearGradient id="metal" x2="1" y2="1"><stop stop-color="#b95817"/><stop offset=".5" stop-color="#ffd195"/><stop offset="1" stop-color="#a9480f"/></linearGradient></defs><path d="'+path+'" stroke="url(#metal)" fill="none" stroke-width="5" pathLength="100" stroke-dasharray="100 100" stroke-linecap="round"/></svg>')
  move('.traceOverlay path',[{strokeDashoffset:100},{strokeDashoffset:0}],860,'ease-in-out',410)
  move('.minted .vCoin',[{transform:'scale(.1) rotateY(-90deg)',opacity:0},{transform:'scale(1.13) rotateY(0deg)',opacity:1,offset:.72},{transform:'scale(1)'}],520,'ease-out')
  move('.uAward',[{opacity:0,transform:'scale(1.45)'},{opacity:1,transform:'scale(1)'}],220,'ease-in',1010)
 }
 if(n===2){
  move('.raised',[{transform:'translateY(70px)',opacity:0},{transform:'none',opacity:1}],280,'ease-out')
  move('.uWeek>div:nth-child(3)',[{transform:'scale(1.7)',opacity:0},{transform:'scale(.93)',opacity:1},{transform:'none'}],390,'ease-out',370)
 }
 move('.party .uConfetti i,main>.uFrame .uConfetti i,.uDay .uConfetti i',[{translate:'0 -160px',rotate:'-100deg',opacity:0},{opacity:1,offset:.22},{translate:'0 35px',rotate:'160deg',opacity:1}],Math.min(times[n]-400,2200),'ease-out')
 move('.uAdvance rect',[{strokeDashoffset:100},{strokeDashoffset:0}],times[n])
 timer=setTimeout(()=>show(n+1),times[n])
}
play.onclick=()=>{if(scene.selectedIndex)return reaction();running=!running;show(running?0:part)}
step.onclick=()=>show(Math.min(3,part+1))
calm.onclick=()=>{reduced=!reduced;if(scene.selectedIndex)return reaction();show(part)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){running=false;clearTimeout(timer);if(!scene.selectedIndex)show(part)}})
show(0)
</script>
</body></html>`)
