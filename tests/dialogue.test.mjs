import assert from 'node:assert/strict';
import { makeDialogue } from '../js/dialogue.js';

for (let place = 0; place < 4; place++) {
  const variants = new Set();
  for (let n = 0; n < 12; n++) {
    for (let mask = 0; mask < 16; mask++) {
      const game = makeDialogue(place, n);
      for (let i = 0; i < 4; i++) {
        const q = game.question;
        assert.ok(q.es && q.fr);
        assert.equal(q.answers.length, 2);
        assert.equal(Boolean(q.target), i % 2 === 1);
        assert.notEqual(q.answers[0][0], q.answers[1][0]);
        assert.notEqual(q.answers[0][1], q.answers[1][1]);
        if (i === 2) variants.add(q.es);
        const choice = (mask >> i) & 1;
        const turn = game.reply(choice);
        assert.equal(turn.correct, !q.target || q.answers[choice] === q.target);
        assert.ok(turn.answer[0] && turn.answer[1]);
        if (i % 2 === 0) {
          assert.ok(game.question.es.startsWith(turn.answer[2]));
          assert.ok(game.question.fr.startsWith(turn.answer[3]));
        }
      }
      assert.equal(game.question, null);
      assert.equal(game.reply(0), undefined);
      assert.equal(game.turns.length, 4);
    }
  }
  assert.equal(variants.size, 3);
}

for (const choice of [0, 1]) {
  const game = makeDialogue(3);
  const first = game.reply(choice);
  assert.match(first.es, /qué entrenas hoy/);
  assert.match(game.question.es, first.answer[0].includes('piernas') ? /piernas/ : /aire libre/);
  game.reply(0);
  game.reply(0);
  assert.match(game.question.es, /correr al parque\. ¿Te animas\?/);
  assert.ok(game.question.answers.some(([answer]) => answer.includes('¿A qué hora nos vemos?')));
  assert.ok(game.question.answers.some(([answer]) => answer.includes('el domingo')));
}
