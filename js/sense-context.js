// Match the local construction, never the first meaning in a search result.
// These are reviewed Spanish cues. An unknown occurrence can offer translations
// but cannot award practice evidence. The card may exist only in Mon carnet.
import { keyFor } from './stars.js';

const cues=new Map([
  ['tenis',[
    {es:'los tenis',fr:'les chaussures de sport',aliases:['baskets','les baskets','chaussures de sport'],
      left:/(?:^|[ ¿¡])(?:los|unos|mis|tus|sus|estos|esos|aquellos|par de|llevo|lleva|llevas|uso|usa|usas)$/,
      right:/^(?:para correr|deportivos|nuevos|blancos|negros|rojos|azules)\b/u},
    {es:'el tenis',fr:'le tennis',
      left:/(?:^|[ ¿¡])(?:el|al|del|jugar|juego|juegas|juega|jugamos|juegan|jugué|practico|practicar|(?:raqueta|pelota|cancha|pista|clase|partido|torneo|jugador|jugadora) de)$/}
  ]],
  ['señal',[
    {fr:'le panneau indicateur',right:/^(?:amarilla|de tráfico|de tránsito|de la carretera)\b/u},
    {fr:'le signal du réseau',right:/^(?:de internet|del wifi|de la red|del celular|es muy débil)\b/u}
  ]],
  ['boleto',[
    {fr:'le billet de bus',right:/^(?:del bus|de autobús|para el bus)\b/u},
    // An admission ticket is a valid reply but the transport card stays unseen.
    {fr:'le billet d’entrée',right:/^para (?:el museo|la visita)\b/u}
  ]],
  ['mango',[
    {fr:'une mangue',left:/(?:^| )(?:jugo de|zumo de|helado de|batido de|pulpa de|comí (?:un|el)|como (?:un|el)|(?:quiero|prefiero) un)$/,right:/^(?:maduro|dulce|jugoso|picado|en trozos)\b/},
    {fr:'un manguier',left:/(?:^| )(?:planté|plantar|sembré) (?:el|un)$/,right:/^(?:da (?:frutos?|sombra)|está en flor|del jardín|crece)\b/},
    {fr:'le manche (d’un outil)',aliases:['manche'],right:/^(?:de (?:la|una) (?:sartén|olla|escoba|herramienta|raqueta)|del (?:cuchillo|martillo|cepillo)|de un (?:cuchillo|martillo)|de madera)\b/u},
  ]],
  ['muñeca',[
    {fr:'le poignet',left:/(?:^| )(?:duele|torcí|lastimé|doblé|lesioné|rompí|dolor en|reloj en|pulsera en) (?:la|mi|tu|su)$/,right:/^(?:izquierda|derecha|hinchada|lesionada)\b/},
    {fr:'une poupée',left:/(?:^| )(?:jugar|juega|juego|juegan|jugaba) con (?:la|una|mi|tu|su)$/,right:/^de (?:trapo|juguete|porcelana|plástico)\b/u},
  ]]
]);
const gloss=fr=>fr.trim().normalize().toLowerCase().replaceAll("'","’").replace(/^(?:(?:le|la|un|une) |l’)/,'');
const equivalent=(sense,card)=>gloss(card.fr)===gloss(sense.fr) || sense.aliases?.includes(gloss(card.fr));

export function nounReading(key,before,after,catalog,personal){
  const senses=cues.get(key);
  if(!senses)return;
  const choices=[...(catalog.get(key) || []),...(personal?.get(key) || [])];
  const hits=senses.filter(s=>s.right?.test(after) || s.left?.test(before));
  const hint={es:key,pos:'Nom'};
  if(hits.length!==1){
    const other=choices.filter(c=>!senses.some(s=>equivalent(s,c))).map(c=>'Mon carnet · '+c.fr);
    return {hint,readings:[...new Set([...senses.map(s=>s.fr),...other])]};
  }
  const [sense]=hits;
  const matches=choices.filter(c=>equivalent(sense,c));
  const [first]=matches;
  // Personal copies of the same catalog card share one identity. Two
  // independent personal records cannot be disambiguated by a French alias.
  const card=matches.every(c=>keyFor(c)===keyFor(first)) ? first : undefined;
  return {hint:{...hint,es:sense.es || key,fr:sense.fr},readings:[sense.fr],card};
}
