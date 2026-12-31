// Same shape as js/phrase-variants.js: a French concept, its separate senses,
// and the Spanish verbs approved for that one sense. A verb may sit in several
// senses (querer, servir) without joining them.
// thing: the thing is the subject (me fascinan). me: I am the subject.
// self: put on oneself, needs me. plain: no me needed. either: both are fine.
export const synonymGroups = {
  wear: { self: ['poner', 'colocar', 'vestir'], either: ['calzar'], plain: ['llevar', 'usar'] },
  please: { thing: ['gustar', 'encantar', 'fascinar', 'agradar', 'atraer', 'interesar'], me: ['adorar', 'amar', 'preferir'] },
  fit: { thing: ['quedar', 'sentar', 'servir', 'ir'] },
  buy: { me: ['comprar', 'adquirir', 'conseguir', 'obtener'] },
  talk: { me: ['hablar', 'charlar', 'conversar', 'platicar'] },
  crave: { thing: ['provocar', 'apetecer', 'antojar'], me: ['querer', 'desear'] },
  rain: { thing: ['llover'] },
  weather: { thing: ['hacer'] },
};
export const meaningFamilies = {
  mettre: { clothes: { group: 'wear' } }, porter: { clothes: { group: 'wear' } },
  plaire: { taste: { group: 'please' } }, aimer: { taste: { group: 'please' } },
  aller: { suit: { group: 'fit' } }, acheter: { purchase: { group: 'buy' } },
  parler: { talk: { group: 'talk' } }, pleuvoir: { rain: { group: 'rain' } },
};
export const groupOf = inf => Object.keys(synonymGroups).find(g => Object.values(synonymGroups[g]).some(l => l.includes(inf)));
export const kindIn = (group, inf) => Object.keys(synonymGroups[group] ?? {}).find(k => synonymGroups[group][k].includes(inf));
export const frenchFor = group => Object.keys(meaningFamilies).filter(fr => Object.values(meaningFamilies[fr]).some(s => s.group === group));
