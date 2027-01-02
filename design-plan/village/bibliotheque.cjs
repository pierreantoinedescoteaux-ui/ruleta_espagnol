// Bibliothèque de maquettes statiques. Aucune liaison aux données de l’application.
const paths = require('./symboles.json')
const d=(c,...x)=>'<div class="'+c+'">'+x.join('')+'</div>'
const flex=(...x)=>d('flex',...x), spread=(...x)=>d('flex split',...x), stack=(...x)=>d('stack',...x)
const card=(...x)=>d('card stack',...x), group=(...x)=>d('block',...x), grow=(...x)=>d('grow',...x)
const h=x=>'<h2>'+x+'</h2>', title=x=>'<h1>'+x+'</h1>', p=x=>'<p>'+x+'</p>', b=x=>'<b>'+x+'</b>'
const small=x=>'<small>'+x+'</small>', label=x=>d('eyebrow',x), tag=x=>'<span class="tag">'+x+'</span>'
const es=x=>'<span lang="es">'+x+'</span>', icon=k=>{
 if (!paths[k]) throw Error('Symbole inconnu '+k)
 return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
}
const button=(c,t,a='')=>'<button type="button" class="'+c+'" '+a+'>'+t+'</button>'
const tool=(i,t,c='round')=>button(c,icon(i),'aria-label="'+t+'" title="'+t+'"')
const close=tool('close','Fermer'), back=tool('back','Retour'), mute=tool('muted4','Couper le micro partout','round silence4')
const link=(t,k)=>button('link',(k?icon(k):'')+t)
const cta=(t,k='play')=>button('primary',t+(k?icon(k):''))
const img=(k,n=44)=>'<img src="../../assets/'+(k.includes('/')?k:'topics/'+k)+'.webp" alt="" width="'+n+'" height="'+n+'">'
const line=(t,s='',i='',end=icon('right'))=>button('row',(i?d('iconbox',icon(i)):'')+'<span>'+t+(s?small(s):'')+'</span>'+end)
const head=(t,right='',left=back)=>d('bar',left,title(t),right)
const body=(...x)=>d('content',...x), foot=(...x)=>d('actions',...x)
const page=(...x)=>'<main tabindex="-1">'+x.join('')+'</main>'
const bare=x=>x.replace(/^<main[^>]*>/,'').replace(/<\/main>$/,'')
const layer=(base,inside,kind='sheet')=>page(d('behind',bare(base)),d('scrim'),kind==='sheet'?d('sheetSpace')+d('sheet',body(inside)):d('centered',d('raised',inside)))
const meter=(n,total)=>d('meter','<i style="width:'+Math.min(100,n*100/total)+'%"></i>')
const chips=(xs,active=0)=>d('vRail',...xs.map((x,i)=>button('chip',x,'aria-pressed="'+(i===active)+'"')))
const rowTitle=(k,t,s)=>flex(img(k,55),grow(label(s),h(t)))
const config=(active=false)=>tool('gear',active?'Replier les options':'Options du format','uGear'+(active?' open':''))
const browse=t=>tool('browse','Voir '+t,'uIcon')
const defaultAction=(format,action='Pratiquer')=>d('uStart',cta(action+(format?' · '+format:'')),tool('formats','Autres formats','uIcon'))
const options={
 guide:['learn','Parcours guidé'], quiz:['list','Choix multiple'], blocks:['blocks','Blocs'], recall:['memory4','De mémoire'],
 chat:['talk','Dialogue'], spin:['draw4','Roulette'], sprint:['bolt','Sprint']
}
const sprintOptions=(timed=true)=>stack(label('Taille du lot'),chips(['10','20','30','Autre'],2),spread(b('Chrono du lot'),chips(['Sans','Avec'],timed?1:0)),timed?spread(tool('minus','Réduire'),h('3 min'),tool('plus','Allonger')):'')
const spinOptions=(adaptive=true)=>stack(label('Niveau'),chips(['Progressif','Fixe'],adaptive?0:1),adaptive?small('1 → 2 → 3 selon tes réponses'):chips(['1 · Verbe','2 · Du français','3 · Phrase'],1),spread(b('Tirages'),link('12','edit')))
function picker({scope,formats,selected,open='',mix=false,settings='',browseName='',locked=false}){
 const chosen=Array.isArray(selected)?selected:[selected]
 const guided=chosen.includes("guide")
 const items=formats.map(key=>{
  const [i,t]=options[key],on=guided||chosen.includes(key),auto=guided&&key!=="guide"
  const gear=['spin','sprint'].includes(key)&&!locked&&!auto
  const row=flex(icon(i),grow(b(t)),key==='guide'?info('Comprendre le parcours guidé'):'',gear?config(key===open):'',d('uMark'+(on?' chosen':''),on?icon('check'):''))
  return d('uOption'+(auto?' auto6':'')+(on?' selected5':''),row,guided&&!auto?d('guided6',small('Les activités et leur difficulté s’adaptent à tes réponses.')):'',!auto&&open===key?d('uConfig',settings|| (key==='spin'?spinOptions():sprintOptions()),button('save6',icon('check')+'Enregistrer par défaut')):'')
 })
 return d('uPicker',spread(h('Formats'),close),spread(label(scope),browseName?browse(browseName):''),d('uPickList',...items),
 mix?spread(flex(icon('shuffle'),b('Mélanger')),d('uToggle on')):'',cta('Commencer'))
}
function progress(index,total,rate=''){
 return d('uProgress',meter(index,total),b(index+' / '+total),rate?d('uPace',icon('pace'),rate):'')
}
const practiceHead=t=>head(t,mute+tool('search','Dictionnaire')+tool('pause','Pause'))
const clause=(text,verb=false,hint=true)=>d('uPromptBar',label(text),verb?tool('table','Conjugaison','green'):'',hint?tool('hint','Indice','green'):d('uReserved'))
const speaker=()=>tool('sound','Écouter','green')
const tools=(verb=false)=>d('uTools',speaker(),tool('translate','Traduire','green'),tool('eye','Masquer le texte','green'),verb?tool('table','Conjugaison','green'):'')
const sample=(text,fr='',verb=true)=>d('bubble uExample',h(es(text)),tools(verb),fr?d('translation',fr):'')
const inline=(before,answer,after,showTools=false)=>d('uSentence',es(before+' <span class="uBlank">'+(answer||'&nbsp;')+'</span> '+after),showTools?tools():'')
const input=(text='',live=false)=>d('uInput'+(text?'':' empty'),text||'Ta réponse en espagnol',live?'<i></i>':'')
const nextButton=(text='Continuer',auto=false)=>auto?d('uAdvance',cta(text,'next'),'<svg aria-hidden="true" width="100%" height="100%"><rect x="2" y="2" width="99%" height="93%" rx="18" pathLength="100" /></svg>'):cta(text,'next')
function dock({live=false,mode='mic',blocks=true,muted=false,answer='',ready=true,buttonText='Vérifier',field=false,choices=[]}={}){
 const option=(key,t)=>tool(key,t,mode===key?'uMode current':'uMode')
 return d('uDock',field?input(answer,live):'',choices.length?d('tray',...choices.map(x=>button('key',x))):'',
 live?d('uListening',d('pulse5'),small('Écoute en cours')):small(muted?'Micro coupé partout':''),
 d('uMics',option('keyboard','Clavier'),tool(muted?'muted4':live?'stop':'mic',muted?'Réactiver le micro':live?'Arrêter l’écoute':'Parler','uMainMic'+(live?' live':'')+(muted?' silent':'')),blocks?option('blocks','Blocs'):d('uReserved')),
 ready?cta(buttonText,'check'):button('primary',buttonText+' '+icon('check'),'disabled'))
}
const rule=(name,short,detail='')=>d('uRule',flex(icon('rule'),grow(b(name),small(short)),icon(detail?'up':'down')),detail?d('uRuleMore',detail):'')
const compare=(a,b)=>stack(d('vCover',...a),d('vCover alt',...b))
const matrix=(columns,rows,focus=-1)=>'<table class="vTable uTable"><thead><tr>'+columns.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(i===focus?' class="picked"':'')+'>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const turn=(name)=>d('vSlide',back,h(name),tool('next','Suivant'))
const status=(text,state='todo',sub='')=>d('uState '+state,icon(state==='done'?'check':state==='live'?'play':'talk'),grow(b(text),sub?small(sub):''),state==='done'?'':icon('right'))
function machine(level,items){
 if(items.length<1||items.length>4)throw Error('De un à quatre rouleaux')
 return d('uMachine n'+items.length,spread(d('uLvl',icon('draw4'),'Niveau '+level),items.length===3?b(['','Conjuguer','Depuis le français','Phrase entière'][level]):''),d('uReels',...items.map(([k,v])=>d('uReel',small(k),h(v)))))
}
const toast=(t='¡Bien hecho!')=>d('uGood',icon('check'),es(t))
const confetti=()=>d('uConfetti',...Array.from({length:24},(_,i)=>'<i style="--x:'+((i*37+4)%97)+'%;--y:'+((i*41+9)%91)+'%;--a:'+i*37+'deg;--delay:'+(i%6)*55+'ms"></i>'))
const coin=(k,metal='bronze',n=79)=>d('vCoin '+metal,img(k,n))
const frame=(inner,metal='bronze')=>d('uFrame '+metal,inner)
const celebrate=(art,t,s,kind='')=>d('uCelebrate '+kind,confetti(),art,label(s),title(t))
const stats=(a,b,c)=>d('uTotals',...[[a,'Réussies','ok'],[b,'Avec aide','aid'],[c,'À revoir','miss']].map(([n,t,k],i)=>d('uCount '+k,flex(h(n),i&&n?icon('down'):''),small(t))))
const info=t=>tool('info',t,'green info6')
const context=(name,n,total,rate='',k='run')=>d('context6',flex(img(k,36),grow(b(name))),progress(n,total,rate))
const pair=(a,b)=>'<span class="fix6"><del>'+a+'</del> <ins>'+b+'</ins></span>'
const solution=(...text)=>d('solution6',es(text.join('')))
const grade=(bad,good,kind='Erreur',open=false)=>d('grade6',spread(grow(es(bad+' → '+b(good))),button('uSelect',kind+icon(open?'up':'down'))),
 open?d('menu6',...[['Erreur','À revoir'],['Coquille','Faute de frappe, niveau conservé'],['Ne pas compter','Écarter ce mot du résultat']].map(([t,sub])=>button('choice6'+(kind===t?' active6':''),grow(b(t),small(sub))+(kind===t?icon('check'):'')))):'')
const milestone=()=>d('dayMark6',icon('check'))
const sprintSkip=()=>button('skip6','Passer'+icon('next'))
const settingsSaved=()=>d('saved6',icon('check'),'Réglages enregistrés')
const buttonRow=(word,text,help=false)=>flex(icon(help?'hint':'review'),grow(b(word),small(text)))
const band=(count,final=false)=>{
 const figures=Array.from({length:count},(_,i)=>'<i style="background-position-x:'+i*100/3+'%"></i>')
 if(count>=2) figures.splice(Math.ceil(count/2),0,d('uDancers '+(final?'encore':count===2?'solo':'duet')))
 return d('uStage'+(final?' finale':''),d('uPeople',...figures))
}
// Famille, irrégularité et conjugaison sont des données facultatives de la même ligne.
const exceptional=t=>'<span class="exception7">'+t+'</span>'
const discovery=items=>d('discovery7',...items.map(([word,meaning,family,irregular,hasTable])=>
 d('item7',grow(h(es(word)),small(meaning),family?d('meta7',b(family),irregular?exceptional('Irrégulier'):small('Régulier')):''),
 tool('sound','Écouter '+word,'green'),hasTable?tool('table','Conjugaison de '+word,'green'):'')))
const ruleGroup=(name,why,examples)=>d('group7',h(name),p(why),...examples.map(([spanish,french])=>sample(spanish,french,false)))
const lessonProgress=(n,total,text)=>d('lesson7',spread(small('Étape '+n+' sur '+total),b(text)),meter(n,total))
const editable=(before,text,after,state='listening')=>d('uSentence edit7 '+state,es(before+' <span class="field7">'+(text||'&nbsp;')+'</span> '+after),tools())
// Les segments décrivent la phrase et déterminent le nombre de lignes.
// Un identifiant par occurrence permet de distinguer deux mots identiques.
const corrections=(parts,{open,heading=label,explanation=''}={})=>{
 const errors=parts.filter(part=>typeof part!=='string')
 const names={error:'Erreur',typo:'Coquille',ignore:'Ne pas compter'}
 const sentence=solution(...parts.map(part=>typeof part==='string'?part:pair(part.original,part.expected)))
 if(!errors.length)return sentence
 const rows=errors.map(({id,original,expected,category='error'})=>grade(original,expected,names[category],id===open))
 return sentence+explanation+(heading?heading(errors.length+(errors.length>1?' corrections':' correction')):'')+group(...rows)
}
module.exports={corrections,exceptional,discovery,ruleGroup,lessonProgress,editable,context,pair,solution,info,milestone,sprintSkip,settingsSaved,d,flex,spread,stack,card,group,grow,h,title,p,b,small,label,tag,es,icon,button,tool,close,back,mute,link,cta,img,line,head,body,foot,page,bare,layer,meter,chips,rowTitle,config,browse,defaultAction,picker,sprintOptions,spinOptions,progress,practiceHead,clause,speaker,tools,sample,inline,input,nextButton,dock,rule,compare,matrix,turn,status,machine,toast,confetti,coin,frame,celebrate,stats,grade,buttonRow,band}
