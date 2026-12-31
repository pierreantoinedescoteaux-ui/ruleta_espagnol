// Sections point to existing objectives. Each has an independently reviewed
// second situation. Keep these IDs stable across changes to the map.
import { competencies } from './competencies.js';
import { applications } from './independent-cases.js';

const variants=new Map(applications.map(t=>[t.goal,t]));
export const sections=[
  ['meet','Faire connaissance','a1-origine a1-proche a1-ami a1-gouts a1-repeter'],
  ['daily','Parler du quotidien','a1-logement a1-journee a1-affaires a1-eau a1-commande a1-aide'],
  ['share','Raconter et échanger','a2-parents a2-vie a2-formation a2-metier a2-portrait'],
  ['adapt','Improviser face à un imprévu','a2-invitation a2-reaction a2-detour a2-echange a2-pharmacie'],
  ['listen','Comprendre à l’oral'],
  ['read','Lire'],
  ['write','Écrire']
].map(([id,title,ids])=>({
  id,title,goals:(ids?ids.split(' ').map(key=>competencies.find(g=>g.id===key)):
    competencies.filter(g=>g.skill===id && variants.has(g.id))).map(first=>({first,other:variants.get(first.id)}))
}));
export const defaultSections=sections.slice(0,5).map(s=>s.id);

// Fold comprehension into relevant situations before raising the band.
// The original IDs and section selections remain valid in older plans.
const sequence=`origine proche famille ami gouts humeur repeter logement journee affaires cles
  eau douleur commande boisson aide parents visite vie quartier formation metier travail portrait
  invitation reaction detour depart echange prix pharmacie`.split(/\s+/);
export function sessionOrder({first}){
  const i=sequence.indexOf(first.id.slice(3));
  return (first.band==='A2'?100:0)+(i===-1?sequence.length:i);
}

// Rehearse a new turn only after the learner has graded the independent
// response. This part has no separate credit and never reveals the recheck.
const extensions={
  meet:'Imagine que la personne te retourne la question. Réponds avec un autre détail, puis pose une question de suivi.',
  daily:'Change un détail de la scène. Rejoue les deux rôles et ajoute une question qui fait avancer la conversation.',
  share:'Ajoute un souvenir précis. Raconte-le autrement, puis demande à ton interlocuteur de raconter le sien.',
  adapt:'Ton premier plan est impossible. Explique le problème autrement, propose une solution et vérifie si elle convient.',
  listen:'Réécoute sans lire. Résume ce qui change en espagnol et demande confirmation à la personne.',
  read:'Cache le texte. Explique à un ami en espagnol le détail utile et ce qu’il devrait faire.',
  write:'Ferme le modèle. Change le destinataire et réécris ton message en adaptant le ton et un détail.'
};
export function extension(task){
  const group=sections.find(s=>s.goals.some(p=>p.first.id===task.id || p.other.id===task.id));
  return extensions[group?.id];
}

// Scheduled tasks assess an independent response. A related map unit is a
// separate place to train, never evidence that the prompt has been passed.
// Bind by stable prompt ID, not by title (some titles are shared). Each
// transfer situation may have a completely different setting.
const supportingUnits={
  'a1-origine':[42], 'a1-proche':[58], 'a1-ami':[50], 'a1-gouts':[54,51],
  'a1-repeter':[59], 'a1-logement':[36,57], 'a1-journee':[40,39],
  'a1-affaires':[60], 'a1-eau':[4,29], 'a1-commande':[14,31], 'a1-aide':[59],
  'a2-parents':[28,51], 'a2-vie':[28,57], 'a2-formation':[39,52],
  'a2-metier':[40], 'a2-portrait':[50], 'a2-invitation':[16,53],
  'a2-reaction':['feel'], 'a2-detour':[33,53], 'a2-echange':[45],
  'a2-pharmacie':[32,37], 'a1-famille':[28], 'a1-douleur':[19],
  'a1-boisson':[31,'coffee'], 'a1-cles':[36,39], 'a1-humeur':['feel'],
  'a2-visite':[28], 'a2-prix':[31,27], 'a2-quartier':[37,36],
  'a2-depart':[15], 'a2-travail':[40], 'a1-catalogue':[44,52],
  'a1-panneau':[15,37], 'a1-cours':[39,53], 'a1-affiche':[47],
  'a1-calme':[39], 'a2-brochure':[46,47], 'a2-menu':[43,36],
  'a2-horaires':[15], 'a2-annonce':[40], 'a2-courrier':[38],
  'a1-inscription':[42], 'a1-hotel':[42], 'a1-profil':[42],
  'a1-carte':[46,47], 'a1-soutien':[38], 'a2-lettre':[55],
  'a2-entrainement':['run',27], 'a2-note':[53,15], 'a2-cinema':[47],
  'a2-merci':['feel',36]
};
export function companionTopic(task){
  if(!task)return;
  const pair=supportingUnits[task.goal || task.id];
  const unit=pair?.[task.goal?1:0] ?? pair?.[0];
  if(unit!=null)return typeof unit==='number'?'theme-'+unit:unit;
}
