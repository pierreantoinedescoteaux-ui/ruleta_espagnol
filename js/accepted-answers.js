// Reviewed for production, not just related in a dictionary. Each row is
// one sense. Repeating a spelling never joins rows. The first column is a
// closed set of French cues, including any requested qualifier.
const nouns=[
  ['le bus|l’autobus','el bus','el autobús'],
  ['la voiture|l’automobile','el carro','el coche','el automóvil','el auto'],
  ['la moto|la motocyclette','la moto','la motocicleta'],
  ['le vélo|la bicyclette','la bicicleta','la bici'],
  ['le parking|le stationnement (lieu)','el parqueadero','el aparcamiento','el estacionamiento'],
  ['la valise','la maleta','la valija'],
  ['le téléphone portable|le portable|le téléphone mobile','el celular','el móvil','el teléfono móvil','el teléfono celular'],
  ['l’ordinateur','el computador','el ordenador','la computadora'],
  ['l’ordinateur portable','el portátil','el ordenador portátil','el computador portátil','la computadora portátil','la laptop'],
  ['le fichier','el archivo','el fichero'],
  ['la télévision|la télé','la televisión','la tele'],
  ['la photo|la photographie','la foto','la fotografía'],
  ['le zoo','el zoológico','el zoo'],
  ['le jus|le jus de fruits','el jugo','el zumo'],
  ['le sandwich','el sándwich','el emparedado'],
  ['le chou','la col','el repollo'],
  ['la carte des plats','la carta','el menú'],
  ['la pomme de terre','la papa','la patata'],
  ['les lunettes','las gafas','los anteojos','los lentes'],
  ['le jean','los jeans','los vaqueros'],
  ['les chaussettes','los calcetines','las medias'],
  ['le tee-shirt|le t-shirt','la camiseta','la playera'],
  ['le soutien-gorge','el sujetador','el sostén','el brasier'],
  ['le bikini','el biquini','el bikini'],
  ['le sweat-shirt','la sudadera','el buzo'],
  ['le tapis de course','la caminadora','la cinta de correr','la cinta para correr'],
  ['le sommet de la montagne','la cumbre','la cima'],
  ['le menton','el mentón','la barbilla'],
  ['le visage','la cara','el rostro'],
  ['la molaire','la muela','el molar'],
  ['les cheveux|la chevelure','el pelo','el cabello'],
  ['le médicament','el medicamento','la medicina','el fármaco'],
  ['le médecin','el médico','el doctor'],
  ['la grippe','la gripe','la gripa'],
  ['le dentifrice','la pasta de dientes','la crema dental','la pasta dental','el dentífrico'],
  ['l’âne','el burro','el asno'],
  ['la ceinture de sécurité','el cinturón de seguridad','el cinto de seguridad'],
  ['la langue parlée','el idioma','la lengua'],
  ['la langue officielle','el idioma oficial','la lengua oficial'],
  ['le cadeau','el regalo','el obsequio'],
  ['le salaire','el sueldo','el salario'],
  ['la pause','el descanso','la pausa'],
  ['le propriétaire','el propietario','el dueño'],
  ['le stylo','el bolígrafo','el esfero','la lapicera'],
  ['la gomme','la goma','el borrador','la goma de borrar'],
  ['les devoirs','los deberes','las tareas'],
  ['le CV|le curriculum vitæ|le curriculum vitae','el currículum','la hoja de vida','el currículo'],
  ['la société (entreprise)|l’entreprise','la empresa','la compañía'],
  ['l’appartement','el apartamento','el departamento','el piso'],
  ['l’étage','el piso','la planta'],
  ['l’ascenseur','el ascensor','el elevador'],
  ['le couloir','el pasillo','el corredor'],
  ['la chambre','la habitación','el cuarto'],
  ['la chambre à coucher','el dormitorio','la alcoba'],
  ['le tableau de classe','la pizarra','el tablero','el pizarrón'],
  ['le salon','la sala','el salón','la sala de estar'],
  ['le réfrigérateur|le frigo','la nevera','el refrigerador','el frigorífico'],
  ['l’évier','el lavaplatos','el fregadero'],
  ['les toilettes','el baño','los baños','el aseo'],
  ['le timbre','el sello','la estampilla','el sello postal'],
  ['le passe-temps','el hobby','el pasatiempo'],
  ['la piscine','la piscina','la alberca'],
  ['l’hôtesse de l’air','la azafata','la auxiliar de vuelo','la aeromoza'],
  ['la victoire','la victoria','el triunfo'],
  ['la gratitude','la gratitud','el agradecimiento']
];

const words=[
  ['commencer','empezar','comenzar'],
  ['terminer|finir','terminar','acabar','finalizar'],
  ['réparer','arreglar','reparar'],
  ['danser','bailar','danzar'],
  ['descendre','bajar','descender'],
  ['monter','subir','ascender'],
  ['conduire','manejar','conducir'],
  ['utiliser','usar','utilizar'],
  ['envoyer','enviar','mandar'],
  ['boire','beber','tomar'],
  ['aider','ayudar','auxiliar'],
  ['revenir|rentrer','volver','regresar'],
  ['goûter','probar','degustar'],
  ['réussir un examen','aprobar','pasar un examen'],
  ['se doucher|prendre une douche','ducharse','tomar una ducha','darse una ducha'],
  ['prendre un bain','bañarse','tomar un baño','darse un baño'],
  ['s’entraîner','entrenar','entrenarse'],
  ['ralentir','desacelerar','reducir la velocidad','bajar la velocidad'],
  ['faire des étirements','estirar','hacer estiramientos'],
  ['mourir','morir','fallecer'],
  ['détester','odiar','detestar'],
  ['discuter en ligne','chatear','charlar en línea'],
  ['se promener','pasear','dar un paseo'],
  ['rapidement','rápidamente','deprisa','rápido'],
  ['différent','diferente','distinto'],
  ['difficile','difícil','complicado'],
  ['rapide','rápido','veloz'],
  ['délicieux','rico','delicioso'],
  ['fâché','enfadado','enojado'],
  ['orange','anaranjado','naranja'],
  ['rose','rosado','rosa'],
  ['violet','morado','violeta'],
  ['marron','marrón','café'],
  ['enregistrer le fichier','guardar el archivo','guardar el fichero'],
  ['brancher l’ordinateur','conectar el computador','conectar el ordenador','conectar la computadora'],
  ['louer un appartement','alquilar un apartamento','arrendar un apartamento','alquilar un piso','alquilar un departamento'],
  ['chercher un appartement','buscar apartamento','buscar un apartamento','buscar piso','buscar un piso'],
  ['vendre un appartement','vender un apartamento','vender un piso','vender un departamento'],
  ['terminer le livre','acabar el libro','terminar el libro'],
  ['un peu plus vite','un poco más rápido','un poco más deprisa'],
  ['j’aimerais','me gustaría','quisiera']
];

const norm=s=>s.normalize('NFC').toLowerCase().replaceAll("'",'’').trim();
const article=/^(?:el|la|los|las|un|una|unos|unas) /u;
const frArticle=/^(?:le |la |les |l’|un |une |des )/u;
const lexical=new Map();
function register(es,fr,forms){
  const key=norm(es)+'|'+norm(fr);
  if(lexical.has(key))throw Error('Ambiguous answer rule '+key);
  lexical.set(key,forms);
}
for(const rows of [nouns,words])for(const [cues,...forms] of rows){
  const noun=rows===nouns;
  for(const es of forms){
    const head=es.replace(article,'');
    const alternatives=forms.filter(other=>other!==es);
    for(const fr of cues.split('|')){
      // A bare dictionary head can name a fruit, flower or journal
      // rather than a colour. Only allow the reviewed direction.
      if(['rosa','naranja','café','violeta'].includes(es))continue;
      register(es,fr,alternatives);
      // Bare dictionary entries have no article in either language.
      if(noun)register(head,fr.replace(frArticle,''),alternatives);
    }
  }
}

// Direction matters. Sneakers are a type of shoe. A prompt specifically
// asking for running shoes still requires the running qualifier.
register('el periódico','le journal',['el diario']);
register('tenis','chaussures',['los zapatos']);
register('tenis','les chaussures',['los zapatos']);
register('el idioma','la langue',['la lengua']);
register('los tenis','les chaussures',['los zapatos']);
for(const fr of ['les baskets','les chaussures de sport'])
  register('los tenis',fr,['las zapatillas de deporte','los zapatos deportivos']);
register('los tenis de correr','les chaussures de course',
  ['los tenis para correr','los zapatos de correr','los zapatos para correr','las zapatillas de correr','las zapatillas para correr']);
export function acceptedWords(es,fr){
  if(!es || !fr)return [];
  return lexical.get(norm(es)+'|'+norm(fr)) || [];
}

// Nouns can be recalled without the optional article. Never silently
// replace the wrong determiner or strip one inside a complete sentence.
export function wordAlternatives(es,fr){
  const forms=acceptedWords(es,fr);
  return forms.flatMap(form=>article.test(form)?[form,form.replace(article,'')]:[form]);
}
export function creditForm(card,answer){
  return acceptedWords(card.es,card.fr).find(f=>f===answer || f.replace(article,'')===answer);
}

// Restrict sentence substitutions to the same gender, number and syntactic
// role. Look up the possible rules by Spanish head so a sentence costs a
// single scan even as the list of reviewed senses grows.
const slots=new Map();
function slot(fr,forms,allowed=()=>true){
  for(const form of forms){
    if(!slots.has(form))slots.set(form,[]);
    slots.get(form).push({fr,forms,allowed});
  }
}
const singular=/\b(?:el|la|del|al|un|una|mi|tu|su|este|esta|ese|esa|nuestro|nuestra) $/iu;
const determiner=before=>singular.test(before);
const ride=before=>determiner(before) || /\ben $/iu.test(before);
slot(/\b(?:bus|autobus)\b/u,['bus','autobús'],ride);
slot(/\bvoiture\b/u,['carro','coche','automóvil','auto'],ride);
slot(/\bmoto(?:cyclette)?\b/u,['moto','motocicleta'],ride);
slot(/vélo|bicyclette/u,['bicicleta','bici'],ride);
slot(/\b(?:ordinateur|ordi)\b/u,['computador','ordenador'],determiner);
slot(/(?:téléphone|portable)\b/u,['celular','móvil'],determiner);
slot(/\bfichier\b/u,['archivo','fichero'],determiner);
slot(/\bphoto\b/u,['foto','fotografía'],determiner);
slot(/\b(?:télévision|télé)(?!\p{L})/u,['televisión','tele'],determiner);
slot(/\bzoo\b/u,['zoológico','zoo'],determiner);
slot(/\bjus\b/u,['jugo','zumo'],determiner);
slot(/\bsandwich\b/u,['sándwich','emparedado'],determiner);
slot(/\bvalise\b/u,['maleta','valija'],determiner);
slot(/\b(?:médecin|docteur)\b/u,['médico','doctor'],determiner);
slot(/\bgrippe\b/u,['gripa','gripe'],determiner);
slot(/\bappartement\b/u,['apartamento','departamento','piso'],determiner);
slot(/\bascenseur\b/u,['ascensor','elevador'],determiner);
slot(/\bcouloir\b/u,['pasillo','corredor'],determiner);
slot(/\bsalaire\b/u,['sueldo','salario'],determiner);
slot(/\bstylo\b/u,['bolígrafo','esfero'],determiner);
slot(/\bcadeau\b/u,['regalo','obsequio'],determiner);
slot(/\bpiscine\b/u,['piscina','alberca'],determiner);
slot(/\bjournal\b(?! intime| de bord| personnel)/u,['periódico','diario'],(before,after,word)=>word==='periódico' && determiner(before));
slot(/\bpropriétaire\b/u,['propietario','dueño'],determiner);
slot(/\bserveur\b/u,['mesero','camarero'],determiner);
slot(/\bpomme de terre\b/u,['papa','patata'],determiner);
slot(/\b(?:utiliser|employer)\b/u,['usar','utilizar']);
slot(/\b(?:commencer|débuter)\b/u,['empezar','comenzar']);
slot(/\benvoyer\b/u,['enviar','mandar']);
slot(/\bréparer\b/u,['arreglar','reparar']);
slot(/\brépondre\b/u,['responder','contestar']);
slot(/\b(?:revenir|rentrer)\b/u,['volver','regresar'],(_,after)=>!/^ a \p{L}+(?:ar|er|ir)\b/u.test(after));
slot(/\b(?:reviens|rentres)\b/u,['vuelves','regresas'],(_,after)=>/^ (?:a|de) (?:[A-ZÁÉÍÓÚ]|casa\b)/u.test(after));
slot(/\b(?:reviens|rentre)\b/u,['vuelvo','regreso'],(_,after)=>/^ (?:a|de) (?:[A-ZÁÉÍÓÚ]|casa\b)/u.test(after));

const tokens=/[\p{L}\p{M}\p{N}]+/gu;
const qualifier=/\b(?:colombie|espagne|familier|soutenu|argot|abréviation|forme courte|forme longue|régional|synonyme|aussi appelé|se dit|veut dire|appelle aussi)\b/u;
const shoes=/\bchaussures\b(?! (?:de|pour|à|sport|spécial|d’))/u;
const shoeWord=/(?<!\p{L})(?:los|mis|tus|sus|esos|estos|unos) tenis(?![\p{L}]| (?:de|para) )/iu;
export const shoesNote='Aussi possible · los tenis (les baskets). Zapatos désigne les chaussures en général.';
export function generalShoes(es,fr){
  return shoes.test(norm(fr || '')) && shoeWord.test(es);
}

export function sentenceAlternatives(es,fr){
  const cue=norm(fr);
  if(es.length>500 || qualifier.test(cue) || !/\p{L}+\s+\p{L}+\s+\p{L}/u.test(es))return [];
  const result=[];
  if(generalShoes(es,fr)){
    const replacement=es.replace(shoeWord,v=>v.replace(/tenis/iu,'zapatos'));
    result.push(replacement);
    if(/^Llevo los tenis \p{L}+[.!]?$/iu.test(es)){
      const bare=replacement.replace(/ los zapatos/iu,' zapatos');
      result.push(bare,'Yo '+bare.toLowerCase(),'Yo '+replacement.toLowerCase());
    }
  }
  if(/\bchaussures de course\b/u.test(cue) && /\btenis de correr\b/iu.test(es)){
    for(const form of ['zapatos de correr','zapatos para correr'])
      result.push(es.replace(/\btenis de correr\b/iu,form));
  }
  for(const m of es.matchAll(tokens)){
    const surface=m[0].toLowerCase(), rules=slots.get(surface);
    if(!rules)continue;
    const before=es.slice(0,m.index),after=es.slice(m.index+m[0].length);
    for(const rule of rules){
      if(!rule.fr.test(cue) || !rule.allowed(before,after,surface))continue;
      // Do not swap an explanation or a contrast into the same word twice.
      const rest=(before+' '+after).toLowerCase().match(tokens) || [];
      if(rule.forms.some(f=>rest.includes(f)))continue;
      for(const alt of rule.forms)if(alt!==surface){
        const start=m[0][0]===surface[0]?alt:alt[0].toUpperCase()+alt.slice(1);
        result.push(before+start+after);
      }
    }
  }
  return result;
}
