import test from 'node:test';
import assert from 'node:assert/strict';
import * as tangram from '../src/tangram.js';
import * as matches from '../src/matches.js';
import * as patterns from '../src/patterns.js';

for (const [category, game] of Object.entries({ tangram, matches, patterns })) {
  const expectedCounts = category === 'tangram' ? { low: 10, medium: 11, high: 11 } :
    category === 'matches' ? { low: 22, medium: 12, high: 11 } : { low: 8, medium: 8, high: 8 };
  test(category + ' exposes complete questions in all three difficulty groups', () => {
    assert.equal(typeof game.mount, 'function');
    assert.equal(game.questions.length, Object.values(expectedCounts).reduce((total, count) => total + count, 0));
    const unique = new Set();
    const counts = { low: 0, medium: 0, high: 0 };
    for (const q of game.questions) {
      assert.ok(typeof q.id === 'string' && q.id !== '' && !unique.has(q.id));
      unique.add(q.id);
      for (const field of ['title', 'prompt', 'answer']) assert.ok(typeof q[field] === 'string' && q[field].trim(), q.id + ': ' + field);
      assert.ok(Object.hasOwn(counts, q.difficulty), q.id + ': difficulty');
      counts[q.difficulty]++;
      assert.ok(Array.isArray(q.hints));
      assert.equal(q.hints.length, 2);
      assert.notEqual(q.hints[0], q.hints[1]);
      assert.ok(q.hints.every(hint => typeof hint === 'string' && hint.trim()));
    }
    assert.deepEqual(counts, expectedCounts);
  });
}
