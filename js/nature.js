// Compact, authored practice sets. Keep articles on the nouns, with
// natural singular or plural forms in the conversation examples.
function topic(title, intro, rows) {
  const items = rows.map(([es, fr, en, example, translation, tip]) =>
    ({ es, fr, en, example, translation, tip }));
  return { title, intro, items };
}

export const natureGroups = [
  topic('Le corps en mouvement',
    'Pour dire où tu as mal, associe « me duele » à une partie du corps et « me duelen » à plusieurs.', [
      ['la rodilla', 'le genou', 'knee', 'Me duele la rodilla derecha.', 'J’ai mal au genou droit.',
        'Avec « me duele », emploie « la rodilla » plutôt que « mi rodilla ».'],
      ['la pierna', 'la jambe', 'leg', 'Me duelen las piernas después de correr.', 'J’ai mal aux jambes après avoir couru.',
        'Les jambes sont au pluriel, donc « duele » devient « duelen ».'],
      ['el pie', 'le pied', 'foot', '¿Vamos a pie hasta el parque?', 'On va à pied jusqu’au parc ?',
        'Dans « a pie », on enlève l’article. Le pluriel de « pie » est « pies ».'],
      ['el tobillo', 'la cheville', 'ankle', 'Me torcí el tobillo ayer.', 'Je me suis tordu la cheville hier.',
        '« Me torcí » vient de « torcerse », se tordre.'],
      ['la espalda', 'le dos', 'back', '¿Cómo estiro la espalda?', 'Comment je fais pour m’étirer le dos ?',
        '« Estirar » veut dire étirer. Pour t’étirer, dis « voy a estirarme ».'],
      ['el hombro', 'l’épaule', 'shoulder', '¿Puedes mover el hombro?', 'Tu peux bouger l’épaule ?',
        'Le h est muet. « Hombro » désigne l’épaule, « hombre » un homme.'],
      ['el brazo', 'le bras', 'arm', 'Hoy entreno brazos.', 'Aujourd’hui, je travaille les bras.',
        'À la salle, on dit souvent « entreno » suivi du groupe musculaire sans article.'],
      ['la mano', 'la main', 'hand', '¿Me das una mano con la mochila?', 'Tu me donnes un coup de main avec le sac à dos ?',
        'Malgré le -o, « mano » est féminin. Pour dire la main gauche, dis « la mano izquierda ».'],
    ]),
  topic('Paysages et sentiers',
    'Propose un parcours et adapte ton allure. Choisis « por » pour le chemin et « hasta » pour la destination.', [
      ['el sendero', 'le sentier', 'trail', '¿Corremos por este sendero?', 'On court sur ce sentier ?',
        '« Por » indique ici le chemin qu’on emprunte.'],
      ['la montaña', 'la montagne', 'mountain', '¿Cuánto tardamos en subir la montaña?', 'Combien de temps met-on à gravir la montagne ?',
        'Pour demander la durée d’une activité, utilise « tardar en » suivi de l’infinitif.'],
      ['el bosque', 'la forêt', 'forest', 'Prefiero caminar por el bosque.', 'Je préfère marcher dans la forêt.',
        '« Prefiero » se construit directement avec l’infinitif.'],
      ['el río', 'la rivière', 'river', '¿Podemos cruzar el río aquí?', 'On peut traverser la rivière ici ?',
        '« Río » désigne aussi un fleuve. Prononce le í et le o séparément.'],
      ['la cascada', 'la cascade', 'waterfall', 'Vamos hasta la cascada y volvemos.', 'On va jusqu’à la cascade et on revient.',
        '« Hasta » précise jusqu’où tu veux aller.'],
      ['el valle', 'la vallée', 'valley', 'Desde aquí se ve todo el valle.', 'D’ici, on voit toute la vallée.',
        '« Desde aquí » donne le point de départ du regard.'],
      ['la subida', 'la montée', 'uphill stretch', '¿Caminamos en la subida?', 'On marche dans la montée ?',
        'Du verbe « subir » (monter), retiens le nom « la subida ».'],
      ['la bajada', 'la descente', 'downhill stretch', 'Vamos despacio en la bajada.', 'On y va doucement dans la descente.',
        '« Bajar » signifie descendre. Garde la même famille pour « la bajada ».'],
    ]),
  topic('Animaux de Colombie',
    'Pour signaler un animal, utilise « hay » quand tu le repères, puis « está » pour dire où il se trouve.', [
      ['el colibrí', 'le colibri', 'hummingbird', '¡Hay un colibrí en el jardín!', 'Il y a un colibri dans le jardin !',
        'L’accent sur le í indique que la dernière syllabe est accentuée.'],
      ['el tucán', 'le toucan', 'toucan', '¿Ves el tucán en esa rama?', 'Tu vois le toucan sur cette branche ?',
        'Au pluriel, l’accent écrit disparaît dans « los tucanes ».'],
      ['el loro', 'le perroquet', 'parrot', 'Oigo los loros, pero no los veo.', 'J’entends les perroquets, mais je ne les vois pas.',
        'Dans « no los veo », « los » reprend les perroquets.'],
      ['el cóndor', 'le condor', 'condor', '¿Dónde podemos ver cóndores?', 'Où peut-on voir des condors ?',
        'Après « podemos », garde « ver » à l’infinitif.'],
      ['el mono', 'le singe', 'monkey', '¿Cuántos monos viste?', 'Combien de singes as-tu vus ?',
        '« Viste » est la forme de « ver » au passé pour « tú ».'],
      ['el perezoso', 'le paresseux', 'sloth', 'El perezoso está en ese árbol.', 'Le paresseux est dans cet arbre.',
        'Comme adjectif, « perezoso » veut aussi dire paresseux.'],
      ['el jaguar', 'le jaguar', 'jaguar', '¿Son huellas de jaguar?', 'Ce sont des empreintes de jaguar ?',
        '« Huellas de » sert à nommer l’animal qui a laissé des traces.'],
      ['la mariposa', 'le papillon', 'butterfly', '¡Mira esa mariposa azul!', 'Regarde ce papillon bleu !',
        'Le mot est féminin en espagnol. Utilise « esa » pour dire « ce papillon-là ».'],
    ]),
];
