// Small controlled vocabulary for the offline reader. Roles and same-sense
// regional equivalents were selected here explicitly. No inferred credits.
const verbs={wear:['poner','mettre',true],carry:['llevar','emporter'],ride:['tomar','prendre'],
  drink:['tomar','prendre'],eat:['comer','manger'],visit:['visitar','visiter'],talk:['hablar con','parler avec'],
  photograph:['fotografiar','photographier'],read:['leer','lire'],consult:['consultar','consulter']}
const rows=[
  ['Tenues','las botas','les bottes','f','wear carry'],
  ['Météo','el paraguas','le parapluie','m','carry'],
  ['Voyage','la mochila','le sac à dos','m','carry','el morral'],
  ['Sport','las medias','les chaussettes','f','wear carry','los calcetines'],
  ['Sport','los zapatos','les chaussures','f','wear carry'],
  ['Tenues','los pantalones','le pantalon','m','wear carry'],
  ['Tenues','la chaqueta','la veste','f','wear carry'],
  ['Musique','la guitarra','la guitare','f','carry'],
  ['École','el cuaderno','le cahier','m','carry'],
  ['Photo','la cámara','l’appareil photo','m','carry',null,['photograph']],
  ['Trajets','el bus','le bus','m','ride','el autobús'],
  ['Trajets','la bicicleta','le vélo','m','ride'],
  ['Trajets','el tren','le train','m','ride'],
  ['Nature','el volcán','le volcan','m','photograph'],
  ['Nature','las montañas','les montagnes','f','photograph'],
  ['Animaux','los tucanes','les toucans','m','photograph'],
  ['Ville','el museo','le musée','m','visit photograph'],
  ['Ville','la catedral','la cathédrale','f','visit photograph'],
  ['Culture','la exposición','l’exposition','f','visit photograph'],
  ['Lecture','el libro','le livre','m','read carry'],
  ['Lecture','la revista','la revue','f','read carry'],
  ['Orientation','el mapa','la carte','f','consult carry'],
  ['Orientation','la guía','le guide de voyage','m','consult carry'],
  ['Personnes','la guía','la guide','f','talk'],
  ['Personnes','el entrenador','l’entraîneur','m','talk'],
  ['Personnes','la directora','la directrice','f','talk'],
  ['Repas','la sopa','la soupe','f','eat'],
  ['Repas','las arepas','les arepas','f','eat'],
  ['Fruits','la manzana','la pomme','f','eat'],
  ['Fruits','las uvas','les raisins','m','eat'],
  ['Boissons','el jugo','le jus','m','drink','el zumo'],
  ['Boissons','el café','le café','m','drink']
]
export const pack=rows.map(([topic,es,fr,fg,roles,alias,enables])=>{
  const key=JSON.stringify([es,fr]), actions={}
  for(const role of roles.split(' ')) actions[role]={verb:verbs[role]}
  return {key,es,fr,enables,gender:{fr:fg},topics:[topic],actions,reviewed:true,
    visual:!!(actions.wear||actions.carry||actions.ride||topic==='Fruits'),
    aliases:alias?[{es:alias,reviewed:true,forKey:key}]:[]}
})
