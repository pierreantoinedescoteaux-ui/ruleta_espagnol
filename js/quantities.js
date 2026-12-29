// C01. A quantity's examples travel with its exact meaning into every list.
// Frames with plural count nouns only receive numbers which need no apocope.
const basics = [
  ['dos','deux','two'],['tres','trois','three'],['cuatro','quatre','four'],
  ['cinco','cinq','five'],['seis','six','six'],['siete','sept','seven'],
  ['ocho','huit','eight'],['nueve','neuf','nine'],['diez','dix','ten'],
];
const teens = [
  ['once','onze','eleven'],['doce','douze','twelve'],['trece','treize','thirteen'],
  ['catorce','quatorze','fourteen'],['quince','quinze','fifteen'],['dieciséis','seize','sixteen'],
  ['diecisiete','dix-sept','seventeen'],['dieciocho','dix-huit','eighteen'],
  ['diecinueve','dix-neuf','nineteen'],['veinte','vingt','twenty'],
  ['veintidós','vingt-deux','twenty-two'],['veintitrés','vingt-trois','twenty-three'],
  ['veintiséis','vingt-six','twenty-six'],
];
const tens = [
  ['treinta','trente','thirty'],['cuarenta','quarante','forty'],['cincuenta','cinquante','fifty'],
  ['sesenta','soixante','sixty'],['setenta','soixante-dix','seventy'],
  ['ochenta','quatre-vingts','eighty'],['noventa','quatre-vingt-dix','ninety'],
];
function counts(numbers,frames,tip) {
  return numbers.map(([es,fr,en],i)=>{
    const lines=frames.map((_,j)=>{
      const [a,b]=frames[(i+j)%frames.length];
      return [a.replace('@',es),b.replace('@',fr)];
    });
    return [es,fr,en,...lines[0],...lines[1],tip,...lines.slice(2)];
  });
}

const groups = {
  'Compter de 0 à 10': [
    ['cero','zéro','zero','Mi número termina en cero.','Mon numéro finit par zéro.',
      'Vamos a empezar de cero.','On va repartir de zéro.','« De cero » signifie aussi « à partir de rien ».'],
    ['uno','un','one','¿Quieres uno?','Tu en veux un ?','Solo me queda uno.','Il ne m’en reste qu’un.',
      'Pour compter, dis « uno ». Devant un nom, dis « un café » ou « una serie ».'],
    ...counts(basics,[
      ['¿Hacemos @ series?', 'On fait @ séries ?'],
      ['Una mesa para @, por favor.', 'Une table pour @, s’il vous plaît.'],
      ['Nos faltan @ cuadras.', 'Il nous reste @ pâtés de maisons à parcourir.'],
      ['Pedimos @ tintos.', 'On commande @ cafés noirs.'],
    ],'De deux à dix, le nombre reste le même au masculin et au féminin. Compare « dos tintos » et « dos series ».'),
  ],
  'De 11 à 29': [
    ...counts(teens,[
      ['¿Puedes hacer @ repeticiones?', 'Tu peux faire @ répétitions ?'],
      ['El bus tarda @ minutos.', 'Le bus prend @ minutes.'],
      ['Somos @ en el grupo.', 'On est @ dans le groupe.'],
      ['Hoy corrí @ kilómetros.', 'Aujourd’hui, j’ai couru @ kilomètres.'],
    ],'De seize à vingt-neuf, écris le nombre en un seul mot. Garde les accents de « dieciséis », « veintidós », « veintitrés » et « veintiséis ».'),
    ['veintiuno','vingt et un','twenty-one','¿Cuántos somos? Somos veintiuno.','On est combien ? On est vingt et un.',
      'Mi hermana cumple veintiuno hoy.','Ma sœur fête ses vingt et un ans aujourd’hui.',
      'Devant un nom, compare « veintiún minutos » et « veintiuna personas ».'],
  ],
  'Dizaines et centaines': [
    ...counts(tens,[
      ['La clase dura @ minutos.', 'Le cours dure @ minutes.'],
      ['La sala tiene @ sillas.', 'La salle a @ chaises.'],
      ['Descanso @ segundos entre series.', 'Je me repose @ secondes entre les séries.'],
      ['Nos quedan @ kilómetros en bus.', 'Il nous reste @ kilomètres en bus.'],
    ],'À partir de trente, ajoute « y » entre la dizaine et les unités. « Treinta y dos » signifie trente-deux.'),
    ['treinta y cinco','trente-cinq','thirty-five','Tengo treinta y cinco años.','J’ai trente-cinq ans.',
      'Llegan treinta y cinco personas.','Trente-cinq personnes arrivent.','Pour dire ton âge, utilise « tener » et termine par « años ».'],
    ['cien','cent','one hundred','Faltan cien metros.','Il reste cent mètres.',
      '¿Hay cien personas?','Il y a cent personnes ?','Pour cent tout rond, dis « cien ». Pour cent deux, dis « ciento dos ».'],
    ['ciento veinte','cent vingt','one hundred twenty','Pedaleamos ciento veinte kilómetros.','On a parcouru cent vingt kilomètres à vélo.',
      'Hay ciento veinte entradas.','Il y a cent vingt billets.','Pas de « y » entre « ciento » et « veinte ».'],
  ],
  'Prix en pesos': [
    ['mil','mille','one thousand','Me faltan mil pesos.','Il me manque mille pesos.',
      '¿Tienes cambio de mil?','Tu as la monnaie sur mille pesos ?','Mille se dit « mil », sans « un » devant.'],
    ['dos mil','deux mille','two thousand','El pan cuesta dos mil pesos.','Le pain coûte deux mille pesos.',
      'Te debo dos mil pesos.','Je te dois deux mille pesos.','« Mil » est invariable dans « dos mil », « tres mil », etc.'],
    ['cinco mil','cinq mille','five thousand','¿Me prestas cinco mil pesos?','Tu me prêtes cinq mille pesos ?',
      'El tinto vale cinco mil pesos.','Le café noir coûte cinq mille pesos.','En Colombie, « ¿Cuánto vale? » demande le prix.'],
    ['diez mil','dix mille','ten thousand','Pago con un billete de diez mil.','Je paie avec un billet de dix mille pesos.',
      'La entrada cuesta diez mil pesos.','L’entrée coûte dix mille pesos.','On peut omettre « pesos » quand la monnaie est évidente.'],
    ['veinte mil','vingt mille','twenty thousand','Son veinte mil pesos en total.','Ça fait vingt mille pesos en tout.',
      '¿Tienes un billete de veinte mil?','Tu as un billet de vingt mille pesos ?','Pour annoncer un total au pluriel, dis « son » + montant.'],
  ],
  'Portions et quantités': [
    ['un par de','une paire de','a pair of','Necesito un par de tenis.','Il me faut une paire de chaussures de sport.',
      '¿Tienes un par de guantes?','Tu as une paire de gants ?','En Colombie, « los tenis » désigne des chaussures de sport.'],
    ['la mitad de','la moitié de','half of','¿Quieres la mitad de mi arepa?','Tu veux la moitié de mon arepa ?',
      'Ya hice la mitad de las series.','J’ai déjà fait la moitié des séries.','Garde « de » devant le tout que tu partages.'],
    ['medio kilo','un demi-kilo','half a kilo','Quiero medio kilo de café.','Je voudrais un demi-kilo de café.',
      '¿Cuánto cuesta medio kilo?','Combien coûte un demi-kilo ?','« Medio » s’accorde avec le nom. Compare « medio kilo » et « media hora ».'],
    ['un poco de','un peu de','a little','¿Me das un poco de agua?','Tu me donnes un peu d’eau ?',
      'Necesito un poco de tiempo.','J’ai besoin d’un peu de temps.','Utilise « un poco de » pour une petite quantité.'],
    ['una más','une de plus','one more (feminine)','¿Hacemos una más?','On en fait une de plus ?',
      'Me llevo una más.','J’en prends une de plus.','« Una más » peut reprendre « una serie » ou « una arepa ». Pour « un tinto », dis « uno más ».'],
    ['cuántas','combien de (féminin pluriel)','how many (feminine)','¿Cuántas series te faltan?','Combien de séries te reste-t-il ?',
      '¿Cuántas personas vienen?','Combien de personnes viennent ?','« Cuántas » va directement devant le nom féminin pluriel.'],
    ['cuántos','combien de (masculin pluriel)','how many (masculine)','¿Cuántos tintos pedimos?','On commande combien de cafés noirs ?',
      '¿Cuántos kilómetros corriste?','Combien de kilomètres as-tu couru ?','Pour un nom masculin pluriel, utilise « cuántos » sans « de » devant le nom.'],
  ],
};
export const quantityFamilies=Object.fromEntries(Object.entries(groups).map(([name,rows])=>
  [name,rows.map(([es])=>es).join('|')]));

export const quantityTopic={
  title:'Nombres et quantités',
  intro:'Compte les séries, commande pour le groupe et paie en pesos.',
  relatedCategories:['Entraînement','Boissons','Paiement'],
  starters:['uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','cero',
    'cuántas','cuántos','una más','un poco de','quince','veinte','mil','cinco mil','diez mil'],
  items:Object.entries(groups).flatMap(([category,rows])=>rows.map(([es,fr,en,example,translation,es2,fr2,tip,...others])=>({
    es,fr,en,example,translation,tip,
    pos:category==='Portions et quantités'?'Expression':'Numéral',
    moreExamples:[[es2,fr2],...others],
  }))),
};

// Restrict digit transcripts to supported cards and their observed numbers.
// No guessing at decimals or ordinals. Apocope is limited to the two
// reviewed masculine measures, and still requires a complete target match.
const numerals = new Map([
  [0,'cero'],[1,'uno'],...basics.map(([word],i)=>[i+2,word]),
  ...teens.slice(0,10).map(([word],i)=>[i+11,word]),
  [21,'veintiuno'],[22,'veintidós'],[23,'veintitrés'],[26,'veintiséis'],
  ...tens.map(([word],i)=>[30+i*10,word]),[35,'treinta y cinco'],
  [100,'cien'],[120,'ciento veinte'],[1000,'mil'],[2000,'dos mil'],
  [5000,'cinco mil'],[10000,'diez mil'],[20000,'veinte mil'],
]);
export function spokenNumber(text,targets) {
  if(!targets?.length || !/\d/.test(text) || /[+%\-−]|\d,\d|\d\.\d(?!\d\d\b)/.test(text))return text;
  const expanded=text.replace(/(?<![\p{L}\d])(?:[1-9]\d?[. ]000|[1-9]\d*|0)(?![\p{L}\d])/gu,
    (digits,offset)=>digits==='1' && /^ (kilómetro|minuto)\b/iu.test(text.slice(offset+1))
      ? 'un' : numerals.get(Number(digits.replace(/[. ]/g,''))) || digits);
  const clean=s=>s.normalize('NFC').toLowerCase().replace(/[¿?¡!.,]/g,'').trim();
  if(targets.some(target=>clean(target)===clean(expanded)))return expanded;
  // A phone may return « Son los 3 y cuarto ». Spell out a *matching*
  // number without fixing the learner’s actual mistake. Never substitute
  // the target number, infer a currency or reinterpret a timestamp.
  if(!/^[\p{L}\p{M}\d\s¿?¡!.,]+$/u.test(text) || /\d/u.test(expanded))return text;
  const source=clean(text).split(/\s+/u);
  const said=clean(expanded).split(/\s+/u);
  if(source.length!==said.length)return text;
  for(const target of targets){
    const model=clean(target).split(/\s+/u);
    if(model.length!==said.length || model.length<3)continue;
    const differences=said.filter((s,i)=>s!==model[i]);
    if(differences.length!==1)continue;
    if(source.every((s,i)=>s===said[i] || said[i]===model[i]))return expanded;
  }
  return text;
}

// A reviewed slot. Count exercise sets with ordinary plural forms only.
// Link the original number sense to a full phrase, as for un vaso de agua.
const sets=basics.slice(0,4).map(([es,fr])=>[es,fr]);
export const setsRole={
  terms:sets,
  surface:Object.fromEntries(sets.map(([es,fr])=>[es,[es+' series',fr+' séries']])),
  actions:[['hacer','faire'],['completar','terminer']],
  outing:['entrenar','s’entraîner'],
  place:['en el gimnasio','à la salle'],
  alternative:['en el parque','au parc'],
  blocked:['El gimnasio está cerrado.','La salle est fermée.'],
  reason:[
    ['Quiero entrenar un poco más.','Je veux m’entraîner un peu plus.','¡Qué energía!','Quelle énergie !'],
    ['Es parte de mi rutina.','Ça fait partie de ma routine.','Yo también tengo una rutina.','Moi aussi, j’ai une routine.'],
  ],
  side:'body',
  conflict:['A esa hora tengo clase.','J’ai cours à cette heure-là.'],
  formal:['¿Cuántas series hace normalmente?','Combien de séries faites-vous d’habitude ?'],
  question:['¿Cuántas series haces normalmente?','Combien de séries fais-tu d’habitude ?','Normalmente hago tres.','D’habitude, j’en fais trois.'],
};
