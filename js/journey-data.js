// A route connects two compatible groups per scene. Both are bilingual
// slots from the same reviewed vocabulary used in ordinary free practice.
export const journeys=[
  {id:'run',title:'Courir entre amis',art:'run',stages:[
    {title:'Proposer une sortie',goals:['Invite ton ami et fixe le lieu', 'Propose une activité et un rendez-vous'],
      open:[
        ['¿Quieres {first}? Nos vemos {second}.', '¿Vamos a {first} juntos? Nos vemos {second}.'],
        ['Podemos {first}. ¿Nos vemos {second}?', '¿Qué tal si vamos a {first}? Nos vemos {second}.']
      ],
      groups:['Préparation','Rendez-vous'],
      forms:[{}, {calentar:'s’échauffer'}],
      pattern:['¿Quieres + infinitif…?','Pour proposer une activité, conjugue vouloir et garde le deuxième verbe à l’infinitif.'],
      cue:['¿Qué hacemos hoy? ¿Dónde nos vemos?','On fait quoi aujourd’hui ? On se retrouve où ?'],
      follow:['Tengo tiempo antes de trabajar. ¿Qué propones?','J’ai du temps avant le travail. Tu proposes quoi ?'],
      tip:['Podemos + infinitif','« Podemos » veut dire « on peut ». Garde l’activité à l’infinitif.'],
      replies:[['¡De una! Ya salgo.','Ça marche ! Je pars tout de suite.'],['Listo, nos vemos allá.','D’accord, on se voit là-bas.']],
      lines:[
        ['¿Quieres {first} conmigo? Nos vemos {second}.','Tu veux {first} avec moi ? On se retrouve {second}.'],
        ['Podemos {first} juntos. ¿Nos vemos {second}?','On peut {first} ensemble. On se retrouve {second} ?']
      ]},
    {title:'Choisir le parcours',goals:['Suggère un parcours et une allure', 'Dis où tu préfères passer et propose un rythme'],
      open:[
        ['¿Corremos {first} {second}?', 'Podemos correr {first} {second}.', '¿Corremos {second} {first}?'],
        ['Prefiero ir {first} {second}.', 'Prefiero pasar {first} {second}.']
      ],
      groups:['Choisir un itinéraire','Choisir une allure'],
      pattern:['¿Y si + présent…?','Pour lancer une idée, utilise le présent après « y si ». En français, on dirait « Et si on courait… ? ».'],
      cue:['¿Por dónde vamos? ¿A qué ritmo?','On passe par où ? À quelle allure ?'],
      follow:['¿Por dónde prefieres pasar?','Tu préfères passer par où ?'],
      tip:['Prefiero + infinitif','« Prefiero » veut dire « je préfère ». Ajoute « pasar por » pour indiquer le trajet.'],
      replies:[['¡Vamos! Yo te sigo.','Allons-y ! Je te suis.'],['Sí, me parece bien.','Oui, ça me va.']],
      lines:[
        ['¿Y si corremos {first} {second}?','Et si on courait {first} {second} ?','¿Y si corremos {second} {first}?'],
        ['Prefiero pasar {first}. ¿Seguimos {second}?','Je préfère passer {first}. On continue {second} ?']
      ]},
    {title:'Comparer les résultats',goals:['Demande à voir tes résultats', 'Dis ce que tu as cherché, puis retourne la question'],
      open:[
        ['¿Me muestras {first} {second}?', '¿Me podrías mostrar {first} {second}?', 'Quiero ver {first} {second}.'],
        ['Busqué {first} {second}. ¿Tú qué buscaste?']
      ],
      groups:['Après la course','Garder le contact'],
      pattern:['¿Me puedes mostrar…?','Pour demander un service, place « me » avant le verbe conjugué. « ¿Puedes mostrarme…? » marche aussi.'],
      cue:['Ya subí los resultados. ¿Qué quieres ver?','J’ai déjà publié les résultats. Tu veux voir quoi ?'],
      follow:['¿Qué buscaste después de la carrera?','Qu’est-ce que tu as cherché après la course ?'],
      tip:['Busqué','Pour « j’ai cherché », le c de buscar devient qu devant é pour garder le son k.'],
      replies:[['Claro, mira aquí.','Bien sûr, regarde ici.'],['Yo miré el mapa del recorrido.','Moi, j’ai regardé la carte du parcours.']],
      lines:[
        ['¿Me puedes mostrar {first} {second}?','Tu peux me montrer {first} {second} ?','¿Puedes mostrarme {first} {second}?'],
        ['Busqué {first} {second}. ¿Y tú?','J’ai cherché {first} {second}. Et toi ?']
      ]}
  ]},
  {id:'coffee',title:'Un café à deux',art:'coffee',stages:[
    {title:'Trouver une table',goals:['Propose une place et offre une boisson', 'Indique la place et annonce ta commande'],
      open:[
        ['¿Qué tal si nos sentamos {first}? ¿Te pido {second}?', 'Sentémonos {first}. ¿Quieres {second}?'],
        ['Hay una mesa libre {first}. Voy a pedir {second}.', 'Hay una mesa {first}. Quiero {second}.']
      ],
      groups:['Choisir une table','Commander ensemble'],
      pattern:['¿Te pido…?','« Pido » veut dire « je commande ». Place « te » devant pour proposer de commander pour la personne.'],
      cue:['¿Dónde nos sentamos? Tengo sed.','On s’assoit où ? J’ai soif.'],
      follow:['¿Hay una mesa libre? ¿Qué vas a pedir?','Il y a une table libre ? Tu vas commander quoi ?'],
      tip:['Voy a + infinitif','Pour dire ce que tu vas faire, garde « a » entre « voy » et l’action.'],
      replies:[['¡Sí, gracias!','Oui, merci !'],['Perfecto, voy contigo.','Parfait, je viens avec toi.']],
      lines:[
        ['¿Nos sentamos {first}? ¿Te pido {second}?','On s’assoit {first} ? Je te commande {second} ?'],
        ['Hay una mesa {first}. Voy a pedir {second}.','Il y a une table {first}. Je vais commander {second}.']
      ]},
    {title:'Partager une pause',goals:['Donne ton avis et propose de partager', 'Précise tes goûts et ta commande'],
      open:[
        ['El café está {first}. ¿Compartimos {second}?', 'Está {first}. ¿Quieres compartir {second}?'],
        ['Me gusta el café {first}. Voy a pedir {second}.', 'Prefiero el café {first}. Quiero {second}.']
      ],
      groups:['Donner son avis','Partager'],
      pattern:['Está + adjectif','Pour donner ton impression sur ce café précis, utilise « está ». Pour ta préférence, dis « prefiero ».'],
      cue:['¿Qué tal el café? ¿Comemos algo?','Le café est comment ? On mange quelque chose ?'],
      follow:['¿Cómo prefieres el café? ¿Vas a pedir algo más?','Comment tu préfères ton café ? Tu vas commander autre chose ?'],
      tip:['Prefiero el café + adjectif','« Prefiero » exprime un goût personnel. L’adjectif s’accorde avec « el café ».'],
      replies:[['Sí, mitad y mitad.','Oui, moitié-moitié.'],['Buena idea, yo también.','Bonne idée, moi aussi.']],
      lines:[
        ['Este café está muy {first}. ¿Compartimos {second}?','Ce café est très {first}. On partage {second} ?'],
        ['Prefiero el café {first}. Voy a pedir {second}.','Je préfère le café {first}. Je vais commander {second}.']
      ]},
    {title:'Prévoir la suite',goals:['Invite ton ami à sortir', 'Fixe un moment et propose une activité'],
      actions:{'salir a bailar':'salimos a bailar','hacer una caminata':'hacemos una caminata',
        'conocer el mercado':'conocemos el mercado','visitar el museo':'visitamos el museo'},
      open:[
        ['¿Quieres {second} {first}?', '¿Vamos a {second} {first}?', '¿{action} {first}?', '¿Qué tal si {action} {first}?', '¿Y si {action} {first}?', '{first}, ¿{action}?'],
        ['¿{action} {first}?', '¿Podemos {second} {first}?', 'Podemos {second} {first}.', '¿Qué tal si {action} {first}?', '¿Nos vemos {first} para {second}?']
      ],
      groups:['Se revoir','Parler de ses projets'],
      pattern:['¿Te gustaría + infinitif…?','Le conditionnel rend la proposition plus douce. « Te gustaría » correspond à « ça te dirait ».'],
      cue:['¿Cuándo nos volvemos a ver?','Quand est-ce qu’on se revoit ?'],
      follow:['¿Cuándo puedes? ¿Qué hacemos?','Quand es-tu libre ? Qu’est-ce qu’on fait ?'],
      tip:['¿Nos vemos…?','« Nos vemos » signifie « on se voit ». Une intonation montante en fait une proposition.'],
      replies:[['¡Me encantaría!','J’adorerais !'],['¡Listo! Te escribo luego.','Ça marche ! Je t’écris plus tard.']],
      lines:[
        ['¿Te gustaría {second} {first}?','Ça te dirait de {second} {first} ?','{first}, ¿te gustaría {second}?'],
        ['¿Nos vemos {first}? Podemos {second}.','On se retrouve {first} ? On peut {second}.']
      ]}
  ]},
  {id:'feel',title:'À cœur ouvert',art:'feel',stages:[
    {title:'Raconter une nouvelle',goals:['Réagis et raconte la discussion d’hier', 'Réagis et dis de quoi tu veux parler'],
      open:[
        ['¡{first}! Hablamos de {second} ayer.'],
        ['¡{first}! Me gustaría hablar de {second}.']
      ],
      groups:['Réagir à une nouvelle','Partager une bonne nouvelle'],
      pattern:['Hablar de + nom','Pour préciser le sujet de la conversation, ajoute « de ». « Hablamos de » signifie « on parle de » ou « on a parlé de ».'],
      cue:['¿Ya te enteraste?','Tu es déjà au courant ?'],
      follow:['¿De qué quieres hablar?','De quoi veux-tu parler ?'],
      tip:['Quiero hablar de…','« Quiero » veut dire « je veux ». Garde « hablar » à l’infinitif.'],
      replies:[['¿Y qué dijeron?','Et qu’est-ce qu’ils ont dit ?'],['Te escucho.','Je t’écoute.']],
      lines:[
        ['¡{first}! Ayer hablamos de {second}.','{first} ! Hier, on a parlé de {second}.'],
        ['¡{first}! Quiero hablar de {second}.','{first} ! Je veux parler de {second}.']
      ]},
    {title:'Dire ce qui pèse',goals:['Confie une peur et une difficulté', 'Compare tes craintes d’avant et de maintenant'],
      open:[
        ['Tengo miedo de {first}. Me cuesta manejar {second}.'],
        ['Antes tenía miedo de {first}. Ahora me preocupa {second}.']
      ],
      groups:['Parler de ses craintes','Retrouver son calme'],
      pattern:['Me cuesta + infinitif','« Me cuesta » indique une difficulté. Garde le geste ou l’activité à l’infinitif.'],
      cue:['¿Qué te preocupa últimamente?','Qu’est-ce qui te préoccupe ces temps-ci ?'],
      follow:['¿Qué te daba miedo antes? ¿Y ahora?','Qu’est-ce qui te faisait peur avant ? Et maintenant ?'],
      tip:['Antes me daba miedo…','Utilise l’imparfait « daba » pour une peur qui durait dans le passé.'],
      replies:[['Te entiendo. ¿Quieres hablar un rato?','Je comprends. Tu veux en parler un peu ?'],['Gracias por contármelo.','Merci de me l’avoir dit.']],
      lines:[
        ['Me da miedo {first}. Me cuesta manejar {second}.','J’ai peur de {first}. J’ai du mal à gérer {second}.'],
        ['Antes me daba miedo {first}. Ahora me preocupa {second}.','Avant, j’avais peur de {first}. Maintenant, ce qui me préoccupe, c’est {second}.']
      ]},
    {title:'Demander du soutien',goals:['Exprime un besoin et dis ce qui t’aide', 'Dis ce que tu veux et comment te détendre'],
      open:[
        ['Necesito {first}. {second} me ayuda.', 'Necesito {first}. Me hace bien {second}.'],
        ['Quiero {first}. Para relajarme, prefiero {second}.', 'Quiero {first}. Prefiero {second} para relajarme.']
      ],
      groups:['Demander du soutien','Apaiser le stress'],
      pattern:['Me ayuda + infinitif','Pour dire ce qui te fait du bien, commence par « me ayuda » et ajoute une activité.'],
      cue:['¿Qué necesitas? ¿Qué te ayuda?','De quoi as-tu besoin ? Qu’est-ce qui t’aide ?'],
      follow:['¿Qué quieres ahora? ¿Cómo prefieres relajarte?','Que veux-tu maintenant ? Comment préfères-tu te détendre ?'],
      tip:['Para relajarme…','« Para » présente le but. Le « me » de « relajarme » indique que c’est moi qui me détends.'],
      replies:[['Cuenta conmigo.','Tu peux compter sur moi.'],['Claro, tómate tu tiempo.','Bien sûr, prends ton temps.']],
      lines:[
        ['Necesito {first}. Me ayuda {second}.','J’ai besoin de {first}. Ça m’aide de {second}.'],
        ['Ahora mismo quiero {first}. Para relajarme, prefiero {second}.','En ce moment, je veux {first}. Pour me détendre, je préfère {second}.']
      ]}
  ]}
];
