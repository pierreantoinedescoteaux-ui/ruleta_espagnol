// Fiches visuelles de référence, composées des mêmes éléments que les planches.
const {discovery,exceptional,editable,lessonProgress,d,flex,spread,stack,card,group,grow,h,title,p,b,small,label,tag,es,icon,button,tool,close,back,mute,link,cta,img,line,head,body,foot,page,bare,layer,meter,chips,rowTitle,config,browse,defaultAction,picker,sprintOptions,spinOptions,progress,practiceHead,clause,speaker,tools,sample,inline,input,nextButton,dock,rule,compare,matrix,turn,status,machine,toast,confetti,coin,frame,celebrate,stats,grade,buttonRow,band}=require('./bibliotheque.cjs')
module.exports=index=>{
 function add(n,name,elements,note){
  const id='C'+n
  index.set(id,{id,name,part:'Bibliothèque',note,html:page(body(label('Bibliothèque · Composant 0'+n),title(name),...elements))})
 }
 add(1,'Couleurs et mesures',[
 d('uSwatches',...[['paper','Fond'],['card','Surface'],['ink','Texte'],['green','Action'],['blue','Repère'],['sun','Priorité'],['mint','Acquis'],['pink','À revoir'],['honey','Aide']].map(([k,t])=>stack('<i style="background:var(--'+k+')"></i>',small(t)))),
 card(label('Baloo 2 · 32 / 24'),title('Titre de page'),h('Titre de section'),label('Nunito · 22 / 16 / 14'),d('uSentence plain5','Consigne et réponse'),p('Contenu courant'),small('Contexte et précision')),
 card(spread(b('Marge de page'),small('20 px · 14 px étroit')),spread(b('Écart'),small('8 / 12 / 16 px')),spread(b('Rayon courant'),small('20 px')),spread(b('Cible minimale'),small('44 × 44 px')))],
 'Utiliser les mêmes rôles de couleur dans les deux thèmes. Les surfaces d’état combinent texte, signe et couleur.')
 add(2,'Départ et formats',[defaultAction('','Pratiquer'),label('Feuille · sélection compatible'),picker({scope:'Conjugaison',formats:['guide','spin','quiz','recall'],selected:'guide',browseName:'les verbes'}),small('L’engrenage déplie les réglages locaux. Le bouton de liste ouvre la collection.')],'Une action dominante et un bouton de formats à sa droite. Le périmètre est toujours visible dans le sélecteur.')
 add(3,'Zone de réponse',[progress(2,3,'×1,75'),clause('Forme seule',true),inline('Ayer','salimos','temprano.'),label('Phrase entière'),input('Ayer salimos temprano.'),small('Choisir un seul des deux champs selon la cible.'),dock({live:true})],'En haut, compteur et rythme facultatif. En bas, micro central et deux modes adjacents. Grille et indice conservent leurs positions.')
 add(4,'Rouleaux',[machine(1,[['Lieu','Cali']]),machine(1,[['Mot','rápido'],['Cible','Adverbe']]),machine(1,[['Verbe','salir'],['Temps','Présent'],['Sujet','yo']]),machine(1,[['Lieu','Cali'],['Jour','Lundi'],['Heure','Midi'],['Activité','Sport']])],'Verbes aux niveaux 1, 2 et 3, toujours trois rouleaux. Les exemples à un, deux et quatre rouleaux illustrent la souplesse du composant pour les autres activités.')
 add(5,'Règles et références',[rule('Encart facultatif','Une idée, puis des exemples à la demande.'),label('Contraste'),compare([h('Por'),p('Passage par un lieu.')],[h('Para'),p('Destination.')]),label('Exemple'),sample('Ana, ¿salimos hoy?','Ana, on sort aujourd’hui ?'),label('Matrice'),matrix(['Sujet','Forme'],[['yo','salgo'],['tú','sales']])],'Choisir la structure selon la relation à montrer. Une grille de conjugaison est attachée à chaque exemple verbal pertinent.')
 add(6,'États et corrections',[status('Dialogue terminé','done'),status('Choisir le parcours','live','2 / 3'),status('Autre dialogue'),stats(14,4,2),group(grade('botela','botella','Coquille'),grade('me','le')),d('uAnchor',input('Ayer salimos temprano.'),toast()),d('uSpacer'),nextButton('Continuer',true)],'Une seule décision compacte par écart. Le délai automatique ne se lance pas pendant une correction en cours.')
 add(7,'Groupe et danse',[label('Deux musiciens · solo'),band(2),label('Trois musiciens · duo'),band(3),label('Finale · groupe complet'),band(4,true)],'Conserver les couches sonores, le rythme des arrivées et les poses de fin. Cette référence utilise les fichiers de l’application existante.')
 const list=[['info','Information'],['formats','Autres formats'],['browse','Parcourir'],['gear','Options locales'],['pace','Nouveaux mots'],['compare','Terminaisons'],['rule','Règle'],['ignore','Ne pas compter'],['stop','Arrêter l’écoute'],['find','Trouve l’objet']]
 add(8,'Signes complémentaires',[d('iList4',...list.map(([k,t])=>flex(icon(k),small(t)))),label('En contexte'),defaultAction('','Réviser'),progress(2,3,'×1,75'),rule('Une règle courte','La flèche ouvre les exemples.'),small('Les planches I1 à I3 conservent les autres signes du système.')],'Le réglage local est un engrenage. Les curseurs ouvrent les réglages généraux. Le microphone barré désactive la capture partout.')
 add(9,'Découverte et transfert',[
 label('Ligne commune'),discovery([['la meta','la ligne d’arrivée'],['beber','boire','–er',false,true],['tener','avoir','–er',true,true]]),
 label('Une étape à la fois'),lessonProgress(2,3,'Appliquer les terminaisons'),
 label('Correction avant validation'),editable('Nosotros','abrigo','la puerta.','editing'),
 d('flex wrap',exceptional('Irrégulier'),exceptional('tienes'),small('Référence seulement'))],
 'Même ligne de découverte pour chaque sens. Les verbes ajoutent leurs données et leur table. Le violet reste réservé aux irrégularités en consultation.')
}
