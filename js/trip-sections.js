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
