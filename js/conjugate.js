// Rule-based conjugation engine. No AI: endings + a small irregular table (verbs.js).
// Forms are arrays of 5: [yo, tú, él/ella/usted, nosotros, ellos/ellas/ustedes].

const pastER = ['ía','ías','ía','íamos','ían'];
const imperfect = {
  ser: ['era','eras','era','éramos','eran'],
  ir: ['iba','ibas','iba','íbamos','iban'],
  ver: pastER.map(e=>'ve'+e)
};
const END = {
  impf: { ar: ['aba','abas','aba','ábamos','aban'], er: pastER, ir: pastER },
  pres: { ar: ['o', 'as', 'a', 'amos', 'an'], er: ['o', 'es', 'e', 'emos', 'en'], ir: ['o', 'es', 'e', 'imos', 'en'] },
  pret: { ar: ['é', 'aste', 'ó', 'amos', 'aron'], er: ['í', 'iste', 'ió', 'imos', 'ieron'], ir: ['í', 'iste', 'ió', 'imos', 'ieron'] },
  fut: ['é', 'ás', 'á', 'emos', 'án'],
  cond: ['ía', 'ías', 'ía', 'íamos', 'ían'],
  strong: ['e', 'iste', 'o', 'imos', 'ieron'],
};
const IR_PRES = ['voy', 'vas', 'va', 'vamos', 'van'];

export const family = (v) => v.inf.replace('í', 'i').slice(-2); // 'ar' | 'er' | 'ir'
const stem = (v) => v.inf.slice(0, -2);

// Change the last vowel `from` of the stem.
function shift(st, from, to) {
  const i = st.lastIndexOf(from);
  return i < 0 ? st : st.slice(0, i) + to + st.slice(i + 1);
}
const SC = { ie: ['e', 'ie'], ue: ['o', 'ue'], i: ['e', 'i'] };
function bootStem(v) {
  const st = stem(v);
  if (!v.sc) return st;
  if (v.inf === 'jugar') return 'jueg';
  const [a, b] = SC[v.sc];
  return shift(st, a, b);
}

export function regular(v, tense) {
  const fam = family(v), st = stem(v);
  if (tense === 'impf') return END.impf[fam].map(e=>st+e);
  if (tense === 'pres') return END.pres[fam].map((e) => st + e);
  if (tense === 'pret') return END.pret[fam].map((e) => st + e);
  if (tense === 'fut' || tense === 'cond') return END[tense].map((e) => v.inf.replace('í', 'i') + e);
  if (tense === 'irA') return IR_PRES.map((f) => `${f} a ${v.inf}`);
}

export function conjugate(v, tense) {
  const fam = family(v), st = stem(v);
  if (tense === 'impf' && /^(ante|entre|pre|re|tras)ver$/.test(v.inf)) return pastER.map(e=>v.inf.slice(0,-1)+e);
  if (tense === 'impf') return imperfect[v.inf]?.slice() ?? regular(v,tense);
  if (tense === 'irA') return regular(v, 'irA');
  if (tense === 'fut' || tense === 'cond') return v.fut ? END[tense].map((e) => v.fut + e) : regular(v, tense);
  if (tense === 'pres') {
    if (v.pres) return v.pres.slice();
    const boot = bootStem(v);
    const f = END.pres[fam].map((e, i) => (i === 3 ? st : boot) + e);
    if (v.yo) f[0] = v.yo;
    return f;
  }
  if (tense === 'pret') {
    if (v.pret) return v.pret.slice();
    if (v.pretS) {
      const j = v.pretS.endsWith('j');
      return END.strong.map((e, i) => v.pretS + (j && i === 4 ? 'eron' : e));
    }
    const f = regular(v, 'pret');
    if (v.sc3) {
      const [a, b] = v.sc3 === 'i' ? ['e', 'i'] : ['o', 'u'];
      const s3 = shift(st, a, b);
      f[2] = s3 + 'ió';
      f[4] = s3 + 'ieron';
    }
    if (fam === 'ar') {
      if (st.endsWith('c')) f[0] = st.slice(0, -1) + 'qué';
      else if (st.endsWith('g')) f[0] = st + 'ué';
      else if (st.endsWith('z')) f[0] = st.slice(0, -1) + 'cé';
    }
    return f;
  }
}

// ---------- Explanations (French) ----------
const ENDS_TXT = (tense, fam) => {
  if (tense === 'fut') return 'infinitif + -é, -ás, -á, -emos, -án';
  return END[tense][fam].map((e) => '-' + e).join(', ');
};

// What kind of form is this, for this person? Returns { regular, title, rule, why }
export function explain(v, tense, f) {
  const fam = family(v);
  const forms = conjugate(v, tense);
  const reg = regular(v, tense);
  const same = forms[f] === reg[f];
  const allSame = forms.every((x, i) => x === reg[i]);

  if (tense === 'impf') return {
    regular:allSame, title:allSame ? 'Imparfait · -'+fam : 'Imparfait de '+v.inf,
    rule:allSame ? ENDS_TXT(tense,fam) : forms.join(', '),
    why:'Pour une habitude ou un décor dans le passé. « Antes corría » veut dire « Avant, je courais ». Ser, ir, ver et ses dérivés changent de modèle.'
  };
  if (tense === 'irA') {
    return {
      regular: true,
      title: 'Futur proche',
      rule: 'ir (voy, vas, va, vamos, van) + a + infinitif',
      why: 'Comme « je vais manger ». C’est la façon la plus courante de parler du futur en Colombie.',
    };
  }
  if (tense === 'cond') {
    const root = v.fut || v.inf.replace('í','i');
    return {
      regular: allSame,
      title: allSame ? 'Conditionnel régulier' : 'Conditionnel à radical irrégulier',
      rule: `${root} + -${END.cond[f]} → ${forms[f]}`,
      why: {
        oír: 'L’accent passe du í de oír au í de la terminaison. Le premier i reste sans accent.',
        poder: 'Pour adoucir une demande, passe de « tu peux » à « tu pourrais ». En espagnol, le radical est podr-, comme au futur.',
        querer: 'Pour exprimer un souhait, pense à « je voudrais ». Garde les deux r de querr-, comme au futur.',
        deber: 'Pour donner un conseil, passe de « tu dois » à « tu devrais ». Garde deber en entier.',
      }[v.inf] ?? 'Comme en français, on reprend le radical du futur pour imaginer une situation. Chaque terminaison porte un í.',
    };
  }
  if (tense === 'fut') {
    if (v.fut && v.inf !== 'oír') {
      return {
        regular: false,
        title: `Futur à radical court : ${v.fut}-`,
        rule: `${v.fut}- + -é, -ás, -á, -emos, -án`,
        why: 'Une douzaine de verbes raccourcissent l’infinitif au futur (tener → tendré, hacer → haré). Les terminaisons, elles, ne changent jamais.',
      };
    }
    return {
      regular: true,
      title: 'Futur régulier',
      rule: ENDS_TXT('fut'),
      why: 'Comme en français, on garde l’infinitif entier et on ajoute la terminaison : comer → comeré (mangerai).',
    };
  }

  const famTxt = `-${fam}`;
  if (allSame) {
    return {
      regular: true,
      title: `Régulier ${famTxt}`,
      rule: ENDS_TXT(tense, fam),
      why: tense === 'pret'
        ? 'Le pretérito = une action finie à un moment précis (comme le passé composé). Attention à l’accent : hablo (je parle) ≠ habló (il a parlé).'
        : `On enlève -${fam} et on ajoute la terminaison de la personne.`,
    };
  }

  if (v.inf==='enviar' && tense==='pres') return {regular:same,title:'Accent sur le í',
    rule:forms.join(', '),why:'Au présent, le í est accentué dans envío, envías, envía et envían. Avec nosotros, écris enviamos.'};
  if (v.imported) return {regular:same, title:same ? 'Régulier ici' : 'Forme particulière',
    rule:forms.join(', '),why:'Compare « yo '+forms[0]+' » et « nosotros '+forms[3]+' ».'};
  if (tense === 'pres') {
    if (v.pres) return { regular: false, title: 'Irrégulier complet', rule: forms.join(', '), why: 'Un des verbes les plus fréquents : il ne suit aucune règle, on l’apprend par cœur (c’est pareil en français avec être et aller).' };
    if (f === 0 && v.yo) {
      return { regular: false, title: `« yo » irrégulier : ${v.yo}`, rule: `yo ${v.yo}${v.sc ? ', puis radical ' + bootStem(v) + '- sauf nosotros' : ', le reste est régulier'}`, why: 'Beaucoup de verbes très courants ont un « yo » spécial en -go ou -zco (tengo, hago, salgo, conozco).' };
    }
    if (v.sc) {
      const [a, b] = v.inf === 'jugar' ? ['u', 'ue'] : SC[v.sc];
      if (same) return { regular: true, title: `Verbe « botte » ${a}→${b}, mais pas ici`, rule: `nosotros garde le radical d’origine : ${forms[3]}`, why: 'Le radical change seulement quand l’accent tonique tombe dessus. Avec nosotros, l’accent tombe sur la terminaison, donc pas de changement.' };
      return { regular: false, title: `Verbe « botte » ${a}→${b}`, rule: `${stem(v)}- → ${bootStem(v)}- partout sauf nosotros`, why: 'Quand l’accent tonique tombe sur le radical (yo, tú, él, ellos), la voyelle se dédouble. Dessine une botte autour de yo, tú, él et ellos dans le tableau : c’est la zone qui change.' };
    }
  }

  if (tense === 'pret') {
    if (v.pretS) {
      return { regular: false, title: `Pretérito « fort » : ${v.pretS}-`, rule: `${v.pretS}- + -e, -iste, -o, -imos, ${v.pretS.endsWith('j') ? '-eron' : '-ieron'} (sans accent)`, why: 'Les verbes très courants ont un radical spécial au passé, et leurs terminaisons ne portent pas d’accent : tuve, tuvo (pas tuvé).' };
    }
    if (['ser', 'ir'].includes(v.inf)) return { regular: false, title: 'ser et ir : même passé !', rule: 'fui, fuiste, fue, fuimos, fueron', why: 'Au pretérito, ser et ir sont identiques. Le contexte fait la différence : « fui a Cali » (je suis allé) vs « fue increíble » (c’était incroyable).' };
    if (['leer', 'creer', 'oír'].includes(v.inf)) {
      if (f === 2 || f === 4) return { regular: false, title: 'Le i devient y', rule: `${forms[2]}, ${forms[4]}`, why: 'Un i coincé entre deux voyelles devient y à l’écrit : leió → leyó. Ça se prononce pareil.' };
      return { regular: false, title: 'Accent sur le í', rule: forms.join(', '), why: 'Ces verbes gardent un accent écrit sur le í pour ne pas fusionner les voyelles (leíste, creímos).' };
    }
    if (v.pret) return { regular: false, title: 'Irrégulier complet', rule: forms.join(', '), why: 'Passé court et sans accent, à apprendre par cœur. Bonne nouvelle : il est très fréquent, donc tu l’entendras partout.' };
    if (v.sc3) {
      if (same) return { regular: true, title: `Régulier ici (${famTxt})`, rule: ENDS_TXT(tense, fam), why: `Ce verbe change de voyelle au passé seulement à él/ella/usted et ellos (${forms[2]}, ${forms[4]}).` };
      return { regular: false, title: `-ir qui change : ${v.sc3 === 'i' ? 'e→i' : 'o→u'} à la 3e personne`, rule: `${forms[2]}, ${forms[4]} (le reste est régulier)`, why: 'Les verbes en -ir qui changent au présent changent aussi au passé, mais seulement à él/ella/usted et ellos/ustedes, et d’une seule lettre.' };
    }
    if (fam === 'ar' && f === 0 && !same) {
      const st = stem(v);
      const c = st.endsWith('c') ? ['c', 'qu', 'garder le son « k »'] : st.endsWith('g') ? ['g', 'gu', 'garder le son « g » dur'] : ['z', 'c', 'éviter « ze » en espagnol'];
      return { regular: false, title: `Orthographe : ${c[0]} → ${c[1]} à yo`, rule: `${forms[0]} (le reste est régulier)`, why: `Le son ne change pas, seulement l’écriture, pour ${c[2]} devant le é.` };
    }
    if (same) return { regular: true, title: `Régulier ici (${famTxt})`, rule: ENDS_TXT(tense, fam), why: 'Seule la forme « yo » change d’orthographe pour ce verbe.' };
  }
  return { regular: same, title: same ? `Régulier ${famTxt}` : 'Irrégulier', rule: forms.join(', '), why: '' };
}

// Hint shown BEFORE the answer: family + regular or not, without giving the form.
export function hint(v, tense, f) {
  const e = explain(v, tense, f);
  const fam = family(v);
  if (tense === 'cond') {
    return {
      fr: v.fr,
      base: e.regular ? 'Garde l’infinitif comme au futur.' : 'Reprends le radical irrégulier du futur.',
      extra: v.inf.endsWith('ír') ? 'Déplace l’accent sur le i de la terminaison.' : `Choisis la terminaison selon le sujet : -${END.cond.join(', -')}.`,
    };
  }
  const base = tense === 'irA' ? 'Structure : ir + a + infinitif' : `Famille -${fam} · ${e.regular ? 'régulier ici' : 'irrégulier ici'}`;
  const extra = e.regular || tense === 'irA' ? '' : e.title.split(':')[0].trim();
  return { base, extra, fr: v.fr };
}
