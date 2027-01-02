// Montage des maquettes. Exécuter avec node revue.cjs dans ce dossier.
const {exceptional,discovery,ruleGroup,lessonProgress,editable,context,corrections,info,milestone,sprintSkip,settingsSaved,d,flex,spread,stack,card,group,grow,h,title,p,b,small,label,tag,es,icon,button,tool,close,back,mute,link,cta,img,line,head,body,foot,page,bare,layer,meter,chips,rowTitle,config,browse,defaultAction,picker,sprintOptions,spinOptions,progress,practiceHead,clause,speaker,tools,sample,inline,input,nextButton,dock,rule,compare,matrix,turn,status,machine,toast,confetti,coin,frame,celebrate,stats,buttonRow,band}=require('./bibliotheque.cjs')
// Fragments statiques et métadonnées utilisés par les compositions.
const index=new Map(require('./fragments.json').map(v=>[v.id,{...v}]))
const old=id=>index.get(id).html
const ref=(id,name,html,note,part)=>index.set(id,{id,name,html,note,part:part||index.get(id)?.part||index.get(id.slice(0,2))?.part})
const revise=(id,html,note=index.get(id).note)=>ref(id,index.get(id).name,html,note)
const root=old('01'),nav=root.match(/<nav.*?<\/nav>/s)[0]
const run='Courir entre amis', verbs='Tous les verbes', known='Temps connus', runner=img('run',50)
const splitHead=(a,t)=>spread(h(a),t)
const cue=t=>d('uSentence plain5',t)
const session=(name,inside,actions='')=>page(practiceHead(name),body(...inside),actions?foot(actions):'')
const scan=t=>d('entry',icon('search'),grow(small(t)),tool('filter','Filtrer','green'))
const chart=(n,t)=>d('uChart',icon('target'),small(n+' sur '+t+' combinaisons vues'))
const unmute=tool('muted4','Réactiver le micro','round off4')
const partList=(items)=>group(...items.map(a=>line(...a)))
const prompt='On peut passer par le parc.'
const question='¿Por dónde corremos hoy?'
const dialogue=(extra='',answer='',live=false,tr=false)=>session('Dialogue',[
 context(run,2,3,'×1,75'),sample(question,tr?'Par où est-ce qu’on court aujourd’hui ?':''),clause('À toi',true),cue(prompt),extra],
 dock({field:true,answer,live,mode:live?'mic':'keyboard',ready:!!answer}))
const banner=(t,sub,k='info')=>d('uNotice',icon(k),grow(b(t),small(sub)))
const aim=footer=>d('uSummary',label('À réviser'),footer)
const reviewRow=(many=true)=>line('À réviser',many?'24 rappels · dont 8 en retard':'4 rappels aujourd’hui','review',flex(many?d('uBadge','24'):tag(4),icon('right')))
const headerHome=root.split('<div class="hero">')[0]
const nextHome=(review=false)=>headerHome.replace('48 sur 80','49 sur 80').replace('60 %','61 %').replace('60%','61.25%').replace('aria-valuenow="48"','aria-valuenow="49"')+
 spread(flex(milestone(),b('Journée réussie !')),link('Mon plan','calendar'))+
 d('hero',label('Pour continuer · Cali'),flex(img(review?'run':'coffee',58),grow(h(review?'À réviser':'Un café à deux'),small(review?'8 rappels en retard':'Prochaine unité · 3 scènes'))),defaultAction('',review?'Réviser':'Découvrir'))+
 group(review?line('Un café à deux','Prochaine unité · Cali','play'):reviewRow(),line('Choisir un autre sujet','','learn'))+'</div>'+nav+'</main>'
ref('01g','Accueil · journée réussie',nextHome(),'Même accueil, même village, même progression du cours. La réussite du jour libère la carte principale pour la prochaine suggestion.')
ref('01h','Accueil · rappels suggérés',nextHome(true),'La recommandation vient du moteur. Il peut privilégier une révision ou la prochaine unité, sans déplacer la navigation.')
const miniPause=d('uPaused',icon('pause'),grow(b('Roulette en pause'),small('Présent · 5 / 12')),tool('play','Reprendre la Roulette','uIcon'),tool('close','Fermer ce rappel','green'))
const paused=root.replace('<div class="stack"><div class="title"><h2>Au programme',miniPause+'<div class="stack"><div class="title"><h2>Au programme').replace('class="homeLogo4"','class="homeLogo4"').replace('<main tabindex="-1">','<main tabindex="-1" class="vToday">')
ref('78','Une séance en pause',paused,'Le rappel reste ouvert sous la priorité du jour. Le triangle reprend, la croix masque sans effacer. Si la tâche du jour est déjà en pause, une seule reprise suffit.')
ref('78a','Reprise dans le programme',root.replace('Dialogue · 2 sur 3','En pause · Dialogue · 2 / 3'),'Lorsque la séance interrompue est aussi la priorité prévue, son état apparaît directement sur la carte principale.')
index.delete('78b')
const def=(id,scope,base,formats,selected,params={},note='Un seul sélecteur. Le contenu choisi détermine les formats disponibles. Fermer retrouve la sélection de départ.')=>
 ref(id,'Formats · '+scope,layer(base,picker({scope,formats,selected,...params})),note)
const usual=['guide','quiz','blocks','recall','chat'], wordModes=['guide','quiz','recall','sprint'],conjModes=['guide','spin','quiz','recall']
for (const num of ['11','12a','13'])revise(num,old(num).replace(/<button [^>]*class="primary".*?<\/button>/s,defaultAction('',num==='11'?'Reprendre':num==='13'?'Commencer':'Continuer')).replace(/<button [^>]*class="secondary"[^>]*>.*?Formats<\/button>/s,''))
revise('12',old('12').replace(/<button [^>]*class="link"[^>]*>.*?Formats<\/button>/s,'').replace(/<button [^>]*class="primary".*?<\/button>/s,defaultAction('','Reprendre'))
 .replace('7 séances sur 16','7 mots sur 16 vers l’argent')
 .replace(/<div class="stream4">.*?(?=<div class="uStart">)/s,d('stream4',status('Mes proches','done'),status('Mon métier','live','Dialogue · 2 / 3'),status('Mes loisirs'))),
 'L’en-tête et la reprise restent fixes. La liste se place sur le dialogue actuel avec une ligne de contexte. Le bronze reste acquis pendant la progression vers l’argent.')
def('15',run,old('11'),usual,'guide',{},'Le bouton voisin de Commencer ouvre cette feuille. Le parcours guidé coche les activités compatibles et en choisit l’ordre selon les réponses. Décocher le parcours rétablit le choix manuel.')
def('15a','Pronoms personnels',old('11'),['guide','quiz','recall'],'guide')
def('16',run,old('11'),usual,'quiz')
def('17',run,old('11'),usual,['quiz','blocks','recall'],{mix:true},'Sélectionner plusieurs formats fait apparaître Mélanger. Sinon, le parcours garde leur ordre. Une seule commande commence la série.')
function replaceLex(html){
 return html.replace(/<div class="dual4">.*?<\/div>/gs,d('uLexActions',button('secondary',icon('play')+'Pratiquer'),tool('formats','Autres formats','uIcon'),button('secondary',icon('known')+'Mes acquis')))
}
for(const id of ['18','19','26a','26b','29','75b','79'])revise(id,replaceLex(old(id)))
def('26f','Course à pied · 38 sens',old('26b'),wordModes,'guide',{browseName:'les mots'})
const preHint=n=>d('hintBar',spread(b('Indice '+n+' sur 3'),n<3?link('+1','hint'):link('Voir le modèle')))
for(const [i,id] of ['32a','32b','32c','32d','32e'].entries()){
 const guided=i>0&&i<4
 const text=guided?'Nous arrivons rapidement à la ligne d’arrivée.':prompt
 const filled=guided?'rápidamente'.slice(0,Math.ceil(11*i/5)):i===4?'pasar':''
 const problem=guided?inline('Llegamos',filled,'a la meta.'):inline('Podemos',filled,'por el parque.')
 const screen=session('De mémoire',[context(run,3,4),clause('Complète la phrase',!guided),cue(text),problem,guided?preHint(i):''],dock({live:i===0,mode:i===4?'keyboard':'mic',muted:i===4,ready:i===4}))
 revise(id,i===4?screen.replace(mute,unmute):screen,i===0?'Le mot apparaît uniquement dans la phrase. Le bouton central arrête l’écoute. Clavier et blocs restent à portée, le micro barré coupe la voix partout.':index.get(id).note)
}
revise('33a',dialogue('','Podemos',true))
revise('33b',dialogue('','Podemos'))
revise('34',dialogue('','Podemos pasar',false,true))
for(const [i,t] of ['Podemos…','Podemos pasar…','Podemos pasar por…'].entries())revise(['35a','35b','35c'][i],dialogue(preHint(i+1).replace(/<\/div>$/,h(t)+'</div>')))
revise('36a',dialogue('','Podemos pasar por el barco…',true))
revise('36b',dialogue(small('Corrige la transcription avant de vérifier.'),'Podemos pasar por el parque.'))
revise('37',session('Dialogue',[context(run,2,3),d('bubble',h('Écoute seule'),flex(speaker(),tool('hide','Afficher le texte','green'))),clause('À toi',true),cue(prompt)],dock({live:true,field:true,ready:false})))
for(const id of ['39a','39b'])revise(id,old(id).replace(/<div class="sticky4">.*?(?=<div class="keys4">)/s,d('sticky4',input(id==='39a'?'¿La ves':'Podemos',true),tool('mic','Parler','uIcon'),tool('check','Vérifier','send4'))))
revise('30',session('Choix multiple',[context(run,1,4),sample('el parque','',false),clause('Choisis le sens'),d('grid',...['le parc','la gare','la piste','le quartier'].map(t=>button('vOption',t)))],cta('Vérifier','check')))
revise('31',session('Blocs',[context(run,2,4),clause('Assemble la phrase',true),cue(prompt),input('Podemos pasar')],dock({mode:'blocks',choices:['parque','por','en','el','hasta'],ready:false})))
const achievement=(tier='bronze')=>celebrate(coin('run',tier),run,'¡Muy bien!')
const tierCount=stack(spread(b('Vers l’argent'),small('21 / 25 mots')),meter(21,25),small('Encore 4 mots pour l’argent'))
const compactReview=stats(14,4,2)
const recap=page(frame(achievement()+tierCount+compactReview+foot(cta('Continuer l’unité','next'),link('Revoir les 2 erreurs','review'))))
ref('41','Séance réussie',recap,'Le bronze acquis encadre l’unité. La barre indique les mots restant avant l’argent. Les réussites restent un total. Seules les aides et les erreurs se déplient.')
ref('41a','Deux reprises possibles',layer(recap,splitHead('2 à revoir',close)+card(buttonRow('Podemos pasar por el parque.','por et non en'),buttonRow('la cuesta','la pente'))+cta('Revoir ces 2 erreurs','review')),'La liste est temporaire. Une fois le bilan fermé, les difficultés restent dans le suivi des compétences, sans journal de réponses par séance.')
ref('41h','Les aides de cette séance',layer(recap,splitHead('4 avec aide',close)+card(...[['salimos','Tableau'],['la meta','Traduction'],['correr','Indice'],['el ritmo','Indice']].map(([w,t])=>buttonRow(w,t,true)))+link('Retour au bilan','back')),'La liste des bonnes réponses disparaît. Une aide se consulte uniquement dans le bilan en cours.')
const medal=page(frame(celebrate(coin('run','bronze',90),run,'Bronze obtenu','minted')+d('uAward',icon('medal'),'Bronze')+cue('Unité terminée !')+small('30 mots travaillés · Sprint réussi')+foot(nextButton('Continuer'))))
ref('41b','Le bronze prend forme',medal,'Après le Sprint réussi, le métal se dessine autour de l’objet puis du cadre. Un impact bref ponctue la fin. Sans mouvement, le rang apparaît directement.')
const day=layer(medal,d('uDay',confetti(),d('woven4','6'),label('Mercredi 6 janvier'),title('Journée réussie !'),p('Ton objectif du jour est atteint.'),d('uWeek',...['4','5','6','7','8'].map((t,i)=>d(i<=2?'woven4':'pending5',t))),nextButton('Aujourd’hui',true)),'modal')
ref('41c','Et maintenant, la journée',day,'Seulement si le programme le confirme, le jour se marque après la médaille. Retour automatique à l’accueil, sans démarrer une autre séance.')
ref('42','Un seul compteur',dialogue('','Podemos pasar…',true),'2 / 3 suit les échanges. Le multiplicateur indique la cadence des nouveaux mots. Aucune estimation arbitraire du nombre de séances de l’unité.')
ref('42a','Comprendre le rythme',layer(old('42'),splitHead('Rythme des nouveautés',close)+d('uBigRate',icon('pace'),'×1,75')+h('7 nouveaux mots sur 10')+p('Tes réponses récentes permettent d’accélérer le prochain lot.')+chips(['Doux','Normal','Rapide'],2)+cta('Garder ce rythme','check')+link('Annuler le changement','undo')),'Le repère reprend les paliers existants de 2, 4 et 7 sur 10. Le moteur fournit la cadence. Cette fenêtre montre le prochain lot, sans réécrire le tour en cours.')


// Les collections envoient un périmètre au même sélecteur.
const collection=(t,s,k)=>d('uCollection',img(k,43),grow(h(t),small(s)),browse(t.toLowerCase()))
const hub=page(head('Pratiquer',mute+tool('search','Recherche'),tool('menu','Menu')),body(
 d('hero',label('Cali · À rattraper'),flex(runner,grow(h(run),small('Dialogue · 2 / 3'))),cta('Reprendre')),
 label('Que travailler ?'),d('uCollections',collection('Mots','Vocabulaire et expressions','writing'),collection('Verbes','Sens et conjugaison','verbs'),collection('Grammaire','Règles et exemples','bridge')),
 group(reviewRow(),line('Dialogues par unité','','talk')),d('vSoon',icon('wave'),'Prononciation',small('Bientôt'))),nav.replace(' aria-current="page"','').replace(/<button ([^>]+)>(<svg[^>]*><path[^>]*\/><\/svg>Pratiquer)/,'<button $1 aria-current="page">$2'))
ref('43','Pratiquer ou parcourir',hub,'Toucher le sujet ouvre sa pratique. L’icône de liste ouvre la collection entière. Les unités restent accessibles depuis la carte et le catalogue de dialogues.')
def('43a','Mes mots',hub,wordModes,'guide',{browseName:'tous les mots'},'Même bloc que 15 et 26f. La liste près du titre ouvre tous les mots. Un engrenage apparaît uniquement sur un format configurable.')
const mistakes=page(head('Mes erreurs',config()),body(spread(label('Les plus fréquentes'),small('30 derniers jours')),chips(['Toutes','Mots','Verbes','Phrases']),group(...[['por / para',6],['salir → salgo',4],['la cuesta',3],['le / les',3],['el sendero',2],['venir → vine',1]].map(([x,n])=>line(es(x),'','review',tag(n+' fois'))))),foot(defaultAction('','Revoir les 6 difficultés')))
revise('43b',mistakes,'Fréquence par difficulté confirmée, sur la période choisie. Le compteur est agrégé. Les réponses brutes des séances ne sont pas conservées.')
ref('43c','Période et fréquence',layer(mistakes,splitHead('Erreurs fréquentes',close)+label('Période')+chips(['7 jours','30 jours','90 jours'],1)+label('Minimum par difficulté')+chips(['1 erreur','2 erreurs','3 erreurs'],0)+small('Les coquilles et les écarts ignorés sont exclus.')+cta('Appliquer','check')),'L’engrenage change la période et le minimum de répétitions. Proposer uniquement les périodes que les données permettent de calculer.')
ref('44a','Une unité ouverte',page(head('Dialogues'),body(scan('Chercher une unité'),label('Cali'),card(flex(runner,grow(h(run),small('3 dialogues')),icon('up')),status('Proposer une sortie','done'),status('Choisir le parcours','live','2 / 3'),status('Comparer nos temps')),partList([['Un café à deux','2 dialogues','talk'],['Au marché','4 dialogues','talk']]))),'Le dialogue terminé tient sur une ligne. La reprise est plus haute et contrastée. Une bulle identifie chaque dialogue à découvrir.')
revise('14',page(head('Dialogues'),body(rowTitle('run',run,'Cali'),status('Proposer une sortie','done'),status('Choisir le parcours','live','2 / 3'),status('Comparer nos temps'),status('Proposer un autre trajet'))),'Le statut des dialogues reprend celui du catalogue global. La coche seule suffit à signaler la fin.')
const verbScope=stack(spread(label('Dernier choix'),link('Modifier','edit')),h('Conjuguer · Tous les verbes'),small('Temps connus · Roulette progressive'))
const familyWall=d('vTrio',...['–ar','–er','–ir'].map((x,i)=>d('vArcCell','<div class="vArc" style="--n:'+ [80,53,27][i]+'%">'+b(x)+'</div>',small([12,8,4][i]+' / 15'))))
const verbHome=page(head('Verbes',browse('tous les verbes')),body(scan('Chercher un verbe'),d('hero',verbScope,defaultAction('','Pratiquer')),splitHead('Verbes réguliers',link('Tous','browse')),familyWall,small('Terminaisons acquises · 3 temps'),partList([['Verbes irréguliers','Verbes réguliers et exceptions','exceptional4'],['Constructions','Ir a + infinitif','structure4'],['Unités de conjugaison','Le présent régulier','route']])))
ref('45','Repartir du dernier choix',verbHome,'Pratiquer reprend la sélection enregistrée. Modifier change le contenu. Le bouton voisin de Pratiquer change le format. La liste ouvre tous les verbes.')
const scopeSheet=(rare=false)=>layer(verbHome,splitHead('Que travailler ?',close)+chips(['Conjugaison','Infinitifs'])+group(line('Verbes',rare?'tener':'Tous les verbes','browse'),line('Temps',known,'calendar'))+
 d('uPlain',flex(icon('exceptional4'),grow(b('Exceptions seulement'),small(rare?'Filtre ciblé actif':'Toutes les formes par défaut')),d('uToggle'+(rare?' on':''))))+cta('Garder cette sélection','check'))
ref('45a','Modifier le contenu',scopeSheet(),'Depuis Modifier sur 45. Choisir le sens à l’infinitif masque les temps et les exceptions. Fermer sans valider garde le dernier choix.')
const infHome=verbHome.replace('Conjuguer · Tous les verbes','Infinitifs · Tous les verbes').replace('Temps connus · Roulette progressive','Rappel de mémoire')
ref('45j','Choisir les infinitifs',layer(verbHome,splitHead('Que travailler ?',close)+chips(['Conjugaison','Infinitifs'],1)+group(line('Verbes','Tous les verbes','browse'))+small('Retrouve le verbe en espagnol à partir de son sens.')+cta('Garder cette sélection','check')),'Le changement de contenu retire les options de conjugaison. Les temps déjà choisis restent disponibles au retour.')
def('45k','Infinitifs',infHome,wordModes,'recall',{browseName:'les verbes'},'Après le choix des infinitifs, le sélecteur garde uniquement les formats compatibles. Le rappel de mémoire mène à 45c.')
def('45b','Conjugaison',verbHome,conjModes,'spin',{browseName:'les verbes'},'Le contenu a déjà été choisi. Le format détermine comment répondre. L’engrenage de Roulette déplie ses options dans la même feuille.')
ref('45c','Retrouver un infinitif',session('De mémoire',[context('Infinitifs',3,12,'','verbs'),clause('En espagnol'),d('uQuestion',cue('boire'))],dock({field:true,answer:'beber',live:true})),'La consigne et la réponse ont la même taille. Seul le sens de l’infinitif est entraîné. Le micro est indépendant du champ.')
def('45d','Conjugaison',verbHome,conjModes,'spin',{open:'spin',browseName:'les verbes'},'L’engrenage déplie ou replie le choix de niveau. Enregistrer par défaut conserve le choix.')
ref('45e','Les verbes irréguliers',page(head('Irréguliers'),body(scan('Chercher un verbe'),small('Pratique complète · toutes les formes'),group(...[['tener','tengo · tienes · tenemos'],['salir','salgo · sales · salimos'],['ir','voy · vas · vamos'],['ser','soy · eres · somos']].map(([t,v])=>line(t,v))),link('Modifier la sélection','edit')),foot(defaultAction('','Pratiquer le groupe'))),'Depuis Verbes, choisir un verbe ou le groupe entier. La pratique inclut les formes régulières. Le filtre Exceptions seulement reste volontaire.')
const pronouns=['yo','tú','él / ella / Ud.','nosotros','ellos / ellas / Uds.']
ref('45g','Cibler les exceptions',scopeSheet(true),'Exception volontaire. Une cible comme tengo s’exerce seule si ce filtre est actif. Par défaut, elle alterne avec les autres formes de tener.')
def('45h','Conjugaison',verbHome,conjModes,'spin',{open:'spin',settings:spinOptions(false),browseName:'les verbes'},'Option fixe. Le niveau choisi reste stable sur les douze tirages, sans changer les familles ni les temps.')
ref('45i','Tous les verbes',page(head('Tous les verbes'),body(scan('Infinitif ou traduction'),chips(['Tous','Réguliers','Irréguliers']),partList([['abrir','ouvrir'],['beber','boire'],['comer','manger'],['correr','courir'],['ir','aller'],['tener','avoir']]),link('Charger la suite','down')),foot(defaultAction('','Pratiquer la sélection'))),'La liste du bandeau ouvre le catalogue. Une fiche renseigne sur le verbe. Le lancement réutilise les mêmes formats et conserve les filtres.')
const formReels=[['Verbe','salir'],['Temps','Passé simple'],['Sujet','nosotros']]
function roulette({level=1,n=1,mode='mic',answer='',complete=false,ar=false,error=false}={}){
 const reels=ar?[['Verbe','hablar'],['Temps','Présent'],['Sujet','tú']]:formReels.map(([a,t],i)=>[a,i===0&&level>1?'sortir':t])
 const controls=complete?nextButton('Continuer',true):error?cta('Réessayer','review'):dock({live:mode==='mic',mode,field:level===3,answer,ready:!!answer,choices:mode==='blocks'?['salimos','salieron','salí']:[]})
 const phrase=level===3?cue('Hier, nous sommes sortis tôt.'):inline(ar?'Tú':'Ayer',answer,ar?'con Ana.':'temprano.',true)
 return session('Roulette',[context(ar?'Réguliers en –ar':'Tous les verbes',n,12,'','verbs'),machine(level,reels),clause(level===3?'Dis la phrase en espagnol':'Le verbe uniquement',true,!complete&&!error),d('uAnchor',phrase,complete?toast():''),error?d('failed4',label('À revoir'),cue('Ayer <del>salieron</del> <ins>salimos</ins> temprano.'),small('Nous → nosotros')):''],controls)
}
ref('46','La forme dans la phrase',roulette(),'Même barre et mêmes commandes que dans le dialogue. Le niveau fait partie du tirage. Le mot se forme directement dans le blanc.')
ref('46a','Clavier · même tirage',roulette({mode:'keyboard',answer:'salimos'}),'Le clavier modifie le blanc lui-même. Changer de mode conserve le texte et les paramètres du tirage.')
ref('46b','Blocs · même tirage',roulette({mode:'blocks'}),'Sélectionner une forme l’insère dans la phrase. La reconnaissance reste distincte du rappel autonome.')
ref('47','Réussite en surimpression',roulette({complete:true,answer:'salimos'}),'Une brève étiquette décalée remplace le bilan intermédiaire. La grille ne bouge pas. Le trait autour de Continuer indique le délai automatique réglable.')
ref('48','Du français à la forme',roulette({level:2,n:5,answer:'salimos'}),'L’infinitif est en français. La phrase espagnole reste visible et une seule forme est attendue.')
ref('48a','Une famille seulement',roulette({ar:true,n:2,answer:'hablas'}),'Portée réduite aux verbes réguliers en –ar. Le moteur respecte la sélection au tirage suivant.')
ref('51','Pause explicite',layer(old('46'),d('uPause',icon('pause'),title('En pause'),p('Roulette · Niveau 1'),chart(18,36),cta('Reprendre'),link('Quitter la séance','close')),'modal'),'La pause vient du bouton ou de l’interruption de l’application. Les rouleaux ne l’ouvrent pas. Le compteur secondaire mesure les combinaisons déjà rencontrées.')
ref('51a','Deux rouleaux · transformation',session('Transformer',[context('Les adverbes',3,10,'','verbs'),machine(1,[['Mot','rápido'],['Cible','Adverbe']]),clause('Un adverbe en –mente'),inline('Ella corre','rápida','por el parque.')],dock({live:true})),'Piste de conception. Le composant accepte un à quatre rouleaux. Seules des transformations linguistiquement validées peuvent être proposées.')
for(const [i,id] of ['52','53'].entries())revise(id,session('Conjugaison',[context(i?'salir · présent · tú':'merendar · présent · yo',i+1,5,'','verbs'),clause(i?'La phrase entière':'Le verbe uniquement',true),i?cue('Tu sors tôt.'):inline('Yo','meriendo','a las cuatro.')],dock({live:!i,field:!!i,answer:i?'Sales temprano.':'',mode:i?'keyboard':'mic'})), 'Exemple de rappel ciblé. La portée et le format restent indépendants. Le compteur suit les questions de cette série.')
ref('54','Bilan de la série',page(head('Bilan'),body(rowTitle('verbs','Présent','Conjugaison'),stats(3,0,2),label('À revoir'),partList([['yo · tener','tengo','review'],['tú · venir','vienes','review']])),foot(defaultAction('','Revoir les 2 formes'))),'Les réussites sont comptées sans liste détaillée. Les erreurs restent disponibles jusqu’à la fermeture du bilan.')


// Références et règles
const formTable=(name,desc,tense,forms,example,fr,{compareOther=false,more='',pos='1 / 6',active=0,returning=false}={})=>
 page(head('Conjugaison',close),body(
 spread(grow(label(desc),title(es(name))),tag(pos)),turn(tense),
 spread(label(compareOther?'Forme / –ar / –er':'Personne et forme'),more?'':tool('compare',compareOther?'Masquer les autres familles':'Comparer les terminaisons','uIcon'+(compareOther?' on':''))),
 matrix(['Personne',name+(compareOther?' / –ar / –er':'')],forms.map((x,i)=>[pronouns[i],es(x)]),active),more,sample(example,fr,false)),
 foot(returning?link('Retour au tirage','back'):defaultAction('','Pratiquer ce verbe')))
const past=['í','iste','ió','imos','ieron'],ar=['é','aste','ó','amos','aron']
for(const [id,more] of [['55',false],['55f',true]])ref(id,more?'Terminaisons ajoutées':'Passé simple',formTable('salir','–ir · régulier à ce temps','Passé simple',past.map((x,i)=>'sal<b>'+x+'</b>'+(more?' / –'+ar[i]+' / –'+x:'')),'Ayer salimos temprano.','Hier, nous sommes sortis tôt.',{compareOther:more,active:3,pos:'2 / 6',returning:true}),more?'La comparaison ajoute les terminaisons –ar puis –er sur chaque ligne. Un second toucher les retire, sans changer de personne.':'Temps d’un événement terminé. La petite commande / compare les familles régulières. Revenir au tirage conserve le brouillon et l’aide reçue.')
const near=(name,sentence,fr)=>formTable(name,'Construction · ir a + infinitif','Futur proche',['voy','vas','va','vamos','van'].map(x=>'<b>'+x+'</b> a '+name),sentence,fr,{more:rule('Seul ir change','Garde a et l’infinitif après la forme de ir.'),active:name==='salir'?3:0,pos:'3 / 6',returning:name==='salir'})
revise('55a',near('salir','Vamos a salir temprano.','Nous allons sortir tôt.'))
revise('55e',near('tener','Voy a tener tiempo.','Je vais avoir le temps.'))
for(const [id,isPast] of [['55b',true],['55c',false]]){
 const cols=isPast?['Personne','–ar','–er / –ir']:['Personne','–ar','–er','–ir']
 const rows=pronouns.map((q,i)=>[q,...(isPast?[ar[i],past[i]]:['o o o','as es es','a e e','amos emos imos','an en en'][i].split(' ')).map(c=>b('–'+c))])
 ref(id,'Réguliers · toutes les familles',page(head('Verbes réguliers'),body(label('Toutes les familles · –ar / –er / –ir'),turn(isPast?'Passé simple':'Présent'),matrix(cols,rows,3),p(isPast?'Pour un événement terminé, –er et –ir ont les mêmes terminaisons à ce temps.':'Avec nosotros, on distingue –amos, –emos et –imos.'),sample(isPast?'Ayer hablamos, comimos y salimos.':'Hablamos, comemos y vivimos aquí.','',false)),foot(defaultAction('','Pratiquer ce temps'))),'Fusionner uniquement les colonnes identiques pour toutes les personnes. Le présent nécessite trois colonnes.')
}
const reflexRule=(more=false)=>rule('Même terminaison que –ar','Le pronom suit le sujet.',more?stack(sample('Yo me llamo Ana.','Je m’appelle Ana.'),sample('Y tú, ¿cómo te llamas ?'.replace(' ?','?'),'Et toi, comment t’appelles-tu ?')):'')
ref('55d','Le pronom de llamarse',formTable('llamarse','–ar · pronominal','Présent',['me llamo','te llamas','se llama','nos llamamos','se llaman'].map(x=>'<b>'+x.replace(' ','</b> ')),'Me llamo Ana.','Je m’appelle Ana.',{more:reflexRule()}),'Le radical et les terminaisons suivent llamar. La règle facultative précise ce qui varie. Le pronom dépend du sujet.')

const reviewPage=page(head('À réviser',browse('tous les rappels')),body(d('hero',label('Rappels prévus'),title('12 à revoir'),small('5 en retard · 7 aujourd’hui'),defaultAction('','Réviser')),splitHead('Erreurs fréquentes',config()),group(line('6 difficultés','En tête · por / para · 6 erreurs','review')),label('Au programme'),group(line('Un café à deux','Aujourd’hui · Cali','calendar'))))
ref('56','Rappels et erreurs',reviewPage,'La prochaine unité vient du plan. Le motif le plus fréquent est calculé automatiquement. Une difficulté peut revenir plusieurs fois si le rappel le justifie.')
index.delete('56a')
def('56b','12 rappels',reviewPage,wordModes,'recall',{browseName:'les rappels'},'Le moteur choisit un format adapté. La personne peut en choisir un autre sans perdre le lot ni sa priorité.')
const grammarShelf=page(head('Grammaire'),body(scan('Chercher une règle'),partList([['Por ou para','Trajet et destination','rule'],['L’imparfait','Une habitude passée','rule'],['Les possessifs','Accord avec le nom','rule'],['Les verbes pronominaux','Me, te, se, nos…','rule']])),foot(defaultAction('','Pratiquer la sélection')))
ref('57c','Toutes les règles',grammarShelf,'La liste de Grammaire mène aux mêmes règles que les tableaux. Pratiquer utilise le périmètre consulté.')
def('57d','Grammaire',grammarShelf,['guide','quiz','blocks','recall'],'guide',{browseName:'toutes les règles'})
ref('57','Règle · opposition',page(head('Por ou para ?',browse('les règles')),body(rowTitle('bridge','Trajet et destination','Grammaire'),compare([h('Por · passage'),p('On traverse un lieu.'),sample('Corro por el parque.','Je cours dans le parc.')],[h('Para · destination'),p('On indique où l’on va.'),sample('Salgo para Cali.','Je pars pour Cali.')])),foot(defaultAction('','Choisir en contexte'))),'L’opposition en deux blocs sert aux règles qui contrastent deux intentions. Chaque verbe possède sa propre grille.')
ref('57a','Règle · exemples',page(head('Une habitude passée',browse('les règles')),body(rowTitle('clock','L’imparfait','Grammaire'),p('Pour raconter ce qu’on faisait régulièrement avant, utilise l’imparfait.'),sample('Cuando era niño, corría por la mañana.','Quand j’étais petit, je courais le matin.'),sample('Los sábados, íbamos al mercado.','Le samedi, nous allions au marché.')),foot(defaultAction('','Raconter une habitude'))),'La première grille cible corría et la seconde íbamos. S’il y a plusieurs verbes pertinents, proposer les lemmes dans la feuille. La virgule marque ici la limite de la subordonnée.')
ref('57b','Règle · matrice',page(head('Les possessifs',browse('les règles')),body(label('Grammaire · devant le nom'),p('Le possessif s’accorde avec ce qu’on possède.'),matrix(['Possesseur','Singulier','Pluriel'],[['yo','mi','mis'],['tú','tu','tus'],['él / ella / Ud.','su','sus'],['nosotros/as','nuestro/a','nuestros/as'],['ellos / ellas / Uds.','su','sus']]),sample('Mi hermana y mis amigos.','Ma sœur et mes amis.',false)),foot(defaultAction('','Compléter une phrase'))),'Les lignes viennent de l’inventaire des personnes de la variété enseignée. Conserver toutes les variantes et fournir un détail quand la largeur manque.')
ref('58','Un choix en contexte',session('Grammaire',[progress(1,5),clause('Choisis la préposition'),cue('Je cours dans le parc.'),inline('Corro','','el parque.'),chips(['por','para'],-1)],cta('Vérifier','check')+link('Revoir la règle','rule')),'Un seul choix mesure une reconnaissance. La règle se consulte sans perdre l’essai.')
ref('59d','Première fiche personnelle',layer(old('59'),splitHead('Tes mots en séance',close)+p('Tes mots peuvent servir au rappel. Les phrases et les dialogues demandent un exemple vérifié.')+banner('Tes notes restent privées','Elles ne servent ni de consigne ni de réponse.')+button('row',d('check')+'<span>Ne plus afficher ce message</span>')+cta('Compris','check')),'Ouverture au premier ajout. La croix et Compris ferment. Ne plus afficher supprime les prochains rappels. L’information reste accessible dans la fiche.')
revise('64',old('64').replace(/<div class="vNext">.*?(?=<\/div><\/main>)/s,d('uEgg',tool('find','Trouve l’objet','green'))),'Un petit viseur ouvre Trouve l’objet. Afficher une estimation de niveau seulement si elle est étayée par des observations fiables.')
for(const id of ['64b','64c'])revise(id,old(id).replace('Explorer Cali','Trouve l’objet'))
// Sprint libre et passage de palier
const fav=old('43a')
for(const [id,timed] of [['71',true],['71a',false]])def(id,'Favoris · 30 mots',old('19'),wordModes,'sprint',{open:'sprint',settings:sprintOptions(timed)},timed?'La roue dentée ouvre les réglages du Sprint libre. Durée totale et taille du lot sont mémorisées. Replier conserve le choix.':'Le Sprint volontaire peut se faire sans chrono. Le contrôle de fin d’unité garde ses propres paramètres obligatoires.')
revise('72b',old('72b').replace(/<div class="flex split"><div class="grow"><h2>21 retrouvés.*?<\/svg><\/div>/,'<h2>21 bonnes réponses</h2>').replace(/<div class="vStage">.*?(?=<h1>24)/s,band(3)),'Fin du chrono d’un Sprint volontaire. Poursuivre sans chrono est possible ici seulement. Les mots non tentés ne deviennent pas des erreurs.')
const failed=page(head('Sprint terminé',close),body(band(3),title('Encore un effort !'),d('failed4',h('22 bonnes réponses sur 30'),p('Il en fallait 24 pour le bronze.'),small('6 erreurs · 2 sans réponse')),group(line('la cuesta','la pente','review'),line('la meta','la ligne d’arrivée','review')),small('La reprise des erreurs prépare un nouvel essai chronométré.')),foot(cta('Revoir les 6 erreurs','review'),link('Retenter le Sprint','bolt')))
ref('72c','Seuil non atteint',failed,'Pas de médaille sous le seuil. La correction prépare un nouveau contrôle. Les questions non tentées restent sans évaluation de maîtrise.')
const finale=page(body(celebrate(band(4,true),'Sprint réussi !','Courir entre amis','party'),d('uScore','27 / 30'),d('center',p('Seuil atteint · 24 réponses requises')),meter(27,30)),foot(nextButton('Voir ma médaille',true)))
ref('72d','La finale du Sprint',finale,'Le groupe et le duo dansent quelques secondes. La médaille vient ensuite. La réussite dépend du seuil configuré, pas du nombre de musiciens.')
const route=old('08').replace('>Se retrouver<','>Présent régulier<').replaceAll('topics/clock.webp','topics/verbs.webp')
ref('74','Une unité de verbes sur la carte',route,'Le repère ouvre la leçon sur les terminaisons régulières du présent. Les exceptions restent accessibles depuis Verbes.')
const filterHeader=spread(link('5 filtres actifs','filter'),link('Tout effacer'))
const facet=(a,t)=>d('vFacet',b(a),grow(small(t)),icon('down'))
ref('75','Filtres en ligne',page(head('Lexique',mute+tool('plus','Ajouter'),tool('menu','Menu')),body(scan('Chercher un mot'),filterHeader,card(facet('Nature','Verbe'),facet('Unité',run),facet('Niveau','Fragile ou familier'),facet('Statut','À réviser'),facet('Origine','Cours'),facet('Autres critères','Étiquettes, favoris…')),splitHead('18 résultats',link('Replier','up')),partList([['correr','courir'],['beber','boire'],['salir','sortir']])),old('75b').match(/<nav.*?<\/nav>/s)[0]),'Replier ou toucher de nouveau le filtre rend la liste complète. Les résultats continuent sous le bord de l’écran. Les cinq critères restent actifs.')
for(const o of index.values()){
 o.html=o.html.replaceAll('Prétérit','Passé simple').replaceAll('prétérit','passé simple').replaceAll('>Sans aide<','>Réussies<')
 o.note=o.note.replaceAll('Prétérit','Passé simple').replaceAll('prétérit','passé simple')
}
// Les corrections conservent le texte et toutes les lignes pendant le choix.
const correctionDemo=require('./pilote.json').screens['41e']
const grading=(open=false)=>page(head('Ta réponse',info('Comprendre les catégories'),close),body(
 small(correctionDemo.prompt),corrections(correctionDemo.parts,{open:open?correctionDemo.open:null})),foot(nextButton()))
ref('41d','La phrase corrigée',grading(),'Chaque correction suit le mot barré. Les trois classements proposés restent modifiables indépendamment. Continuer valide l’ensemble.')
ref('41e','Choisir sur place',grading(true),'Un choix par écart. Choisir une catégorie referme aussitôt la liste et rend le focus à la ligne. Les autres choix et le défilement sont conservés.')
ref('41g','Une seule coquille',page(head('Ta réponse',info('Comprendre les catégories'),close),body(small('Hier, j’ai couru dans le parc.'),corrections(['Ayer corrí en el ',{id:'park',original:'parqe',expected:'parque',category:'typo'},'.'],{heading:null})),foot(nextButton())),'Même composant pour une seule correction. Une coquille ne diminue pas le niveau.')
ref('41i','Comprendre le classement',layer(grading(),spread(h('Le classement'),close)+stack(b('Erreur'),p('Ce mot reviendra en révision.'),b('Coquille'),p('Une faute de frappe ne réduit pas ton niveau.'),b('Ne pas compter'),p('Si le micro a mal compris, écarte ce mot. Il ne rapporte ni point ni pénalité.'))+cta('Compris','check')),'Seule la demande d’information ouvre cette explication. Les sélections se font dans la page.')
// Infinitif et conjugaison suivent deux objectifs distincts.
const discoveryScreen=(topic,items,k)=>session('Découverte',[rowTitle(k,topic,'5 nouveaux mots'),discovery(items)],cta('Continuer','next'))
const words7=[['la vuelta','le tour'],['la cuesta','la montée'],['el tramo','le tronçon'],['la meta','la ligne d’arrivée'],['el ritmo','le rythme']]
const verbs7=[['beber','boire','–er',false,true],['salir','sortir','–ir',true,true],['hablar','parler','–ar',false,true],['tener','avoir','–er',true,true],['abrir','ouvrir','–ir',false,true]]
ref('27d','Découvrir un lot',discoveryScreen(run,words7,'run'),'Après la vérification des acquis, présenter ensemble les mots à découvrir. Chaque ligne conserve son écoute. Aucun point pour la simple consultation.',index.get('27a').part)
ref('45l','Découvrir les infinitifs',discoveryScreen('Infinitifs',verbs7,'verbs'),'Même liste que pour les autres mots en 27d. Les verbes ajoutent la famille, la régularité et la grille si une table est disponible. Retour au même lot.')
const recent7=['beber','salir','hablar','tener','abrir','vivir','correr','mirar','comer','escribir']
ref('45q','De l’infinitif à la Roulette',page(head('Infinitifs'),body(d('front meet',img('verbs',70),title('10 verbes retrouvés'),small('Plusieurs rappels réussis de mémoire')),label('Pour continuer'),h('Conjugue ces 10 verbes'),d('recent7',...recent7.map(v=>es(v))),small('Roulette · Présent')),foot(cta('Lancer la Roulette','draw4'),link('Plus tard','clock'))),'Proposition facultative, y compris lors d’une prochaine visite. Le lot regroupe seulement les infinitifs récents retrouvés plusieurs fois. Dix est un exemple.')
ref('45r','Uniquement les verbes du lot',session('Roulette',[context('Mes 10 verbes récents',1,12,'','verbs'),machine(1,[['Verbe','beber'],['Temps','Présent'],['Sujet','tú']]),clause('Le verbe uniquement',true),inline('Tú','','agua.',true)],dock({live:true,ready:false})),'Les 12 tirages utilisent uniquement les 10 verbes retenus. Les formes à produire et les répétitions varient. Le filtre temporaire préserve les préférences habituelles.')
ref('45m','Préférence enregistrée',old('45d').replace(/<button [^>]*class="save6".*?<\/button>/s,settingsSaved()),'Enregistrer mémorise le réglage par défaut sans lancer la séance. Le même emplacement confirme l’action. Commencer peut aussi servir pour un seul essai.')
const exceptionHead=spread(stack(flex(tag('–er'),exceptional('Irrégulier')),title('tener · avoir')),speaker())
const forms7=['tengo','tienes','tiene','tenemos','tienen']
const present=(focused=false)=>matrix(['Personne','Présent'],forms7.map((v,i)=>[pronouns[i],es(i===3?v:exceptional(v))]),focused?1:-1)
ref('45f','Repérer les exceptions',page(head('Fiche du verbe'),body(exceptionHead,spread(h('Exceptions'),link('Tout voir','browse')),turn('Présent'),present(),sample('Hoy tengo tiempo.','Aujourd’hui, j’ai le temps.',false)),foot(defaultAction('','Pratiquer tener'))),'Le violet relie l’étiquette Irrégulier aux quatre formes concernées. Tenemos reste neutre. Le repère disparaît en rappel autonome.')
const exceptionTense=(tense,count,total,details=[])=>d('tense7',spread(grow(h(tense),small(count===total?'Toutes les personnes':count+' exceptions sur '+total)),icon(details.length?'up':'right')),
 details.length?d('persons7',...details.map(([who,v])=>button('person7',grow(who)+es(exceptional(v))+icon('right')))):'')
ref('45n','Exceptions par temps',page(head('Exceptions'),body(exceptionHead,label('3 temps étudiés'),group(exceptionTense('Présent',4,5,[0,1,2,4].map(i=>[pronouns[i],forms7[i]])),exceptionTense('Passé simple',5,5),exceptionTense('Futur simple',5,5))),foot(link('Retour à la fiche','back'))),'Une ligne suffit si toutes les personnes sont concernées. Sinon, déplier le nombre d’exceptions et choisir une personne. Toucher tienes cible la ligne tú.')
ref('45o','Comparer avec un verbe régulier',page(head('tener · Présent'),body(link('Retour aux exceptions','back'),present(true),rule('Pourquoi tienes ?','Avec tú, la terminaison –es reste la même.',stack(matrix(['Famille –er','Présent · tú'],[['beber','beb<b>es</b>'],['tener','t'+exceptional('ie')+'n<b>es</b>']]),p('Dans tener, le e du radical devient ie. Avec nosotros, il reste e dans tenemos.')))),foot(defaultAction('','Pratiquer tener'))),'Le même encart de règle accueille une comparaison. Une ligne bleue indique la personne choisie. Retour retrouve le temps ouvert et sa position.')
ref('45p','Comment fonctionne le parcours ?',layer(old('15'),spread(h('Parcours guidé'),close)+p('Les coches montrent les activités disponibles. Tu ne les feras pas forcément toutes.')+p('Tes réponses déterminent la suite. Si le rappel devient facile, tu pourras passer à une phrase ou à un dialogue.')+p('Le rythme des nouveaux mots s’ajuste séparément.')+cta('Compris','check')),'L’icône d’information du parcours ouvre cette explication dans chaque sélecteur. Fermer conserve le sujet et le mode.')
ref('49','Roulette · dire toute la phrase',roulette({level:3,n:9,answer:'Ayer salimos temprano.',mode:'mic'}),'Niveau 3. Retrouver le verbe depuis le français, le conjuguer et dire toute la phrase. Si elle est juste, passer au tirage suivant.')
const spoken6=(many=false)=>session('Roulette',[context('Tous les verbes',9,12,'','verbs'),machine(3,[['Verbe','sortir'],['Temps','Passé simple'],['Sujet','nosotros']]),spread(flex(icon('mic'),label('Phrase entière · à l’oral')),tool('table','Conjugaison','green')),small('Hier, nous sommes sortis tôt.'),corrections([
 many?{id:'day',original:'Hoy',expected:'Ayer'}:'Ayer',' ',
 {id:'verb',original:'salieron',expected:'salimos'},' ',
 many?{id:'time',original:'tarde',expected:'temprano'}:'temprano','.'
 ],{heading:text=>spread(label(text),info('Comprendre les catégories'))})],cta('Réessayer','review'))
ref('50','Roulette · correction orale',spoken6(),'Niveau 3, après une phrase dictée. Une erreur donne une ligne avec le même sélecteur que 50a. Aucune étape supplémentaire en cas de réussite.')
ref('50a','Plusieurs erreurs à l’oral',spoken6(true),'Chaque écart dispose du menu de 41e. Écarter une erreur de transcription conserve les deux autres. La correction détaillée est absente du Sprint chronométré.')
ref('55g','Llamar ou llamarse ?',page(head('Llamar et llamarse'),body(rule('Quel sens choisir ?','Le pronom change le sens du verbe.',stack(
 ruleGroup('Llamar a alguien','Appeler quelqu’un, par exemple au téléphone.',[['Llamo a Ana.','J’appelle Ana.']]),
 ruleGroup('Llamarse','Dire comment une personne s’appelle. Le pronom suit le sujet.',[['Me llamo Luis.','Je m’appelle Luis.'],['Ella se llama Ana.','Elle s’appelle Ana.']])))),foot(link('Retour au tableau','back'))),'Chaque explication précède ses exemples. Llamarse sert pour soi et pour les autres. Le même encart peut s’allonger et défiler avec la page.')
// Le contrôle reprend le lot de l’unité, sans réglage ni scène avant le départ.
const sprintGate=memory=>page(head('Dernière étape'),body(d('challenge6',label('Défi pour le bronze'),d('rays6',d('badge6',img('run',100))),title(run),flex(icon('bolt'),h('Sprint final'))),d('vStats',...['30|questions',(memory?'2 min 30':'1 min 30')+'|chrono','24 / 30|pour réussir'].map(t=>stack(h(t.split('|')[0]),small(t.split('|')[1])))),card(flex(icon(memory?'memory4':'list'),h(memory?'De mémoire':'Choix multiple')),p(memory?'Retrouve chaque mot en espagnol.':'Touche la bonne traduction.'),small('Passer compte comme une erreur.'))),foot(cta('Lancer le Sprint','bolt'),link('Plus tard','back')))
ref('71b','Défi de l’unité · choix multiple',sprintGate(false),'Le nom et l’objet de l’unité annoncent le défi. Proposition pour le choix multiple, 90 secondes pour 30 questions. La scène apparaît au premier tirage.')
ref('71c','Défi de l’unité · de mémoire',sprintGate(true),'Autre configuration du même contrôle. Proposition pour le rappel, 150 secondes pour 30 questions. Le parcours fixe le format et la durée.')
const sprint6=(exam,number,memory=false,result='')=>session('Sprint',[progress(number,30),spread(label(exam?'Courir entre amis · Bronze':'Favoris'),flex(icon('clock'),b(exam?memory?'0:47':'0:28':'1:48'))),d('react6 '+result,band(exam?3:2)),spread(label(memory?'De mémoire':'Choix multiple'),sprintSkip()),cue('la pente'),result?d('res6 '+result,icon(result==='leap6'?'check':'next'),result==='leap6'?'¡Bien!':'Passé · une erreur'):'' ],
 memory?dock({live:true,field:true,answer:'cuesta'}):d('grid',...['pista','cuesta','salida','meta'].map(t=>button('vOption'+(result==='leap6'&&t==='cuesta'?' good6':''),t))))
ref('72','Sprint volontaire',sprint6(false,13,true),'Le réglage du lot libre est indépendant du contrôle. Deux musiciens déclenchent le solo. Passer compte comme une erreur.')
ref('72a','Le contrôle en jeu',sprint6(true,21),'Répondre ou passer avance aussitôt. Aucun menu de classement pendant le chrono. Après le troisième musicien, le duo rejoint la scène.')
ref('72e','Le duo bondit',sprint6(true,21,false,'leap6'),'Une réussite déclenche un petit saut. La réaction continue pendant le tirage suivant sans retarder la réponse. Le mode réduit garde le signe seul.')
ref('72f','Un pas de côté',sprint6(true,21,false,'slip'),'Erreur ou passage volontaire, un léger faux pas puis le rythme reprend. Compter une erreur, sans ouvrir la correction. Les mots non présentés restent neutres.')
ref('72g','Le contrôle de mémoire',sprint6(true,21,true),'Même règle pour le rappel, avec un délai adapté et la zone de réponse commune. Seule la réponse validée ou passée est évaluée.')
// Un seul objectif de transfert par temps. Le mot et ses exceptions restent indépendants.
const regularUnit=layer(route,spread(label('Cali · Conjugaison'),close)+
 d('front meet lessonHead7',img('verbs',66),title('Le présent régulier'),p('Conjugue les verbes en –ar, –er et –ir au présent.'))+
 lessonProgress(2,3,'Appliquer les terminaisons')+defaultAction('','Continuer')+link('Tableau du présent','table'))
ref('74a','Le présent régulier',regularUnit,'Une unité, un objectif et une seule étape en cours. La barre indique la progression. Continuer ouvre l’exercice. Le tableau sert de référence.')
def('74b','Le présent régulier',regularUnit,conjModes,'guide',{browseName:'les verbes'},'Le menu de formats reste à côté de Continuer. Le périmètre reste le présent régulier des trois familles.')
const transfer7=edit=>session('De mémoire',[context('Présent · Réguliers',2,8,'','verbs'),clause('Complète la phrase',true),cue('Nous ouvrons la porte.'),spread(h(es('abrir · ouvrir')),speaker()),editable('Nosotros',edit?'abrigo':'','la puerta.',edit?'editing':'listening')],dock({live:!edit,mode:edit?'keyboard':'mic',ready:edit}))
ref('74c','Un mot dans la phrase',transfer7(false),'La voix remplit le champ dans la phrase. Toucher le champ arrête l’écoute et permet de corriger le texte. Le sens fourni ne reçoit aucun crédit.')
ref('74f','Corriger la transcription',transfer7(true),'La transcription reste modifiable avant validation. Le clavier remplace la voix. Aucun envoi automatique pendant la correction. La réponse attendue ici est abrimos.')
ref('74d','Retrouver la terminaison',session('De mémoire',[context('Présent · Réguliers',2,8,'','verbs'),clause('Complète la phrase',true,false),inline('Nosotros','abrimos','la puerta.',true),rule('Nosotros · –ir','Même terminaison pour les deux verbes.',matrix(['Infinitif','Présent'],[['vivir','viv<b>imos</b>'],['abrir','abr<b>imos</b>']],1))],nextButton()),'Exemple de retour demandé après la réponse. Le rappel autonome reste sans couleur ni exemple préalable. La règle peut être consultée à tout moment.')
ref('74e','Réviser les exceptions',session('De mémoire',[context('Présent · Exceptions',1,5,'','verbs'),clause('Complète la phrase',true),cue('J’ai le temps.'),inline('Yo','','tiempo.',true)],dock({live:true,ready:false})),'Séance distincte depuis Verbes. Tengo est propre à tener. Une erreur sur ce mot ne remet pas en cause le présent régulier en –er. Le parcours peut alterner formes usuelles et exceptions.')
ref('31a','Vérifier la phrase',session('Blocs',[context(run,2,4),clause('Assemble la phrase',true),cue(prompt),input('Podemos pasar por el parque.')],dock({mode:'blocks',choices:['en','hasta'],ready:true})),'L’unité, le format et la progression restent visibles entre la sélection et la validation. La même ligne de contexte se retrouve en 32a.')
for(const id of ['35d','35e','38','39a','39b','39c','39d','40','40a','41f']){
 const market=id==='35e',accent=id==='41f'
 const k=market?old(id).match(/topics\/(.*?)\.webp/)?.[1]||'run':'run'
 const top=market?context('Au marché',2,4,'',k):accent?context(run,4,4):context(run,2,3)
 let v=old(id).replace(/<div class="bar">.*?<\/div>(?=<div class="content)/s,practiceHead(market||accent?'De mémoire':'Dialogue'))
 if(accent)v=v.replace(/<div class="content">.*?(?=<div class="cue">)/s,d('content',top).slice(0,-6))
 else if(id==='39a'||id==='39b')v=v.replace('<div class="content keybody4">','<div class="content keybody4"><div class="fixed6">'+top+'</div>')
 else v=v.replace(/<div class="stripline">.*?<div class="progressLabel">.*?<\/div><\/div><\/div>/s,top)
 revise(id,v)
}
for(const [id,missing] of [['40',false],['40a',true]]){
 const bad=missing?'…':'en',good=missing?'el':'por'
 revise(id,session('Dialogue',[context(run,2,3),sample(question),clause('À toi',true,false),cue(prompt),
 corrections(['Podemos pasar ',missing?'por ':'',{id:'route',original:bad,expected:good},missing?' parque.':' el parque.'],
 {heading:null,explanation:small(missing?'Il manque l’article el.':'Pour indiquer le trajet, utilise « por ».')})],cta('Réessayer','review')),missing?'Le mot absent est indiqué par des points de suspension, puis inséré en vert.':'Le mot corrigé est dans la phrase. La catégorie de l’écart se modifie en dessous, comme en 41e.')
}
for(const [id,o] of index){
 const paths=require('./symboles.json')
 if(id==='I1')o.html=o.html.replace(/<div class="flex"><svg [^>]*><path [^>]*\/><\/svg><small>Aide<\/small><\/div>/,'').replace('Précision','Information')
 o.html=o.html.replaceAll(paths.help,paths.info)
 o.note=o.note.replace('cadre tissé','soleil doré').replace('le liseré tissé','le soleil doré')
}


module.exports=index
