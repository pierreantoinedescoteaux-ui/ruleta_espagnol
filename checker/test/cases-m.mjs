// Cases reported from the outside sets and the learner test on 1a.2.
export default [
  { model: '¿Por qué se pusieron amarillas las hojas de mi limonero?', cue: 'Pourquoi les feuilles de mon citronnier sont-elles devenues jaunes ?', tests: ['agreement'], cases: [['¿Por qué se puso amarillas las hojas de mi limonero?', 'met *', ['pusieron']], ['¿Por qué se puso amarillo las hojas de mi limonero?', 'met *', ['pusieron', 'amarillas']], ['¿Por qué amarillearon las hojas de mi limonero?', 'safe', []]] },
  { model: 'A los dos nos gusta tu nuevo tatuaje.', cue: 'Ton nouveau tatouage nous plaît à tous les deux.', tests: ['agreement'], cases: [['A los dos nos gusta mi nuevo tatuaje.', 'changed', []]] },
  { model: '¿A qué dirección enviaste el paquete?', cue: 'Tu as envoyé le colis à quelle adresse ?', tests: ['ending-ar-pret-1'], cases: [['¿Desde qué dirección enviaste el paquete?', 'changed', []], ['¿A qué dirección hiciste el envío del paquete?', 'safe', []], ['¿A qué dirección envió usted el paquete?', 'safe', []]] },
  { model: 'Se me quiebran las uñas cuando las dejo crecer.', cue: 'Mes ongles se cassent quand je les laisse pousser.', tests: ['object'], cases: [['Cuando me dejo crecer las uñas, se me quiebran.', 'safe', []]] },
  { model: '¿El agua de la llave está lo suficientemente fría?', cue: 'L’eau du robinet est-elle assez froide ?', tests: ['agreement'], cases: [['¿Está lo bastante fría el agua de la llave?', 'safe', []]] },
  { model: 'No eres un robot.', cue: 'Tu n’es pas un robot.', tests: [], cases: [['Usted no es un robot.', 'safe', []], ['Tú no es un robot.', 'met *', ['eres']]] },
  { model: 'Por el amor de Dios.', cue: 'Pour l’amour de Dieu.', tests: ['article'], cases: [['Por amor de Dios.', 'safe', []]] },
];
