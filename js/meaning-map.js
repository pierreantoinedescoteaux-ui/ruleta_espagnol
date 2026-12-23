// Reviewed Spanish–French meanings from the course. An extra category
// connects words across lessons without changing the primary study path.
import { synonymGroupOf } from './phrase-variants.js';

const nouns=new Map();
const termKey=(es,fr)=>JSON.stringify([es,fr]);
function assign(category,terms,concept){
  for(const [es,fr] of terms){
    const key=termKey(es,fr);
    if(nouns.has(key))throw Error('Duplicate classification '+key);
    nouns.set(key,{category,concept});
  }
}

assign('Sacs',[
  ['el bolso','le sac à main'],['la bolsa','le sac de courses'],['el maletín','la mallette'],
]);
assign('Moyens de transport',[
  ['el avión','l’avion'],['el taxi','le taxi'],['la bicicleta','le vélo'],
  ['la ambulancia','l’ambulance'],['el barco','le bateau'],['la moto','la moto'],
]);
assign('Aliments',[
  ['el pan','le pain'],['el queso','le fromage'],['un cruasán','un croissant'],
  ['la carne','la viande'],['el plátano','la banane plantain'],['la mantequilla','le beurre'],
  ['la pasta','les pâtes'],['el yogur','le yaourt'],['la carne de ternera','la viande de veau'],
  ['el jamón','le jambon'],['la torta','le gâteau'],
]);
assign('Anatomie',[
  ['la pierna','la jambe'],['el tobillo','la cheville'],['el hombro','l’épaule'],
  ['la muñeca','le poignet'],['la cadera','la hanche'],['el estómago','l’estomac'],
  ['la muela','la molaire'],['el oído','l’oreille (organe de l’audition)'],['la mano','la main'],
  ['el codo','le coude'],['la rodilla','le genou'],['la garganta','la gorge'],
]);
assign('Faune',[
  ['el colibrí','le colibri'],['el tucán','le toucan'],['el cóndor','le condor'],
  ['el mono','le singe'],['el perezoso','le paresseux'],['el jaguar','le jaguar'],
  ['el animal','l’animal'],['el perro','le chien'],['el pájaro','l’oiseau'],
  ['la araña','l’araignée'],['la mosca','la mouche'],['el mosquito','le moustique'],
  ['el pez','le poisson (animal vivant)'],['la abeja','l’abeille'],
]);
assign('Vêtements',[
  ['la gorra','la casquette'],['el uniforme','l’uniforme'],['la corbata','la cravate'],
  ['el traje','le costume'],['la blusa','le chemisier'],['la bufanda','l’écharpe'],
  ['el pijama','le pyjama'],['el calzoncillo','le slip'],['el sujetador','le soutien-gorge (Espagne)'],
  ['el bañador','le maillot de bain (Espagne)'],['el biquini','le bikini'],['los pantalones','le pantalon'],
  ['la camisa','la chemise'],['la camiseta','le tee-shirt'],['el abrigo','le manteau'],
  ['la chaqueta','la veste'],['el vestido','la robe'],['la ropa','les vêtements'],
]);
assign('Mobilier',[
  ['la cama','le lit'],['el sofá','le canapé'],['el sillón','le fauteuil'],
  ['el escritorio','le bureau (meuble)'],['el mostrador','le comptoir'],
]);
assign('Paiement',[
  ['la moneda','la pièce de monnaie'],['la tarjeta','la carte de paiement'],['la tarjeta de crédito','la carte de crédit'],
  ['la tarjeta de débito','la carte de débit'],
]);
assign('Objets personnels',[
  ['el estuche','l’étui'],['el llavero','le porte-clés'],['el documento de identidad','la pièce d’identité'],
]);
assign('Accessoires numériques',[
  ['la pantalla','l’écran'],['el enchufe','la prise électrique'],
  ['el cable','le câble'],
]);
assign('Connexion',[
  ['la conexión','la connexion'],['el módem','le modem'],['la red','le réseau'],
  ['la señal','le signal du réseau'],
]);
assign('Billetterie',[
  ['la taquilla','le guichet de vente'],['el billete de ida','le billet aller simple (Espagne)'],['el billete de ida y vuelta','le billet aller-retour (Espagne)'],
  ['el billete de tren','le billet de train (Espagne)'],['la entrada','le billet d’entrée'],
]);
assign('Boissons',[['el jugo','le jus de fruits'],['el jugo','le jus'],['el jugo de frutas','le jus multifruits (Colombie)']]);
assign('Jouets',[['la muñeca','la poupée']]);
assign('Signalisation',[['la señal','le panneau indicateur']]);
assign('Au menu',[['la entrada','l’entrée (premier plat)']]);

// A practice pair is valid in this particular sense. This never adds
// automatic answers to region-specific French prompts.
assign('Moyens de transport',[['el bus','le bus'],['el autobús','l’autobus (forme longue)']],'bus');
assign('Moyens de transport',[['el coche','la voiture (terme courant en Espagne)'],['el carro','la voiture']],'car');
assign('Stationnement',[['el aparcamiento','le parking (terme courant en Espagne)'],['el parqueadero','le stationnement (lieu, en Colombie)']],'parking');
assign('Appareils',[['el celular','le téléphone portable'],['el móvil','le portable']],'phone');
assign('Appareils',[['el computador','l’ordinateur'],['el ordenador','l’ordinateur (en Espagne)']],'computer');
assign('Appareils',[['el portátil','l’ordinateur portable'],['el ordenador portátil','l’ordinateur portable (Espagne)']],'laptop');
assign('Appareils',[['la televisión','la télévision'],['la tele','la télé']],'tv');
assign('Images',[['la foto','la photo'],['la fotografía','la photographie']],'photo');
assign('Au restaurant',[['el mesero','le serveur (Colombie)'],['el camarero','le serveur (Espagne)']],'waiter');
assign('Boissons',[['el jugo de tomate','le jus de tomate (Colombie)'],['el zumo de tomate','le jus de tomate (Espagne)']],'juice');
assign('Lieux de visite',[['el zoológico','le zoo'],['el zoo','le zoo (forme courte)']],'zoo');
assign('Vêtements',[['los jeans','le jean (Colombie)'],['los vaqueros','le jean (Espagne)']],'jeans');

// Regional, register and construction notes. Only concepts with a reviewed
// two-way prompt may become a Spanish production exercise.
export const usageNotes=Object.freeze({
  backpack:'En Colombie, morral est courant pour un sac à dos. Mochila se dit aussi.',
  wallet:'Pour un portefeuille, billetera est courant en Colombie. Cartera peut aussi désigner un sac à main.',
  password:'Pour le Wi-Fi, clave et contraseña conviennent. La clé d’une porte se dit llave.',
  transport:'Pour le bus, pasaje peut aussi désigner le prix du trajet. Boleto désigne ici le titre de transport.',
  visitRoute:'Pour une visite, recorrido souligne le trajet et itinerario les étapes prévues.',
  walking:'À pied, caminar et andar conviennent. Pour un appareil qui marche, dis funcionar.',
  understanding:'Pour dire « comprendre une idée », entender et comprender conviennent.',
  response:'Pour répondre à une question, tu peux employer les deux verbes.',
  beauty:'Pour dire « joli », les deux conviennent. Lindo est fréquent en Amérique latine.',
  bus:'Bus est courant en Colombie. Autobús est la forme longue.',
  car:'On dit souvent carro en Colombie et coche en Espagne.',
  parking:'Pour le lieu où on se gare, parqueadero est courant en Colombie et aparcamiento en Espagne.',
  phone:'On dit souvent celular en Colombie et móvil en Espagne.',
  computer:'Computador est courant en Colombie et ordenador en Espagne.',
  laptop:'Pour un ordinateur portable, portátil suffit souvent dans la conversation.',
  tv:'Tele est une forme familière de televisión.',
  photo:'Foto est la forme courte de fotografía. Les deux mots sont féminins.',
  waiter:'Au restaurant, mesero est courant en Colombie et camarero en Espagne.',
  juice:'Pour un jus de fruits, on emploie souvent jugo en Colombie et zumo en Espagne.',
  zoo:'Zoo est la forme courte de zoológico.',
  jeans:'Pour un jean, on dit souvent jeans en Colombie et vaqueros en Espagne.'
});
const categories={
  backpack:'Sacs',wallet:'Objets personnels',physicalKey:'Objets personnels',transport:'Billetterie',
  money:'Paiement',password:'Connexion',visitRoute:'Lieux de visite'
};
// Productive category rules use anchored clues in both languages.
// A drink can share a shelf without becoming a synonym for another flavour.
function family(es,fr){
  if(/^(?:el|un) (?:jugo|zumo) de [a-záéíóúüñ]+$/u.test(es) &&
     /^(?:le|un) jus (?:de |d[’'])/u.test(fr))return 'Boissons';
  if(/^la ropa de /u.test(es) && /^les vêtements /u.test(fr))return 'Vêtements';
  if(/^la estación de /u.test(es) && /^(?:la gare|la station) /u.test(fr))return 'Gares et stations';
}
export function classify(card,pos){
  const term=pos==='Nom' && nouns.get(termKey(card.es,card.fr));
  const group=synonymGroupOf(card);
  const expected=({walking:'Verbe',working:'Verbe',understanding:'Verbe',inclusion:'Verbe',
    response:'Verbe',replacement:'Verbe',flight:'Verbe',theft:'Verbe',beauty:'Adjectif',complaint:'Expression'})[group] || 'Nom';
  const concept=term?.concept || (pos===expected && group);
  const field=term?.category || categories[concept] || (['Nom','Expression'].includes(pos) && family(card.es,card.fr));
  return {...(concept && {concept}),...(field && {field})};
}
