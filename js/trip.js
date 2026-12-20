import { conjugate } from './conjugate.js';
import { itemKey } from './store.js';
import { SUBJECTS, VERBS } from './verbs.js';

function challenge(lessons) {
  // Sampling five of eight guarantees both four-card lessons are represented.
  const deck = lessons.flatMap((lesson) => lesson.cards);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, 5);
}

export function tripSession(chapter, lessonIndex) {
  const cards = lessonIndex === 2 ? challenge(chapter.lessons) : chapter.lessons[lessonIndex].cards;
  let index = 0;
  return {
    len: cards.length,
    requeue() {}, // Misses go to Mes erreurs without interrupting the story.
    next() {
      if (index >= cards.length) return null;
      const { inf, tense, s, before, after, fr, vocabulary } = cards[index++];
      const v = VERBS.find((verb) => verb.inf === inf);
      const subject = SUBJECTS.find((person) => person.s === s);
      const form = conjugate(v, tense)[subject.f];
      const answer = before === '' || before === '¿' ? form[0].toUpperCase() + form.slice(1) : form;
      const cue = { before, after, fr, vocabulary, es: before + answer + after };
      return { v, tense, subject, key: itemKey(inf, tense, subject.f), cue };
    },
  };
}
