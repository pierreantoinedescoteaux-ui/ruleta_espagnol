'use strict'
const $=s=>document.querySelector(s)
const root=$('#app')
const outline={
 home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2Z M9 3v16m6-14v16',
 play:'M8 5l11 7-11 7Z',learn:'M4 8 12 4l8 4-8 4Zm0 4 8 4 8-4M4 16l8 4 8-4',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',right:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',
 mic:'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v3M9 21h6',
 check:'m4 12 5 5 11-11', close:'M5 5l14 14M19 5 5 19',plus:'M12 4v16M4 12h16',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
 translate:'M2 6h12m-6-3v3m3 0Q10 14 3 17M5 9q2 5 7 7m1 5 4-11 5 11m-7.5-4h6',
 eye:'M2 12Q12-4 22 12 12 28 2 12Zm7 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 hide:'M3 3l18 18M10 5Q17 4 22 12l-3 4M6 7l-4 5q6 9 14 6m-7-8a3 3 0 0 0 5 5',
 hint:'M9 17c0-4-4-4-4-8a7 7 0 0 1 14 0c0 4-4 4-4 8Zm1 4h4',
 edit:'M4 15 16 3q5 0 5 5L9 20l-6 1Zm10-10 5 5M4 15l5 5',
 blocks:'M3 4h7v6H3Zm11 0h7v6h-7ZM3 14h12v6H3Zm16 0h2v6h-2Z',
 model:'M3 4h18v15H3ZM7 9h10M7 14h6',settings:'M3 7h4m5 0h9M3 17h9m5 0h4M7 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M12 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 calendar:'M3 5h18v16H3ZM7 3v5m10-5v5M3 10h18M8 15h2m4 0h2',
 image:'M3 4h18v16H3Zm0 13 6-6 5 5 3-3 4 4M15 8h1',
 mark:'M4 4h16v16H4Zm4 5 2 2 4-4m-6 9h8',
 star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
 review:'M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l4 2',talk:'M3 4h18v13H9l-6 4Zm5 6h1m3 0h1m3 0h1',
 offline:'M3 3l18 18M2 9q3-3 6-3m4-1q6 0 10 4M5 13q3-3 7-3m-4 7q4-4 8 0m-4 3h.1',
 sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 medal:'M5 3h6l4 7m4-7h-4l-3 4m-7-4 5 8m9-8-5 8m-8 5a6 6 0 1 0 12 0 6 6 0 1 0-12 0',
 filter:'M3 5h18l-7 8v6l-4 2v-8Z',help:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.1',
 pause:'M8 5v14m8-14v14',save:'M6 3h12v18l-6-4-6 4Z',undo:'M4 10h11a6 6 0 0 1 0 12M10 4l-6 6 6 6',
 flag:'M5 22V4c4-5 9 5 15 0v10c-6 5-11-5-15 0'
}
const ico=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+outline[k]+'"/></svg>'
const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const art=k=>'../../../assets/'+(k.includes('/')||['rumbo','terrain','cocora','cartagena','salento','medellin','velitas'].includes(k)?k:'topics/'+k)+'.webp'
const pic=(k,n=48,cls='')=>'<img alt="" class="'+cls+'" src="'+art(k)+'" width="'+n+'" height="'+n+'">'
const btn=(act,label,cls='',attr='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attr+'>'+label+'</button>'
const icon=(act,k,title,cls='round',attr='')=>btn(act,ico(k),cls,'title="'+title+'" aria-label="'+title+'" '+attr)
const link=(act,text)=>btn(act,text,'link')
const primary=(act,title,k='',attr='')=>btn(act,title+(k?ico(k):''),'primary',attr)
const second=(act,title,k='')=>btn(act,(k?ico(k):'')+title,'secondary')
const pill=(act,t,on)=>btn(act,t,'chip','aria-pressed="'+!!on+'"')
const div=(cls,...x)=>'<div class="'+cls+'">'+x.join('')+'</div>'
const flex=(...x)=>div('flex',...x), stack=(...x)=>div('stack',...x), block=(...x)=>div('block',...x)
const es=t=>'<span lang="es">'+t+'</span>', small=t=>'<small>'+t+'</small>', label=t=>div('eyebrow',t)
const title=(t,tool='')=>div('title','<h2>'+t+'</h2>',tool)
const box=(k,c='')=>div('iconbox '+c,ico(k))
const row=(act,t,sub='',a='',end=ico('right'),attr='')=>btn(act,a+'<span>'+t+(sub?small(sub):'')+'</span>'+end,'row',attr)
const tag=t=>'<span class="tag">'+t+'</span>'
const note=(k,t,cls='mint',extra='')=>div('banner '+cls,ico(k),'<span>'+t+'</span>',extra)
const crest=(artName='cities/cali',rank='',size='')=>div('crest '+size+(rank?' won':''),pic(artName),rank?'<i aria-label="Médaille '+({I:'de bronze',II:'d’argent',III:'d’or'})[rank]+'">'+rank+'</i>':'')
const meter=(v,n)=>'<div role="progressbar" aria-label="Progression" aria-valuenow="'+v+'" aria-valuemin="0" aria-valuemax="'+n+'" class="meter"><i style="width:'+v/n*100+'%"></i></div>'
const steps=(v,n)=>flex('<div aria-hidden="true" class="meter stages">'+Array.from({length:n},(_,i)=>'<i class="'+(i+1<v?'past':i+1===v?'now':'')+'"></i>').join('')+'</div>',div('progressLabel',v+' / '+n))
const back=()=>icon('back','back','Retour')
const gear=()=>icon('settings','settings','Réglages')
const search=()=>icon('search','search','Rechercher')
const bar=(t,actions='',leading=back())=>div('bar',leading,'<h1 class="'+(!leading?'big':'')+'">'+t+'</h1>',actions)
const content=(...x)=>div('content',...x)
const foot=(...x)=>div('actions',...x)
const tabs=(names,active,prefix)=>div('tabs',...names.map((t,i)=>btn(prefix+i,t,'','aria-pressed="'+(i===active)+'"')))
const nav=(id,old=false)=>'<nav class="nav" aria-label="Navigation">'+(old?[['home','home','Accueil'],['map','map','Carte'],['lex','book','Lexique'],['review','review','Erreurs'],['settings','settings','Réglages']]:[['home','home','Aujourd’hui'],['map','map','Carte'],['hub','learn','Pratiquer'],['lex','book','Lexique']]).map(([a,k,t])=>btn(a,ico(k)+t,'',id===a?'aria-current="page"':'')).join('')+'</nav>'
const toggle=(a,t,on)=>row(a,t,'','',div('switch'),'role="switch" aria-checked="'+!!on+'"')
const page=(...x)=>'<main tabindex="-1">'+x.join('')+'</main>'
const headScene=()=>div('scene',div('bar',gear(),div('wordmark','Ruleta<em>COLOMBIA</em>'),search()),btn('world',ico('image')+'Mes décors','decor'))
const sq=(a,t,k,c='mint')=>btn(a,pic(k,44)+t,'square '+c)
const states={home:'Aujourd’hui',welcome:'Première visite',goal:'Mon objectif',plan:'Programme',map:'Carte',trail:'Chemin',unit:'Unité',hub:'Pratique libre',sessions:'Liste de séances',search:'Recherche',lex:'Bibliothèque',word:'Fiche de mot',edit:'Éditeur',bulk:'Sélection multiple',confirm:'Confirmation',review:'Révisions',verbs:'Choix ciblé',rule:'Référence',exercise:'Exercice',wrong:'Correction',finish:'Bilan',game:'Jeu',world:'Collection',settings:'Réglages',sync:'Sauvegarde',error:'Incident',empty:'Liste vide',offline:'Hors connexion',first:'Essai',voice:'Autorisation',options:'Formats',ahead:'Séance à venir',old:'Option de navigation A'}
const flows={
 day:['1 · La séance du jour','Ouvre la séance, réponds « Soy Ana de Lima », puis corrige-toi. Reviens en arrière ou recharge à tout moment.','home'],
 library:['2 · Les deux sens','Dans le Lexique, cherche banco. Ouvre le banc puis Mots déjà connus. Ce sens est présélectionné. Vérifie, applique puis annule.','lex'],
 route:['3 · Un autre départ','Depuis la carte, ouvre Cali puis Se présenter. Commence, passe la sélection, saisis quelques mots, reviens à la carte et retrouve le même brouillon par Aujourd’hui.','map']
}
const storeKey='ruleta-design-04-demo-v3'
const initial=()=>({draft:'',choices:[],marks:[],mode:0,tab:0,query:'',word:0,story:'day',stage:'dialogue',done:false,sound:false,origin:'home',paused:false})
let S=initial(), screen='home',ctx='day',toastTimer
const params=new URLSearchParams(location.search)
const raw=params.has('raw')
let dark=params.has('dark')||(!raw&&matchMedia('(prefers-color-scheme:dark)').matches)
const write=()=>{if(!raw)try{sessionStorage.setItem(storeKey,JSON.stringify({...S,dark}))}catch{}}
function say(s){clearTimeout(toastTimer);$('#annonce').textContent=s;toastTimer=setTimeout(()=>$('#annonce').textContent='',3400)}
const attrs=x=>'aria-pressed="'+!!x+'"'
const shortcuts=()=>div('grid',sq('verbs','Verbes','verbs','lav'),sq('sessions','Parler','coffee','mint'),sq('rule','Grammaire','bridge','gold'),sq('game','Roulette','speed','rose'))
const waiting=()=>!!(S.started||S.draft)&&!S.done
function today(old=false){
 const finished=S.done
 return page(headScene(),content(
 undoButton(),title('Aujourd’hui',link('plan',ico('calendar')+'Mon plan')),
 div('hero',div('flex split',div('eyebrow',finished?'Au programme · aujourd’hui':'Cali · À rattraper'),small(finished?'≈ 5 min':'≈ 1 min')),
 flex(crest(finished?'coffee':'cities/cali'),div('grow','<h2>'+(finished?'Un café à deux':'Se présenter')+'</h2>',small(finished?'3 scènes':waiting()?'Réponse en cours':S.story==='day'?'Dialogue · 2 sur 3':'Dialogue · 1 réplique'),!finished&&S.story==='day'?meter(2,3):'')),
 primary(finished?'sessions':'start',!finished&&(waiting()||S.story==='day')?'Reprendre':'Commencer',finished?'next':'play')),
 stack(title(finished?'Terminé':'Au programme'),block(finished?row('unit','Se présenter','Cali · Rejouer',pic('cities/cali')):row('sessions','Un café à deux','Aujourd’hui · 3 scènes',pic('coffee')))),
 old?shortcuts():block(row('review','À réviser','3 mots · 1 phrase',box('review')),row('hub','Au choix','Verbes, thèmes, jeux…',box('learn','lav'))),
 old?link('sessions','Séances guidées'):''
 ),nav('home',old))
}
function calendar(){
 return page(bar('Mon programme',gear()),content(
 title('Janvier 2027',icon('planNext','right','Semaine suivante')),
 div('days',...['L','M','M','J','V','S','D'].map((d,i)=>stack(small(d),btn('date'+i,(S.nextWeek?11+i:4+i)+'<i></i>','',i===(S.date??2)?'aria-current="date"':'')))),
 flex(meter(S.done?2:1,5),small((S.done?2:1)+' / 5 séances')),
 stack(label('À rattraper'),S.done?note('check','Aucun retard'):block(row('unit','Se présenter','Mardi 5 · Cali',pic('cities/cali')))),
 stack(label('Mercredi 6'),block(row('sessions','Un café à deux','Partager une pause',pic('coffee')))),
 stack(label('À venir'),block(row('ahead','Courir entre amis','Jeudi 7 · Proposer une sortie',pic('run')))),
 link('settings','Modifier mon objectif')
 ),nav('home'))
}
const cities=[['Cartagena','cartagena',55,14],['Medellín','medellin',16,24],['Salento','salento',16,50],['Cali','cali',19,78],['Bogotá','bogota',74,44],['Leticia','leticia',53,86]]
function mapPage(){
 return page(bar('Colombie',search()+gear(),''),content(
 div('mapview','<svg viewBox="0 0 400 426" aria-hidden="true"><path d="M139 73 136 168 136 209 114 236 171 207 267 411" fill="none" stroke="#392039" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 8"/></svg>',...cities.map(([t,k,x,y])=>btn(k==='cali'?'trail':'city.'+k,pic('cities/'+k)+'<b>'+t+'</b>','pin '+(k==='cali'?'active':''),'style="left:'+x+'%;top:'+y+'%"'))),
 block(row('unit','Se présenter','Cali · '+(S.done?'Séance terminée':'À rattraper'),crest('cities/cali','','mini')),row('world','Mes médailles','Voir ma collection',box('medal','gold'))),
 second('trail','Explorer Cali','map')
 ),nav('map'))
}
function walk(){
 const stops=[['Se présenter','cities/cali',36,36,'unit'],['Inviter à courir','run',64,202,'sessions'],['Se retrouver','clock',35,370,'sessions'],['Commander','coffee',60,544,'sessions']]
 return bar('Cali',icon('world','medal','Mes médailles'))+div('trail',
 '<svg class="pathline" viewBox="0 0 400 730" preserveAspectRatio="none" aria-hidden="true"><defs><path id="route" d="M144 70C120 170 288 140 256 236S121 324 140 408 277 496 240 585"/></defs><use href="#route" fill="none" stroke="#fff8e9" stroke-width="22"/><use href="#route" fill="none" stroke="#a05d3c" stroke-width="3" stroke-dasharray="8 7"/></svg>',
 ...stops.map(([t,k,x,y,a],i)=>btn(a,crest(k)+'<b>'+t+'</b>','stop '+(i?'':'active'),'style="left:'+x+'%;top:'+y+'px"')))
}
function sheet(body,behind=walk()){
 return page('<div class="behind" inert>'+behind+'</div>',div('scrim'),div('sheetSpace'),div('sheet',body))
}
function unit(){
 return sheet(div('bar',icon('back','close','Fermer'),crest('cities/cali','','large'),icon('options','settings','Formats de pratique'))+content(
 div('center stack',label('Cali'),'<h1>Se présenter</h1>',small('Dire son nom et son origine')),
 primary('start',S.done?'Rejouer':waiting()||S.story==='day'?'Reprendre':'Commencer','play'),
 tabs(['Bronze','Argent','Or'],S.level||0,'level'),
 block(row('lex','Carnet','Voir les mots du dialogue',box('book')),row('bulk','Mots déjà connus','Sélectionner en groupe',box('mark','gold'))),
 undoButton(),second('options','Choisir un exercice','learn'),
 small('Niveau de pratique · aucune médaille obtenue')
 ),S.origin==='map'?walk():headScene()+content(title('Aujourd’hui'),block(row('unit','Se présenter','Cali',pic('cities/cali')))))
}
function hub(){
 return page(bar('Pratiquer',search()+gear(),''),content(shortcuts(),stack(title('Par compétence'),block(row('lex','Mots et expressions','Reconnaître ou retrouver',box('book')),row('options','Construire une phrase','Avec des blocs ou de mémoire',box('blocks','gold')),row('sessions','Dialogues','Répondre en situation',box('talk','lav')))),stack(title('À revoir'),block(row('review','Mes révisions','3 mots · 1 phrase',box('review')))),link('map','Parcourir les unités')),nav('hub'))
}
const groups=[['run','Courir entre amis','Proposer une sortie','Choisir le parcours','Comparer les résultats'],['coffee','Un café à deux','Trouver une table','Partager une pause','Prévoir la suite'],['tour/flowers','À cœur ouvert','Raconter une nouvelle','Dire ce qui pèse','Demander du soutien']]
function sessions(){return page(bar('Dialogues',search()),content(...groups.map(([a,t,...rows])=>stack(flex(pic(a,44),'<h2>'+t+'</h2>'),block(...rows.map((s,i)=>row('scene.'+s,s,'',div('tag',i+1))))))))}
const words=[['el banco','la banque','Voy al banco a sacar dinero.','Je vais à la banque retirer de l’argent.'],['el banco','le banc pour s’asseoir','Nos sentamos en el banco del parque.','On s’assoit sur le banc du parc.'],['la casa','la maison','Mi casa queda cerca del parque.','Ma maison est près du parc.'],['desayunar','prendre le petit-déjeuner','Voy a desayunar en casa.','Je vais prendre mon petit-déjeuner à la maison.'],['el tinto','le café noir','Un tinto, por favor.','Un café noir, s’il vous plaît.'],['la ciudad','la ville','Me encanta esta ciudad.','J’adore cette ville.'],['el barrio','le quartier','Vivo en este barrio.','J’habite dans ce quartier.']]
const unitIds=[7,8,9,5]
words.push(['llamarse','s’appeler','Me llamo Ana.','Je m’appelle Ana.'],['ser','être','Soy de Cali.','Je viens de Cali.'],['de','de','Es de Bogotá.','Elle vient de Bogotá.'])
const field=(id,val,ph)=>'<input id="'+id+'" aria-label="'+ph+'" placeholder="'+ph+'" value="'+safe(val)+'" autocomplete="off">'
const searchField=()=>div('entry',ico('search'),field('query',S.query,'Mot, thème ou verbe'),icon('filter','filter','Filtres',''))
function matches(){
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
 let q=norm(S.query)
 let pool=words.map((w,i)=>i)
 if(S.tab===1)pool=pool.filter(i=>[2,3,4].includes(i)||S.marks.includes(i))
 if(S.tab===2)pool=pool.filter(i=>S.star?.includes(i))
 if(S.knownOnly)pool=pool.filter(i=>S.marks.includes(i))
 if(S.carnet)pool=pool.filter(i=>unitIds.includes(i))
 const rank=i=>!q?0:norm(words[i][0]).replace(/^(el|la) /,'')===q?0:norm(words[i][0]).includes(q)?1:2
 return pool.filter(i=>norm(words[i].join(' ')).includes(q)).sort((a,b)=>rank(a)-rank(b))
}
const wordRow=i=>row('word.'+i,es(words[i][0]),words[i][1],'',S.marks.includes(i)?tag('Déclaré connu'):i===2?tag('Vu'):ico('right'))
function results(){
 const m=matches()
 return (m.length?stack(label(m.length+' sens'),block(...m.slice(0,S.more?m.length:7).map(wordRow)),m.length>7&&!S.more?link('more','Voir la suite'):''):stack(pic('writing',90),title('Aucun mot trouvé'),link('clear','Effacer les filtres'),second('edit','Ajouter un mot','plus')))+(S.newword?note('save',safe(S.newword)+' · brouillon local'):'')
}
const undoButton=()=>S.undo?second('undo','Annuler la modification','undo'):''
function library(){
 return page(bar('Lexique',icon('edit','plus','Ajouter un mot')+gear(),''),
 content(S.carnet?link('allUnits','Se présenter · Voir toutes les unités'):'',searchField(),tabs(['Tous','Mes mots','Favoris'],S.tab,'tab'),
 S.filter?flex(pill('known','Déclarés connus',S.knownOnly),link('clear','Effacer')):'',
 div('title',link('bulk',ico('mark')+'Mots déjà connus'),link('review','Réviser '+ico('right'))),
 undoButton(),'<div id="results" class="stack">'+results()+'</div>'),nav('lex'))
}
const noSound=()=>!window.speechSynthesis||!speechSynthesis.getVoices().some(v=>v.lang.startsWith('es')&&v.localService)
const aids=()=>div('tools',icon('sound','sound','Écouter la phrase',''),icon('translate','translate','Traduction','',attrs(S.tr)),icon('hide',S.hide?'hide':'eye',S.hide?'Afficher le texte':'Masquer le texte','',attrs(S.hide)))
function speech(t,fr){
 return div('bubble',S.hide?small('Écoute seule'):'<h2 lang="es">'+t+'</h2>',aids(),S.tr&&!S.hide?'<p class="translation">'+fr+'</p>':'',S.audioMsg?small(S.audioMsg):'')
}
function wordPage(){
 const [name,fr,ex,trad]=words[S.word]
 const on=S.star?.includes(S.word)
 return page(bar('Fiche de mot',icon('star','star',on?'Retirer des favoris':'Ajouter aux favoris',on?'round gold':'round',attrs(on))),content(
 stack(label(S.word<2?'Nom masculin · sens '+(S.word+1)+' sur 2':'Lexique'),'<h1 lang="es">'+name+'</h1>',div('cue',fr)),
 speech(ex,trad),note('book',S.marks.includes(S.word)?'Déclaré connu · '+['rappel dans 3 jours','rappel dans 30 jours','sans rappel'][S.delays?.['marks'+S.word]||0]:'Aucun rappel autonome confirmé.'),
 block(row('bulk','Mots déjà connus','Modifier en groupe',box('mark','gold')),row('edit','Note personnelle','',box('edit'))),
 S.word<2?link('word.'+(1-S.word),'Autre sens · '+words[1-S.word][1]):'',S.undo?second('undo','Annuler la modification','undo'):''),foot(primary('review','Réviser','review')))
}
const isUnit=()=>S.scope==='unit'
const pool=()=>words
const bulkIds=()=>isUnit()?unitIds:S.list||matches()
const badge=n=>n+' '+(n===1?'sens sélectionné':'sens sélectionnés')
function bulk(){
 const ids=bulkIds()
 return page(bar('Mots déjà connus',icon('help','help','Aide')),
 content(S.intro?label('Mon départ · 3 sur 3'):'',label(isUnit()?'Se présenter · Cali':'Lexique · sélection filtrée'),title(badge(S.choices.length),link('all',ids.length&&ids.every(i=>S.choices.includes(i))?'Aucun':'Tout')),
 block(...ids.map(i=>row('pick.'+i,es(pool()[i][0]),pool()[i][1]+(S.marks.includes(i)?' · déclaré connu':''),'',S.choices.includes(i)?div('checked',ico('check')):div('check'),'role="checkbox" aria-checked="'+S.choices.includes(i)+'"'))),
 small('Une déclaration règle les rappels. Elle ne donne pas de médaille.')),
 foot(primary('confirm','Vérifier la sélection','next',S.choices.length?'':'disabled'),link(S.before?'skip':'back',S.before?'Passer pour cette fois':'Annuler')))
}
function confirmation(){
 return sheet(content(title('Modifier les rappels',icon('back','close','Fermer')),label(badge(S.choices.length)),
 block(...S.choices.map(i=>row('back',es(pool()[i][0]),pool()[i][1],'',ico('edit')))),
 ...['Assez bien · 3 jours','Maîtrisé selon moi · 30 jours','Sans rappel','Retirer la déclaration'].map((t,i)=>pill('delay'+i,t,i===(S.delay||0))),
 small('Tes résultats aux exercices restent intacts.'),primary('commit','Appliquer','check'),link('back','Modifier la sélection')),bar('Mots déjà connus')+content(block(...bulkIds().map(i=>row('back',es(pool()[i][0]),pool()[i][1])))))
}
const modes=()=>div('modes',...['edit','blocks','model'].map((k,i)=>icon('mode'+i,k,['De mémoire','Blocs','Modèle'][i],'',attrs(S.mode===i))))
const promptEs='¡Hola! ¿Cómo te llamas? ¿De dónde eres?'
const promptFr='Salut ! Tu t’appelles comment ? Tu viens d’où ?'
const model='Me llamo Ana y soy de Cali.'
function exercise(bad=false){
 const reveal=S.mode===2
 const bars=div('scene',div('bar',back(),div('cap','Se présenter'),icon('tools','settings','Outils de séance')))
 const input=div('entry',field('draft',S.draft,'Ta réponse en espagnol'),icon('voice','mic','Dicter en espagnol'))
 const blocks=stack(div('card',es(S.draft||'…')),div('flex wrap',...['Cali','Me llamo','y soy de','Ana'].map((w,i)=>btn('token.'+i,es(w),'key')),icon('erase','undo','Effacer le dernier bloc')))
 return '<main tabindex="-1" class="exercise">'+bars+content(
 div('cityline',pic('cities/cali'),label('Cali'),div('grow'),steps(S.story==='route'?1:3,S.story==='route'?1:3)),
 speech(promptEs,promptFr),
 stack(div('flex split',label('À toi'),icon('hint','hint','Indice','green',attrs(S.hint))),
 div('cue','Je m’appelle Ana et je viens de Cali.'),
 S.hint?note('hint','Pour dire d’où tu viens, utilise '+es('soy de')+'.','gold'):'',
 bad?stack(div('card rose stack',label('À revoir'),'<del lang="es">'+safe(S.draft)+'</del>','<h2 lang="es">'+model+'</h2>',small('Précise la ville demandée, Cali. Pour relier les deux idées, utilise « y ».'))):
 reveal?div('card gold stack',label('Modèle'),'<h2 lang="es">'+model+'</h2>',link('mode0','Essayer de mémoire')):
 S.mode===1?blocks:input,
 bad?'':div('flex split',modes(),S.assisted?tag('Avec aide'):''),undoButton()
 ))+foot(bad?primary('retry','Réessayer','review'):primary(reveal?'mode0':'verify',reveal?'Essayer':'Vérifier','check',!reveal&&!S.draft.trim()?'disabled':''))+'</main>'
}
function complete(){
 return page(headScene(),content(
 div('center stack',label('Cali · Se présenter'),'<h1>Bien joué !</h1>',pic('tour/maracas',104,'celebrate'),div('cue',es(S.draft||model))),
 block(row('unit','Dialogue','Réponse acceptée',box('check'),tag(S.assisted?'Avec aide':'Sans aide')),row('review','À revoir','Dire son origine',box('review'))),
 stack(label('Prochaine séance'),row('sessions','Un café à deux','Partager une pause',pic('coffee')))),foot(primary('plan','Voir mon programme','calendar'),link('home','Retour à l’accueil')))
}
function edit(){
 return page(bar('Ma fiche'),content(label('Lexique · fiche personnelle'),
 ...['Espagnol','Français','Note'].map((t,i)=>'<label>'+t+'<input class="field" id="edit'+i+'" value="'+safe(S['edit'+i]??(S.editing&&i<2?words[S.word][i]:['el parche','le groupe d’amis','Usage colombien'][i]))+'"></label>'),
 note('book','Une fiche personnelle garde son propre sens.','mint')),foot(primary('save','Enregistrer','check'),link('back','Annuler')))
}
function settings(){
 return page(bar('Réglages'),content(
 stack(label('Pratique'),block(row('plan','Programme','5 séances par semaine',box('calendar')),row('bulk','Mots déjà connus','Sélection en groupe',box('mark','gold')),row('options','Exercices et rappels','',box('learn','lav')))),
 stack(label('Son et affichage'),block(toggle('soundAuto','Lecture automatique',S.sound),toggle('slow','Réduire les animations',S.slow),toggle('dark','Mode sombre',dark))),
 stack(label('Sur cet appareil'),block(row('offline','Hors connexion','Cours disponible',box('offline')),row('sync','Compte et sauvegarde','Copie locale',box('save','gold')),row('welcome','Découvrir Ruleta','',box('help','lav')))),small('Ruleta · démo sans compte')))
}
const entryForm=()=>page(headScene(),content(label('Mon départ · 1 sur 3'),'<h1>Où en es-tu ?</h1>',stack(...['Je débute','J’ai des bases','Je me débrouille'].map((t,i)=>row('skill'+i,t,['Je connais quelques mots.','Je peux me présenter.','Je peux changer un rendez-vous.'][i],pic(['coffee','writing','clock'][i]),S.skill===i?ico('check'):div('check'),'aria-pressed="'+(S.skill===i)+'"'))),link('first','Essayer au café')),foot(primary('onboard','Continuer','next'),link('home','Plus tard')))
const options=()=>sheet(content(title('Mon exercice',icon('back','close','Fermer')),small('Se présenter · Cali'),block(...['Reconnaître','De mémoire','Construire une phrase','Dialoguer'].map((t,i)=>row('choose'+i,t,['Choisir une réponse','Retrouver un mot','Assembler des blocs','Répondre en situation'][i],box(['check','edit','blocks','talk'][i]),S.kind===i?ico('check'):ico('right')))),primary('start','Commencer','play')))
function renderDemo(k){
 switch(k){
 case 'old':return today(true)
 case 'home':return today()
 case 'plan':return calendar()
 case 'map':return mapPage()
 case 'trail':return page(walk(),nav('map'))
 case 'unit':return unit()
 case 'hub':return hub()
 case 'sessions':return sessions()
 case 'lex':return library()
 case 'word':return wordPage()
 case 'edit':return edit()
 case 'bulk':return bulk()
 case 'confirm':return confirmation()
 case 'goal':return page(bar('Mon départ'),content(label('Étape 2 sur 3'),'<h1>Ton rythme ?</h1>',...['2 séances par semaine','3 séances par semaine','5 séances par semaine'].map((t,i)=>row('pace'+i,t,'',box('calendar'),(S.pace??1)===i?ico('check'):div('check'),attrs((S.pace??1)===i))),note('calendar','Tu peux modifier ce rythme à tout moment.')),foot(primary('depart','Continuer','next'),link('home','Plus tard')))
 case 'welcome':return entryForm()
 case 'exercise':return exercise()
 case 'wrong':return exercise(true)
 case 'finish':return complete()
 case 'settings':return settings()
 case 'options':return options()
 case 'ahead':return sheet(content(title('Séance de jeudi',icon('back','close','Fermer')),flex(pic('run',68),stack(label('Courir entre amis'),'<h2>Proposer une sortie</h2>')),note('calendar','La séance comptera pour jeudi, même si tu la fais aujourd’hui.'),primary('sessions','Pratiquer en avance','play'),link('back','Plus tard')),calendar())
 case 'voice':return sheet(content(title('Dicter ma réponse',icon('back','close','Fermer')),note('mic','Ton navigateur peut transmettre ta voix à un service de transcription.','gold'),small('Dans cette démo, aucun enregistrement. Tu peux toujours écrire.'),primary('back','Revenir au clavier','edit')),exercise())
 case 'first':return page(headScene(),content(label('Essai libre · Cali'),'<h1>Un café en espagnol ?</h1>',pic('coffee',108),speech('¿Qué te preparo?','Qu’est-ce que je te prépare ?'),div('cue','Commande un café.'),btn('win',es('Un café, por favor.'),'plain'),btn('bill',es('La cuenta, por favor.'),'plain'),S.bill?note('hint','La cuenta, c’est l’addition. Essaie encore.','gold'):''),foot(link('welcome','Choisir mon niveau')))
 case 'review':return page(bar('À réviser',gear()),content(label('Aujourd’hui'),div('hero',title('3 mots à retrouver'),small('Les rappels du jour'),primary('lex','Voir les mots','book')),stack(title('À corriger'),block(row('unit','Dire son origine','Se présenter · Cali',pic('cities/cali')),row('rule','Poser une question','Qué, cuál ou quién',pic('questions')))),stack(title('Mes listes'),block(row('lex','Mots difficiles','',box('flag')),row('favs','Favoris','',box('star','gold'))))),nav('hub'))
 case 'search':return page(bar('Rechercher'),content(searchField(),flex(pill('clear','Partout',true),pill('lex','Lexique',false)),stack(label('Accès directs'),block(row('unit','Se présenter','Unité · Cali',pic('cities/cali')),row('verbs','Présent','Conjugaison',pic('verbs')),row('rule','Qué, cuál ou quién','Règle',pic('questions')))), '<div id="results">'+results()+'</div>'))
 case 'verbs':return page(bar('Verbes',gear()),content(div('hero',flex(pic('verbs',60),stack(label('Verbe choisi'),'<h2 lang="es">merendar</h2>',small('prendre un goûter'))),primary('game','Pratiquer au présent','play')),stack(title('Temps'),div('flex wrap',...['Présent','Passé terminé','Futur proche','Imparfait'].map((t,i)=>pill('tense'+i,t,i===(S.tense||0))))),stack(title('Autres entraînements'),block(row('game','Séries de conjugaison','24 séries',box('review')),row('lex','Sens des verbes','',box('book','lav')),row('rule','Tableaux et règles','',box('model','gold'))))),nav('hub'))
 case 'rule':return page(bar('Grammaire',search()),content(flex(pic('questions',64),label('Poser une question')),'<h1>Qué, cuál ou quién ?</h1>',speech('¿Cuál es tu número?','Quel est ton numéro ?'),stack(title('Pour choisir'),block(row('rule',es('Qué'),'Une définition · ¿Qué es esto?','',''),row('rule',es('Cuál'),'Identifier · ¿Cuál prefieres?','',''),row('rule',es('Quién'),'Une personne · ¿Quién llama?','',''))),note('hint','En Colombie, tu entendras aussi « ¿Cuál bus…? »','gold')),foot(primary('challenge','Essayer','play')))
 case 'game':return page(bar('Roulette',gear()),content(flex(pic('speed',54),div('grow',steps(1,5))),div('hero center',label('Présent'),'<h1 lang="es">merendar</h1>',small('prendre un goûter'),div('card gold cue',es('Yo …'))),div('cue','Je prends un goûter.'),div('entry',field('gameDraft',S.gameDraft,'Forme conjuguée'),icon('gameHint','hint','Indice','green')),S.gameHint?note('hint','La voyelle change · e → ie','gold'):'',S.gameResult?note('check',S.gameResult):''),foot(primary('score','Vérifier','check'),link('verbs','Choisir un verbe')))
 case 'world':return page(bar('Mes décors',icon('map','map','Carte')),content(div('poster',pic('cocora',300),'<h2>Valle de Cocora</h2>'),flex(meter(2,5),small('2 / 5 tampons')),stack(title('Mes souvenirs'),block(row('map','Mes médailles','Voir le parcours',box('medal','gold')),row('world','Cartes postales','2 escales',pic('tour/flowers')),row('world','La chiva','Mon garage',pic('cities/bus'))))),foot(second('home','Retour au village','home')))
 case 'sync':return page(bar('Sauvegarde'),content(stack(label('Sur cet appareil'),title('Copie locale'),note('check','Dernière sauvegarde à 14 h 05.'),block(row('demo','Exporter une copie','Fichier',box('save')),row('demo','Copier','Presse-papiers',box('book')),row('error','Importer','Vérifier avant de remplacer',box('review','gold')))),stack(label('Compte en ligne'),title('Changer d’appareil'),small('Choisis la copie à garder avant de synchroniser.'),second('demo','Connexion avec Google'))))
 case 'error':return sheet(content(title('Deux copies différentes',icon('back','close','Fermer')),note('flag','Une autre fenêtre a enregistré des progrès. Les deux copies restent séparées.','rose'),block(row('demo','Cet appareil','14 h 05 · 2 séances',box('save')),row('demo','Autre fenêtre','14 h 08 · 1 séance',box('review'))),primary('demo','Exporter ma copie','save'),link('back','Décider plus tard')),bar('Sauvegarde')+content(title('Copie locale')))
 case 'offline':return page(bar('Hors connexion'),content(stack(pic('landscape',120),title('Prêt hors ligne'),note('check','Leçons, lexique et carte disponibles.'),note('offline','Aucune voix espagnole installée. Tu peux écrire.','gold')),block(row('demo','Tester l’écoute','',box('sound')),row('demo','Tester le micro','',box('mic')),row('demo','Vérifier le téléchargement','Au retour du réseau',box('review')))),foot(primary('start','Pratiquer au clavier','edit')))
 case 'empty':return page(bar('Favoris'),content(stack(div('center',pic('writing',128)),title('Aucun favori'),small('Touche l’étoile sur une fiche pour la retrouver ici.'),second('lex','Parcourir les mots','book'))),nav('lex'))
 case 'help':return sheet(content(title('Aide',icon('back','close','Fermer')),block(...[['sound','Écouter'],['translate','Déplier la traduction'],['eye','Masquer le texte'],['hint','Obtenir un indice'],['edit','De mémoire'],['blocks','Assembler des blocs'],['model','Voir le modèle'],['mark','Déclarer des mots connus']].map(([k,t])=>flex(box(k),t))),link('back','Fermer')))
 case 'tools':return sheet(content(title('Pendant la séance',icon('back','close','Fermer')),block(row('help','Aide sur les icônes','',box('help')),row('lex','Dictionnaire','',box('book')),row('settings','Réglages','',box('settings'))),primary('back','Reprendre')),exercise())
 case 'challenge':return page(bar('Poser une question'),content(steps(1,5),speech('¿___ llama?','Qui appelle ?'),...['Qué','Quién','Cuál'].map((v,i)=>btn('ask'+i,v,'plain')),S.tell?note('hint',S.tell):''),foot(link('back','Revoir la règle')))
 default:return today()
 }
}
const fromHash=()=>decodeURIComponent(location.hash.slice(1))
function paint(focus=false){
 document.documentElement.classList.toggle('dark',dark)
 document.body.classList.toggle('reviewSite',!raw)
 document.body.classList.toggle('slow',!!S.slow||raw)
 const gallery=screen==='gallery'
 if(!raw)$('#panel').innerHTML=div('topline',icon('index','home','Sommaire',''),
 '<select id="jump" aria-label="Choisir un écran">'+Object.entries({index:'Parcours à essayer',gallery:'Galerie des pièces',...states,help:'Aide',tools:'Outils',challenge:'Défi'}).map(([k,v])=>'<option value="'+k+'" '+(k===screen?'selected':'')+'>'+v+'</option>').join('')+'</select>',icon('dark','sun','Changer le thème',''),icon('reset','review','Recommencer',''))
 if(screen==='index'){
 root.innerHTML='<div class="lab">'+label('Ruleta · 04 / Le village')+'<h1>Trois parcours à essayer</h1><p>Les données sont fictives. Tes essais restent dans cet onglet. La maison en haut à gauche du bandeau ramène ici. La flèche ronde relance le parcours.</p><div class="gallery">'+Object.entries(flows).map(([k,[name,tip]],i)=>div('spec',pic(['cities/cali','writing','cities/cartagena'][i],84),'<h2>'+name+'</h2><p>'+tip+'</p>',primary('flow.'+k,'Essayer','play'))).join('')+'</div><h1>Explorer le système</h1><p>Changer de modèle ou de parcours réinitialise les données de cet exemple. Les parcours ci-dessus sont interactifs. Les autres écrans illustrent un état et certaines actions sont simulées.</p>'+stack(second('gallery','Galerie des pièces','learn'),second('old','Comparer avec le changement minimal','home'))+'</div>'
 }else if(gallery)root.innerHTML=showGallery()
 else root.innerHTML=renderDemo(screen)
 if(focus){window.scrollTo(0,0);$('main')?.focus({preventScroll:true})}
 write()
}
function navTo(k,replace=false){
 if(screen!==k){
 const next={prev:replace?history.state?.prev:screen}
 history[replace?'replaceState':'pushState'](next,'','#'+k)
 screen=k
 }
 paint(true)
}
function launch(k){
 clearTimeout(toastTimer);$('#annonce').textContent=''
 S={...initial(),story:k,origin:k==='route'?'map':k==='library'?'lex':'home'}
 navTo(flows[k][2])
}
function fresh(k){
 clearTimeout(toastTimer);$('#annonce').textContent=''
 S=initial()
 if(['exercise','finish','wrong','tools','voice'].includes(k)){S.draft=k==='wrong'?'Soy Ana de Lima':k==='finish'?model:'Me llamo Ana';S.assisted=k==='finish'||k==='wrong'||k==='exercise'}
 if(k==='confirm'||k==='bulk'){S.choices=[1,4];S.list=[0,1,2,3,4]}
 if(k==='unit'){S.origin='map';S.story='route'}
 if(k==='word')S.word=1
 if(k==='welcome')S.skill=1
 if(k==='exercise')S.tr=true
 if(k==='finish')S.done=true
 if(k==='search')S.query='banco'
 navTo(k)
}
function doAction(a){
 let [op,val]=a.split('.')
 if(a==='index'){clearTimeout(toastTimer);$('#annonce').textContent='';return navTo('index')}
 if(a==='reset')return launch(S.story)
 if(a==='dark'){dark=!dark;paint();$('#panel [data-act=dark]')?.focus({preventScroll:true});return}
 if(op==='jump'){document.getElementById(val)?.scrollIntoView();return}
 if(screen==='gallery'&&a!=='back')return say('Spécimen · essaie les parcours depuis le sommaire.')
 if(op==='flow')return launch(val)
 if(a==='back'){
  if(history.state?.prev)return history.back()
  return navTo('index',true)
 }
 if(a==='onboard')return navTo('goal')
 if(a==='start'||a==='depart'){
  if(S.done){S.done=false;S.draft='';S.assisted=false;S.mode=0;S.tr=false;S.hint=false;S.hide=false;S.started=true}
  if((!S.started&&!S.draft&&S.story!=='day')||a==='depart'){
   S.before=true;S.intro=a==='depart';S.scope='unit';S.choices=[];S.delay=0
   return navTo('bulk')
  }
  S.started=true;return navTo('exercise')
 }
 if(a==='skip'){S.before=false;if(S.intro){S.intro=false;S.started=true;S.story='route';return navTo('home',true)}S.started=true;return navTo('exercise',true)}
 if(a==='sound'){
  if(noSound()){S.audioMsg='Voix espagnole indisponible. Le texte reste accessible.';S.hide=false}
  else{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(screen==='word'?words[S.word][2]:screen==='rule'?'¿Cuál es tu número?':screen==='first'?'¿Qué te preparo?':promptEs);u.voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('es')&&v.localService);u.lang=u.voice.lang;speechSynthesis.speak(u);S.audioMsg=''}
 }else if(a==='hide'){if(noSound()&&!S.hide){S.audioMsg='Écoute seule indisponible sur cet appareil.'}else{S.hide=!S.hide;S.tr=false}}
 else if(a==='translate'){S.tr=!S.tr;S.hide=false;if(screen==='exercise'&&S.tr)S.assisted=true}
 else if(a==='hint'){S.hint=!S.hint;S.assisted=true}
 else if(/^mode/.test(a)){if(S.mode===+a.at(-1))return;S.mode=+a.at(-1);if(S.mode)S.assisted=true;if(S.mode===1){S.manual=S.draft;S.draft=''}else if(S.mode===0&&S.manual!==undefined){S.draft=S.manual;delete S.manual}}
 else if(op==='token')S.draft=(S.draft+' '+['Cali','Me llamo','y soy de','Ana'][val]).trim()
 else if(a==='erase')S.draft=S.draft.replace(/(y soy de|Me llamo|Cali|Ana)$/,'').trim()
 else if(a==='verify'){
 const correct=/^(yo )?me llamo ana y (soy|vengo) de cali[.!]?$/i.test(S.draft.trim())
 if(!correct){S.assisted=true;return navTo('wrong')}
 S.done=true;return navTo('finish',true)
 }
 else if(a==='retry'){S.mode=0;S.draft='';S.assisted=true;S.hint=false;write();if(history.state?.prev==='exercise')return history.back();return navTo('exercise',true)}
 else if(op==='word'){S.word=+val;S.tr=false;S.hide=false;return navTo('word')}
 else if(a==='star'){S.star=S.star||[];S.star=S.star.includes(S.word)?S.star.filter(i=>i!==S.word):S.star.concat(S.word)}
 else if(a==='bulk'){
  S.before=false;S.intro=false;S.delay=0;S.scope=screen==='unit'?'unit':'library';S.list=screen==='settings'?words.map((_,i)=>i):matches()
  S.choices=screen==='word'?[S.word]:[]
  if(screen==='word'&&!S.list.includes(S.word))S.list.unshift(S.word)
  S.from=screen
  return navTo('bulk')
 }
 else if(a==='all')S.choices=bulkIds().every(i=>S.choices.includes(i))?[]:bulkIds()
 else if(op==='pick'){const i=+val;S.choices=S.choices.includes(i)?S.choices.filter(j=>j!==i):[...S.choices,i]}
 else if(/^delay/.test(a))S.delay=+a.at(-1)
 else if(a==='commit'){
  let key='marks'
  S.undo={key,before:S[key]||[],delays:S.delays||{}}
  S[key]=[...new Set([...(S[key]||[]).filter(i=>!S.choices.includes(i)),...(S.delay===3?[]:S.choices)])]
  S.delays={...S.delays};S.choices.forEach(i=>S.delays[key+i]=S.delay)
  if(S.before){
   const destination=S.intro?'home':'exercise'
   if(S.intro){S.story='route';S.intro=false}
   S.started=true;S.before=false
   if(history.state?.prev==='bulk'){S.openAfter=destination;write();return history.back()}
   return navTo(destination,true)
  }
  write();say('Rappels modifiés · '+badge(S.choices.length))
  if(history.state?.prev==='bulk'&&S.from)return history.go(-2)
  return navTo('lex',true)
 }
 else if(a==='undo'&&S.undo){S[S.undo.key]=S.undo.before;S.delays=S.undo.delays;S.undo=null;say('Modification annulée')}
 else if(/^tab/.test(a)){S.tab=+a.at(-1);S.query=''}
 else if(a==='more')S.more=true
 else if(a==='allUnits')S.carnet=false
 else if(a==='filter')S.filter=!S.filter
 else if(a==='known')S.knownOnly=!S.knownOnly
 else if(a==='clear'){S.query='';S.filter=false;S.knownOnly=false;S.tab=0}
 else if(a==='edit'){S.editing=screen==='word';return navTo(a)}
 else if(a==='save'){S.newword=$('#edit0').value;return navTo('lex',true)}
 else if(a==='favs'){S.tab=2;S.query='';return navTo('lex')}
 else if(a==='soundAuto')S.sound=!S.sound
 else if(a==='slow'){S.slow=!S.slow;document.body.classList.toggle('slow',S.slow)}
 else if(/^pace/.test(a))S.pace=+a.at(-1)
 else if(/^skill/.test(a))S.skill=+a.at(-1)
 else if(/^level/.test(a))S.level=+a.at(-1)
 else if(/^choose/.test(a))S.kind=+a.at(-1)
 else if(/^date/.test(a)){S.date=+a.at(-1);if(S.date===3)return navTo('ahead')}
 else if(a==='planNext')S.nextWeek=!S.nextWeek
 else if(a==='win'){say('¡Bien! · Sans score');return navTo('welcome')}
 else if(a==='bill')S.bill=true
 else if(a==='gameHint')S.gameHint=true
 else if(a==='score')S.gameResult=(S.gameDraft||'').trim().toLowerCase()==='meriendo'?'¡Bien! Yo meriendo.':'Yo meriendo. Essaie encore.'
 else if(/^ask/.test(a))S.tell=a==='ask1'?'¡Bien! ¿Quién llama?':'On cherche une personne. Réessaie.'
 else if(a==='demo'||op==='scene'||op==='city'||/^tense/.test(a))return say('Aperçu · exemple hors des trois parcours.')
 else{
 if(a==='map'||a==='home')S.origin=a
 if(a==='lex'&&screen!=='word'){S.carnet=screen==='unit';S.more=false;S.tab=0;S.query='';S.knownOnly=false}
 if(a==='unit'&&screen==='trail')S.origin='map'
 if(a==='unit'&&screen==='plan')S.origin='plan'
 return navTo(a)
 }
 const y=scrollY
 paint()
 const target=[...root.querySelectorAll('[data-act]')].find(el=>el.dataset.act===a)
 target?.focus({preventScroll:true});scrollTo(0,y)
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)doAction(b.dataset.act)})
document.addEventListener('input',e=>{
 const k=e.target.id
 if(!['query','draft','edit0','edit1','edit2','gameDraft'].includes(k))return
 S[k]=e.target.value;write()
 if(k==='query'&&$('#results'))$('#results').innerHTML=results()
 if(k==='draft'&&$('[data-act="verify"]'))$('[data-act="verify"]').disabled=!S.draft.trim()
})
document.addEventListener('change',e=>{if(e.target.id==='jump')fresh(e.target.value)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&screen!=='index')doAction('back')
 if(e.key==='Enter'&&!e.isComposing&&e.target.id==='draft'&&S.draft.trim())doAction('verify')
})
window.addEventListener('popstate',()=>{screen=fromHash()||'index';if(S.openAfter){const k=S.openAfter;delete S.openAfter;return navTo(k,true)}paint(true)})
if(!raw)try{const saved=JSON.parse(sessionStorage.getItem(storeKey));if(saved){S=saved;dark=S.dark}}catch{}
screen=fromHash()||'index'
if(raw)fresh(screen)
else paint()
