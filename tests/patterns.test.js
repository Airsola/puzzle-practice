import assert from 'node:assert/strict';
import test from 'node:test';
import { mount, questions } from '../src/patterns.js';

const known = {
  'pattern-lanterns': '黄色菱形灯笼',
  'pattern-picnic': '梨子',
  'pattern-steps': '4级台阶',
  'pattern-spinner': '朝左的箭头',
  'pattern-rabbit-jumps': '16',
  'pattern-odd-groups': '6个方形',
  'pattern-hundred-window': '35',
  'pattern-find-mistake': '浅色方形',
  'pattern-submarine': '6',
  'pattern-reflection': '小屋',
  'pattern-badges': '蓝色方形',
  'pattern-alternating-steps': '23和25',
  'pattern-two-box-sum': '13',
  'pattern-shared-fences': '16',
  'pattern-two-lights': '12',
  'pattern-frog': '15',
  'pattern-double-then-one': '47',
  'pattern-row-column-check': '16',
  'pattern-border-walk': '10',
  'pattern-triangle-dots': '10个三角点',
  'pattern-orchard-grid': '13',
  'pattern-machines': '11',
  'pattern-seashore': '贝壳',
  'pattern-shifting-tiles': '红色方形',
};

test('24 unique Chinese pattern questions with eight per difficulty', () => {
  assert.equal(questions.length, 24);
  assert.equal(new Set(questions.map(({ id }) => id)).size, 24);
  assert.equal(new Set(questions.map(({ title }) => title)).size, 24);
  const counts = { low: 0, medium: 0, high: 0 };
  for (const question of questions) {
    assert.ok(Object.hasOwn(counts, question.difficulty));
    counts[question.difficulty]++;
    assert.match(question.title, /\p{Script=Han}/u);
    assert.match(question.prompt, /\p{Script=Han}/u);
    assert.match(question.explanation, /\p{Script=Han}/u);
    assert.equal(question.hints.length, 2);
    for (const hint of question.hints) assert.match(hint, /\p{Script=Han}/u);
    assert.notEqual(question.hints[0], question.hints[1]);
    assert.equal(new Set(question.choices.map(({ label }) => label)).size, 4);
    assert.equal(question.choices.filter(({ label }) => label === question.answer).length, 1);
  }
  assert.deepEqual(counts, { low: 8, medium: 8, high: 8 });
});

test('answer key matches all twenty-four questions', () => {
  assert.deepEqual(Object.fromEntries(questions.map(({ id, answer }) => [id, answer])), known);
});

const byId = Object.fromEntries(questions.map((question) => [question.id, question]));
const labels = (marks) => marks.map(({ label }) => label);
const values = (marks) => labels(marks).map(Number);

test('artwork and numbers support the intended rules', () => {
  const verify = (id, solve) => {
    const question = byId['pattern-' + id];
    assert.equal(solve(question.board), question.answer, question.title);
  };
  verify('lanterns', ({ items }) => items[(items.length - 1) % 2].label);
  verify('picnic', ({ items }) => items[0][items.at(-1).findIndex(({ label }) => label === '空格')].label);
  verify('steps', ({ items }) => (parseInt(items.at(-2).label, 10) + 1) + '级台阶');
  verify('spinner', ({ items }) => {
    const directions = ['上', '右', '下', '左'];
    const previous = directions.indexOf(items.at(-2).label[1]);
    return '朝' + directions[(previous + 1) % 4] + '的箭头';
  });
  verify('submarine', ({ rows }) => {
    const [, previous, last] = values(rows[1]);
    return String(last + (last - previous));
  });
  verify('reflection', ({ items }) => items[items.length - 1 - items.findIndex(({ label }) => label === '空格')].label);
  verify('badges', ({ items }) => items.at(-4).label.slice(0, 2) + items.at(-3).label.slice(2));
  verify('frog', ({ items }) => {
    const [, , previous, last] = values(items);
    return String(last + (last - previous) + 1);
  });
  verify('orchard-grid', ({ rows, rowLabels, columnLabels }) => {
    for (const [y, row] of rows.entries()) {
      for (const [x, { label }] of row.entries()) {
        if (label !== '空格') assert.equal(Number(label), Number(rowLabels[y]) + Number(columnLabels[x]));
      }
    }
    const y = rows.findIndex((row) => labels(row).includes('空格'));
    const x = labels(rows[y]).indexOf('空格');
    return String(Number(rowLabels[y]) + Number(columnLabels[x]));
  });
  verify('machines', ({ items }) => {
    const [, , , previous, , next] = values(items);
    assert.equal(previous + 1, next / 2);
    return String(next / 2);
  });
  verify('seashore', ({ items }) => items[0][(18 - 1) % items[0].length].label);
  verify('shifting-tiles', ({ rows }) => {
    for (let i = 1; i < rows.length - 1; i++) {
      const [first, ...rest] = labels(rows[i - 1]);
      assert.deepEqual(labels(rows[i]), [...rest, first]);
    }
    const destination = labels(rows.at(-1)).indexOf('空格');
    return rows.at(-2)[(destination + 1) % rows.at(-2).length].label;
  });
});

function fakeDocument() {
  const choices = Array.from({ length: 4 }, () => {
    const tag = { hidden: true };
    return { tag, classList: new Set(), querySelector: () => tag };
  });
  let selected = null;
  const container = {
    ownerDocument: {
      createElement: () => ({
        querySelector: () => selected,
        querySelectorAll: () => choices,
        remove() { this.removed = true; },
      }),
    },
    replaceChildren(root) { this.root = root; },
  };
  return { container, choices, select: (index) => { selected = { value: String(index) }; } };
}

test('mount delegates feedback to the shell and reveal highlights only the answer', () => {
  const { container, choices, select } = fakeDocument();
  const checked = [];
  let revealed = 0;
  const game = mount(container, byId['pattern-lanterns'], {
    onCheck: (result) => checked.push(result),
    onReveal: () => revealed++,
  });
  assert.match(container.root.innerHTML, /role="img" aria-label="红色圆灯笼/);
  assert.ok(container.root.innerHTML.includes('<legend>选一个答案</legend>'));
  assert.equal((container.root.innerHTML.match(/type="radio"/g) || []).length, 4);
  assert.match(game.check().message, /先选/);
  select(0);
  assert.equal(game.check().correct, false);
  select(2);
  assert.equal(game.check().correct, true);
  assert.equal(checked.length, 3);
  game.reveal();
  game.reveal();
  assert.deepEqual(choices.map((choice) => choice.classList.has('patterns__choice--correct')), [false, false, true, false]);
  assert.deepEqual(choices.map((choice) => choice.tag.hidden), [true, true, false, true]);
  assert.equal(revealed, 1);
  game.destroy();
  assert.equal(container.root.removed, true);
  assert.equal(game.check().correct, false);
});
