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
export const defaultSections=sections.slice(0,4).map(s=>s.id);
