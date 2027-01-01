// The nine principles of Stage 1A. French text is ready to show.
// app   : where Ruleta already stores this decision (null = no owner yet).
// probe : one quick question. A correct unaided answer lets the learner skip the explanation.
// teach : shown before the first attempt when the probe is missed or skipped.
// repair: after an error. Contrast first, then a NEW word to try, then back to the conversation.
export default [
  {
    id:'mente', title:'Dire comment on fait', app:'lesson:mente', lenses:[2],
    skills:{mente:'Former un adverbe en -mente'},
    probe:{cue:'lent → lentement. Et « tranquille → tranquillement » en espagnol ?', given:'tranquilo', model:'tranquilamente'},
    teach:['Mets l’adjectif au féminin, puis ajoute -mente. Rápido → rápida → rápidamente.',
      'L’accent écrit de l’adjectif reste.'],
    limit:'Sans féminin différent, ajoute -mente directement : fácil → fácilmente. « Bien » reste bien. À l’oral, despacio et con cuidado sont souvent plus courants.',
    repair:{contrast:['lento → lenta → lentamente','rápido → rápida → rápidamente','fácil → fácilmente'],
      tries:[{cue:'clairement (claro)',model:'claramente'},{cue:'normalement (normal)',model:'normalmente'},{cue:'rarement (raro)',model:'raramente'}]}
  },
  {
    id:'agreement', title:'Accorder', app:'grammar:agreement', lenses:[5],
    skills:{article:'El ou la',plural:'Los ou las',agreement:'Accorder l’adjectif','gustar-number':'Gusta ou gustan'},
    probe:{cue:'Les oranges sont chères.', model:'Las naranjas son caras.'},
    teach:['L’article et l’adjectif s’accordent avec le nom, en genre et en nombre. La manzana roja → las manzanas rojas.',
      'Avec gustar, ce qui plaît commande le verbe. Me gusta el café → me gustan los mangos.'],
    limit:'Verde ou grande ne changent pas au féminin, seulement au pluriel. Une action reste au singulier : me gusta correr.',
    repair:{contrast:['la manzana roja → las manzanas rojas','la manzana verde → las manzanas verdes','me gusta el mango → me gustan los mangos'],
      tries:[{cue:'les chemises blanches (la camisa, blanco)',model:'las camisas blancas'},{cue:'J’aime les fraises.',model:'Me gustan las fresas.'},{cue:'les sacs lourds (la bolsa, pesado)',model:'las bolsas pesadas'}]}
  },
  {
    id:'object', title:'Choisir lo, la, los ou las', app:'grammar:object', lenses:[6],
    skills:{object:'Choisir lo, la, los ou las'},
    probe:{cue:'Le fromage ? Je le veux.', given:'el queso, quiero', model:'Lo quiero.'},
    teach:['Choisis le pronom selon le genre et le nombre du nom espagnol. El pan → lo, la leche → la, los huevos → los, las uvas → las.',
      '« Les » et « l’ » cachent le genre en français. Retrouve d’abord le nom espagnol.'],
    limit:'Le genre peut changer d’une langue à l’autre. La montre se dit el reloj, donc lo.',
    repair:{contrast:['la montre → el reloj → lo','la tomate → el tomate → lo','les lunettes → las gafas → las'],
      tries:[{cue:'La carte (el mapa) ? Je la veux.',model:'Lo quiero.'},{cue:'Les clés (las llaves) ? Je les veux.',model:'Las quiero.'}]}
  },
  {
    id:'placement', title:'Placer le pronom', app:'grammar:infinitive', lenses:[6],
    skills:{infinitive:'Pronom avec un infinitif','pronoun-before':'Placer le pronom devant le verbe'},
    probe:{cue:'Je veux le voir. (el partido)', model:'Quiero verlo.'},
    teach:['Avec querer, poder, ir a ou tener que + infinitif, deux places : quiero comprarlo ou lo quiero comprar.',
      'Le français le met au milieu. Ici, l’espagnol ne le fait jamais.'],
    limit:'Dans une phrase simple, il va devant le verbe conjugué : lo compro, no lo compro. Un ordre positif fait l’inverse : cómpralo.',
    repair:{contrast:['je veux le voir → quiero verlo','je veux le voir → lo quiero ver','je le vois → lo veo'],
      tries:[{cue:'Je veux l’acheter. (el mapa)',model:'Quiero comprarlo.'},{cue:'Je vais les laver. (las uvas)',model:'Voy a lavarlas.'}]}
  },
  {
    id:'endings', title:'Conjuguer un verbe jamais vu', app:'verbs', lenses:[3],
    skills:{},   // evidence is per form, inf|tense|person, plus the derived shared ending
    probe:{cue:'Je nage, tu nages. (nadar)', model:'Nado, nadas.'},
    teach:['La fin du verbe dit qui agit. Hablo, hablas, habla, hablamos, hablan.',
      'Garde ces fins pour trotar, entrenar, estirar… En -er et -ir, le a devient e : comes, abres.'],
    limit:'« On » se dit souvent avec nosotros : on mange → comemos. En -ir, nosotros garde le i : abrimos.',
    repair:{contrast:['yo descanso · tú descansas · ella descansa','comer → comemos','abrir → abrimos'],
      tries:[{cue:'Tu cuisines. (cocinar)',model:'Cocinas.'},{cue:'On vend. (vender)',model:'Vendemos.'},{cue:'Ils reçoivent. (recibir)',model:'Reciben.'}]}
  },
  {
    id:'idad', title:'De -té à -dad', app:'lesson:idad', lenses:[2,8],
    skills:{idad:'Passer de -té à -dad'},
    probe:{cue:'la curiosité', model:'la curiosidad'},
    teach:['Beaucoup de noms en -té finissent en -dad. Activité → la actividad. Le début peut changer : sécurité → seguridad.'],
    limit:'Ces noms sont féminins. C’est un pari, pas une garantie. Santé se dit salud, été se dit verano.',
    repair:{contrast:['activité → la actividad','université → la universidad','santé → la salud'],
      tries:[{cue:'la réalité',model:'la realidad'},{cue:'la capacité',model:'la capacidad'}]}
  },
  {
    id:'cion', title:'De -tion à -ción', app:'lesson:cion', lenses:[2,8],
    skills:{cion:'Passer de -tion à -ción'},
    probe:{cue:'la conversation', model:'la conversación'},
    teach:['Beaucoup de noms en -tion finissent en -ción. Invitation → la invitación.'],
    limit:'Ces noms sont féminins. Question se dit pregunta, addition se dit cuenta au restaurant. Au pluriel, l’accent disparaît : invitaciones.',
    repair:{contrast:['invitation → la invitación','conversation → la conversación','question → la pregunta'],
      tries:[{cue:'la réaction',model:'la reacción'},{cue:'l’attention',model:'la atención'}]}
  },
  {
    id:'false-friends', title:'Les mots qui trompent', app:'words', lenses:[1,8],
    skills:{'trap-fr-large':'Largo · long','trap-fr-subir':'Subir · monter','trap-fr-entendre':'Entender · comprendre',
      'trap-fr-vase':'Vaso · verre','trap-fr-prouver':'Probar · goûter, essayer'},
    probe:null,  // each word is its own fact: knowing one predicts nothing about the next
    teach:['Certains mots ressemblent au français, mais leur sens courant est différent. La situation tranche.'],
    limit:'Aucune règle ici. Probar peut aussi vouloir dire prouver : probar su inocencia.',
    repair:{contrast:['largo = long · ancho = large','subir = monter · sufrir = subir (souffrir)','entender = comprendre · oír = entendre','vaso = verre · florero = vase','probar un fruit = goûter · probar un vélo = essayer'],
      tries:[]}
  },
  {
    id:'english', title:'S’aider de l’anglais', app:null, lenses:[8,1],
    skills:{'en-ant-ante':'Passer de -ant à -ante','en-ent-ente':'Passer de -ent à -ente','trap-en-actual':'Actual · actuel'},
    probe:{cue:'important, différent', model:'importante, diferente'},
    teach:['-ant et -ent deviennent souvent -ante et -ente. Important → importante. L’orthographe peut changer : different → diferente, avec un seul f.'],
    limit:'Ces adjectifs ne changent pas au féminin. Méfie-toi du sens : actual = actuel, jamais « réel ».',
    repair:{contrast:['important → importante','different → diferente','actual (anglais) → real'],
      tries:[{cue:'patient',model:'paciente'},{cue:'constant',model:'constante'}]}
  }
];
