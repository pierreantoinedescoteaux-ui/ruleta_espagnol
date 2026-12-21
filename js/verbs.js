// Verb data. Order = rough frequency (most useful first).
// Fields:
//   inf  infinitive          fr   French meaning     cx  complements for example sentences
//   sc   present stem change: 'ie' | 'ue' | 'i' (not in nosotros)
//   yo   irregular present "yo" form
//   pres full present override [yo, tú, él/usted, nosotros, ellos/ustedes]
//   pretS strong preterite stem (endings -e -iste -o -imos -ieron, no accents)
//   pret full preterite override
//   sc3  -ir preterite stem change in él/ellos: 'i' | 'u'
//   fut  irregular future/conditional stem
// Complements must read well with every subject (no adjectives that agree).
export const VERBS = [
  { inf: 'ser', fr: 'être (identité)', pres: ['soy', 'eres', 'es', 'somos', 'son'], pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'], cx: ['de Montreal', 'de Canadá', 'parte del grupo'] },
  { inf: 'estar', fr: 'être (état, lieu)', pres: ['estoy', 'estás', 'está', 'estamos', 'están'], pretS: 'estuv', cx: ['en Medellín', 'en casa', 'en la playa', 'bien'] },
  { inf: 'tener', fr: 'avoir', sc: 'ie', yo: 'tengo', pretS: 'tuv', fut: 'tendr', cx: ['hambre', 'un plan', 'tiempo libre', 'mucha suerte'] },
  { inf: 'hacer', fr: 'faire', yo: 'hago', pret: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicieron'], fut: 'har', cx: ['ejercicio', 'un asado', 'planes', 'la tarea'] },
  { inf: 'ir', fr: 'aller', pres: ['voy', 'vas', 'va', 'vamos', 'van'], pret: ['fui', 'fuiste', 'fue', 'fuimos', 'fueron'], cx: ['a la playa', 'al centro', 'a Cartagena', 'a una fiesta'] },
  { inf: 'poder', fr: 'pouvoir', sc: 'ue', pretS: 'pud', fut: 'podr', cx: ['bailar salsa', 'ayudar', 'venir'] },
  { inf: 'decir', fr: 'dire', sc: 'i', yo: 'digo', pretS: 'dij', fut: 'dir', cx: ['la verdad', 'que sí', 'algo bonito'] },
  { inf: 'querer', fr: 'vouloir', sc: 'ie', pretS: 'quis', fut: 'querr', cx: ['un café', 'bailar', 'viajar más'] },
  { inf: 'saber', fr: 'savoir', yo: 'sé', pretS: 'sup', fut: 'sabr', cx: ['la respuesta', 'nadar', 'dónde está el hotel'] },
  { inf: 'venir', fr: 'venir', sc: 'ie', yo: 'vengo', pretS: 'vin', fut: 'vendr', cx: ['a la fiesta', 'con amigos', 'a Colombia'] },
  { inf: 'dar', fr: 'donner', pres: ['doy', 'das', 'da', 'damos', 'dan'], pret: ['di', 'diste', 'dio', 'dimos', 'dieron'], cx: ['un regalo', 'una vuelta', 'las gracias'] },
  { inf: 'ver', fr: 'voir', pres: ['veo', 'ves', 've', 'vemos', 'ven'], pret: ['vi', 'viste', 'vio', 'vimos', 'vieron'], cx: ['una película', 'el mar', 'a mis amigos'] },
  { inf: 'poner', fr: 'mettre', yo: 'pongo', pretS: 'pus', fut: 'pondr', cx: ['música', 'la mesa', 'el celular aquí'] },
  { inf: 'salir', fr: 'sortir', yo: 'salgo', fut: 'saldr', cx: ['a bailar', 'con amigos', 'del trabajo'] },
  { inf: 'llegar', fr: 'arriver', cx: ['a Bogotá', 'al hotel', 'tarde'] },
  { inf: 'pasar', fr: 'passer', cx: ['por tu casa', 'el día en la playa', 'por el parque'] },
  { inf: 'deber', fr: 'devoir', cx: ['estudiar más', 'pagar la cuenta', 'descansar'] },
  { inf: 'llevar', fr: 'porter, apporter', cx: ['la mochila', 'un regalo', 'el pasaporte'] },
  { inf: 'dejar', fr: 'laisser', cx: ['una propina', 'las llaves', 'la maleta aquí'] },
  { inf: 'hablar', fr: 'parler', cx: ['español', 'con la gente', 'por teléfono'] },
  { inf: 'comer', fr: 'manger', cx: ['arepas', 'bandeja paisa', 'en casa'] },
  { inf: 'vivir', fr: 'vivre', cx: ['en Medellín', 'cerca del mar', 'con amigos'] },
  { inf: 'tomar', fr: 'prendre, boire', cx: ['un tinto', 'el bus', 'agua de panela'] },
  { inf: 'trabajar', fr: 'travailler', cx: ['desde casa', 'mucho', 'en un café'] },
  { inf: 'estudiar', fr: 'étudier', cx: ['español', 'gramática', 'con la app'] },
  { inf: 'bailar', fr: 'danser', cx: ['salsa', 'bachata', 'con mis amigos'] },
  { inf: 'cantar', fr: 'chanter', cx: ['en la ducha', 'una canción', 'karaoke'] },
  { inf: 'comprar', fr: 'acheter', cx: ['frutas', 'un sombrero vueltiao', 'café'] },
  { inf: 'pagar', fr: 'payer', cx: ['la cuenta', 'en efectivo', 'el taxi'] },
  { inf: 'pedir', fr: 'demander, commander', sc: 'i', sc3: 'i', cx: ['la cuenta', 'un jugo', 'ayuda'] },
  { inf: 'buscar', fr: 'chercher', cx: ['un hostal', 'mi pasaporte', 'el baño'] },
  { inf: 'encontrar', fr: 'trouver', sc: 'ue', cx: ['un buen restaurante', 'las llaves', 'un taxi'] },
  { inf: 'pensar', fr: 'penser', sc: 'ie', cx: ['en el viaje', 'mucho', 'en ti'] },
  { inf: 'volver', fr: 'revenir', sc: 'ue', cx: ['a casa', 'al hotel', 'a Colombia'] },
  { inf: 'empezar', fr: 'commencer', sc: 'ie', cx: ['la clase', 'el viaje', 'a entender'] },
  { inf: 'dormir', fr: 'dormir', sc: 'ue', sc3: 'u', cx: ['bien', 'en un hostal', 'en la hamaca'] },
  { inf: 'sentir', fr: 'sentir, ressentir', sc: 'ie', sc3: 'i', cx: ['el calor', 'la música', 'mucho frío'] },
  { inf: 'conocer', fr: 'connaître', yo: 'conozco', cx: ['Cartagena', 'a gente nueva', 'la ciudad'] },
  { inf: 'entender', fr: 'comprendre', sc: 'ie', cx: ['todo', 'la pregunta', 'un poco'] },
  { inf: 'jugar', fr: 'jouer', sc: 'ue', cx: ['fútbol', 'tejo', 'cartas'] },
  { inf: 'viajar', fr: 'voyager', cx: ['por Colombia', 'en bus', 'solo'] },
  { inf: 'llamar', fr: 'appeler', cx: ['a mi mamá', 'un taxi', 'al hotel'] },
  { inf: 'escuchar', fr: 'écouter', cx: ['música', 'la radio', 'a la gente'] },
  { inf: 'mirar', fr: 'regarder', cx: ['el mapa', 'las montañas', 'el menú'] },
  { inf: 'esperar', fr: 'attendre, espérer', cx: ['el bus', 'a mis amigos', 'un momento'] },
  { inf: 'abrir', fr: 'ouvrir', cx: ['la puerta', 'la ventana', 'la tienda'] },
  { inf: 'escribir', fr: 'écrire', cx: ['un mensaje', 'en mi cuaderno', 'a mi familia'] },
  { inf: 'leer', fr: 'lire', pret: ['leí', 'leíste', 'leyó', 'leímos', 'leyeron'], cx: ['el menú', 'un libro', 'las noticias'] },
  { inf: 'aprender', fr: 'apprendre', cx: ['español', 'a bailar', 'palabras nuevas'] },
  { inf: 'necesitar', fr: 'avoir besoin de', cx: ['ayuda', 'un taxi', 'efectivo'] },
  { inf: 'traer', fr: 'apporter', yo: 'traigo', pretS: 'traj', cx: ['la cuenta', 'café', 'un regalo'] },
  { inf: 'oír', fr: 'entendre (un son)', pres: ['oigo', 'oyes', 'oye', 'oímos', 'oyen'], pret: ['oí', 'oíste', 'oyó', 'oímos', 'oyeron'], fut: 'oir', cx: ['la música', 'un ruido', 'las olas'] },
  { inf: 'caminar', fr: 'marcher', cx: ['por el centro', 'a la playa', 'mucho'] },
  { inf: 'cocinar', fr: 'cuisiner', cx: ['arroz', 'para mis amigos', 'un sancocho'] },
  { inf: 'usar', fr: 'utiliser', cx: ['el metro', 'la app', 'efectivo'] },
  { inf: 'ayudar', fr: 'aider', cx: ['a un amigo', 'en la cocina', 'mucho'] },
  { inf: 'preguntar', fr: 'demander (une question)', cx: ['el precio', 'la dirección', 'por el baño'] },
  { inf: 'creer', fr: 'croire', pret: ['creí', 'creíste', 'creyó', 'creímos', 'creyeron'], cx: ['en ti', 'que sí', 'la historia'] },
  { inf: 'perder', fr: 'perdre', sc: 'ie', cx: ['el bus', 'las llaves', 'el partido'] },
  { inf: 'seguir', fr: 'suivre, continuer', sc: 'i', sc3: 'i', yo: 'sigo', cx: ['las instrucciones', 'el camino', 'adelante'] },
  { inf: 'preferir', fr: 'préférer', sc: 'ie', sc3: 'i', cx: ['el café', 'la playa', 'caminar'] },
  { inf: 'recordar', fr: 'se souvenir de', sc: 'ue', cx: ['tu nombre', 'el camino', 'la dirección'] },
  { inf: 'manejar', fr: 'conduire', cx: ['por la ciudad', 'una moto', 'con cuidado'] },
  { inf: 'visitar', fr: 'visiter', cx: ['el museo', 'a mi familia', 'Medellín'] },
  { inf: 'nadar', fr: 'nager', cx: ['en el mar', 'en la piscina', 'un poco'] },
  { inf: 'descansar', fr: 'se reposer', cx: ['en la hamaca', 'un poco', 'en casa'] },
  { inf: 'almorzar', fr: 'dîner (midi)', sc: 'ue', cx: ['arroz con pollo', 'en la calle', 'con amigos'] },
  { inf: 'beber', fr: 'boire', cx: ['agua', 'un jugo de mango', 'un café'] },
];

// Subjects. f = form index (0 yo, 1 tú, 2 él/usted, 3 nosotros, 4 ellos/ustedes). w = how often it comes up.
export const SUBJECTS = [
  { s: 'yo', f: 0, w: 2 },
  { s: 'tú', f: 1, w: 2 },
  { s: 'él', f: 2, w: 1 },
  { s: 'ella', f: 2, w: 1 },
  { s: 'usted', f: 2, w: 1.5 },
  { s: 'nosotros', f: 3, w: 1.5 },
  { s: 'ellos', f: 4, w: 1 },
  { s: 'ellas', f: 4, w: 0.5 },
  { s: 'ustedes', f: 4, w: 1 },
];

export const TENSES = {
  pres: { name: 'Presente', fr: 'présent', color: 'yellow' },
  pret: { name: 'Pretérito', fr: 'passé (action finie)', color: 'red' },
  irA: { name: 'Ir a + inf.', fr: 'futur proche', color: 'teal' },
  fut: { name: 'Futuro', fr: 'futur simple', color: 'blue' },
  cond: { name: 'Condicional', fr: 'conditionnel', color: 'teal' },
};

export const TIME = {
  pres: ['todos los días', 'a veces', 'normalmente', 'hoy', 'casi siempre'],
  pret: ['ayer', 'anoche', 'el sábado pasado', 'la semana pasada', 'en diciembre'],
  irA: ['mañana', 'esta noche', 'el fin de semana', 'pronto'],
  fut: ['el próximo año', 'algún día', 'en febrero', 'después'],
  cond: ['en ese caso', 'en otras circunstancias'],
};
