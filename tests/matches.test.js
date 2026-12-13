import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBoard, getMatchSlots, mount, moveMatch, questions } from '../src/matches.js';

const matches = equation => new Set(getMatchSlots(equation).filter(slot => slot.occupied).map(slot => slot.id));
const between = (from, to) => [...from].filter(id => !to.has(id));

function solveByMoving(question) {
  const slots = getMatchSlots(question.start);
  const board = matches(question.start);
  const target = matches(question.solution);
  const added = between(target, board);
  const removed = between(board, target);
  assert.equal(added.length, question.moves);
  assert.equal(removed.length, question.moves);
  removed.forEach((id, index) => assert.equal(moveMatch(slots, board, id, added[index]), true));
  return board;
}

function solveGridWithinBudget(question) {
  const solved = [];
  const slots = getMatchSlots(question.start);
  const empty = slots.filter(slot => !slot.occupied).map(slot => slot.id);
  function* combinations(values, size, start = 0, chosen = []) {
    if (size === 0) { yield chosen; return; }
    for (let i = start; i <= values.length - size; i++) {
      yield* combinations(values, size - 1, i + 1, [...chosen, values[i]]);
    }
  }
  for (let moves = 0; moves <= question.moves; moves++) {
    for (const removed of combinations(question.start, moves)) {
      for (const added of combinations(empty, moves)) {
        const board = new Set([...question.start.filter(id => !removed.includes(id)), ...added]);
        if (checkBoard({ ...question, moves }, board).correct) solved.push({ board, moves });
      }
    }
  }
  return solved;
}

function solveWithinBudget(question) {
  const solved = [];
  const chars = Array.from(question.start);
  const original = chars.map(char => matches(char));
  const options = chars.map((char, i) => {
    const choices = char === '=' ? '=' : char === '+' || char === '-' ? '+-' : '0123456789';
    return Array.from(choices, glyph => {
      const target = matches(glyph);
      return { glyph, add: between(target, original[i]).length, remove: between(original[i], target).length };
    });
  });
  function visit(index, add, remove, equation) {
    if (add > question.moves || remove > question.moves) return;
    if (index === chars.length) {
      if (add === remove && checkBoard({ ...question, moves: remove }, matches(equation)).correct) {
        solved.push({ equation, moves: remove });
      }
      return;
    }
    for (const next of options[index]) visit(index + 1, add + next.add, remove + next.remove, equation + next.glyph);
  }
  visit(0, 0, 0, '');
  return solved;
}

test('expanded catalog has distinct puzzles across every difficulty', () => {
  assert.equal(questions.length, 45);
  assert.equal(new Set(questions.map(question => question.id)).size, 45);
  assert.equal(new Set(questions.map(question => JSON.stringify(question.start))).size, 45);
  assert.deepEqual(questions.filter(question => Array.isArray(question.start)).map(question => question.difficulty),
    ['low', 'low', 'low', 'low', 'medium', 'medium', 'high', 'high']);
  assert.deepEqual(Object.fromEntries(['low', 'medium', 'high'].map(difficulty => [
    difficulty, questions.filter(question => question.difficulty === difficulty).length,
  ])), { low: 22, medium: 12, high: 11 });
  for (const question of questions) {
    assert.equal(question.hints.length, 2);
    assert.notEqual(question.hints[0], question.hints[1]);
    for (const text of [question.title, question.prompt, question.answer, ...question.hints]) assert.ok(text.trim());
    if (typeof question.solution === 'string') assert.ok(question.answer.includes(question.solution.replaceAll('-', '−')));
  }
});

test('every suggested solution is reachable by legal moves at its minimum distance', () => {
  for (const question of questions) {
    assert.equal(checkBoard(question, matches(question.start)).correct, false, question.id);
    const board = solveByMoving(question);
    assert.deepEqual(board, matches(question.solution), question.id);
    assert.equal(checkBoard(question, board).correct, true, question.id);
    const geometry = Array.isArray(question.start);
    const solutions = geometry ? solveGridWithinBudget(question) : solveWithinBudget(question);
    assert.ok(solutions.some(candidate => geometry ? between(board, candidate.board).length === 0 :
      candidate.equation === question.solution), question.id);
    assert.ok(solutions.every(({ moves }) => moves === question.moves), question.id);
  }
});

test('validation accepts different equations with the correct number of moves', () => {
  const question = questions.find(({ start }) => start === '8+1=3');
  assert.notEqual(question.solution, '2+7=9');
  assert.deepEqual(checkBoard(question, matches('2+7=9')), { correct: true, message: '正确！2+7=9 成立。' });
  const multiDigit = questions.find(({ start }) => start === '55-34=33');
  assert.equal(checkBoard(multiDigit, matches('66-31=35')).correct, true);
});

test('geometry accepts alternate formations, counts big squares and rejects unused matches', () => {
  const high = questions.find(({ id }) => id === 'mt-checkerboard-squares');
  const alternate = new Set(high.start.filter(id => !['h10', 'h02', 'v01'].includes(id)));
  ['h20', 'v30', 'h21'].forEach(id => alternate.add(id));
  assert.equal(checkBoard(high, alternate).correct, true);
  assert.match(checkBoard({ ...high, moves: 0 }, matches(high.start)).message, /5 个完整/);
  const medium = questions.find(({ id }) => id === 'mt-nested-squares');
  assert.match(checkBoard(medium, matches(medium.solution)).message, /2 个正方形/);
  const start = ['h00', 'h01', 'v00', 'v10', 'h20'];
  assert.match(checkBoard({ start, moves: 0, target: 1 }, new Set(start)).message, /不在正方形的边上/);
});

test('validation distinguishes wrong arithmetic, incomplete glyphs, and incorrect move counts', () => {
  const question = questions[0];
  const slots = getMatchSlots(question.start);
  const occupied = matches(question.start);
  assert.match(checkBoard(question, matches('1-9=6')).message, /等式还不成立/);
  assert.equal(moveMatch(slots, occupied, '2:b', '2:e'), true);
  assert.match(checkBoard(question, occupied).message, /完整的数字/);
  const invalidOperator = matches(question.start);
  assert.equal(moveMatch(slots, invalidOperator, '1:h', '2:f'), true);
  assert.match(checkBoard(question, invalidOperator).message, /运算符/);
  assert.match(checkBoard(questions.find(q => q.id === 'mt-change-sign'), matches('5+1=6')).message, /恰好 1/);
  assert.match(checkBoard(question, matches(question.start)).message, /现在有 0/);
});

test('leading zeros, missing physical matches, unknown slots and tampered equals are illegal', () => {
  const withLeadingZeros = matches('01+1=02');
  const start = '71+1=88';
  const moves = between(matches(start), withLeadingZeros).length;
  assert.match(checkBoard({ start, moves }, withLeadingZeros).message, /不能以 0 开头/);
  const question = questions[0];
  const missing = matches(question.start);
  missing.delete('2:b');
  assert.match(checkBoard(question, missing).message, /保留所有火柴/);
  missing.add('0:z');
  assert.match(checkBoard(question, missing).message, /保留所有火柴/);
  const badEquals = matches(question.start);
  badEquals.delete('3:i');
  badEquals.add('2:f');
  assert.match(checkBoard(question, badEquals).message, /等号留在原位/);
});

test('moves preserve matches and are reversible; illegal moves do not mutate the board', () => {
  const question = questions[0];
  const slots = getMatchSlots(question.start);
  const original = matches(question.start);
  const board = new Set(original);
  for (const [from, to] of [['3:i', '2:f'], ['2:b', '3:j'], ['2:b', '2:c'], ['2:e', '2:f'], ['2:b', 'none']]) {
    assert.equal(moveMatch(slots, board, from, to), false);
    assert.deepEqual(board, original);
  }
  assert.equal(moveMatch(slots, board, '2:b', '2:f'), true);
  assert.equal(board.size, original.size);
  assert.equal(moveMatch(slots, board, '2:f', '2:b'), true);
  assert.deepEqual(board, original);
});

// Minimal DOM adapter for lifecycle tests in node --test (WebGL intentionally unavailable).
function boardFixture() {
  let hovered = null;
  class Element {
    children = [];
    dataset = {};
    style = {};
    attributes = new Map();
    handlers = new Map();
    classList = { add: value => { this.className = value; } };
    ownerDocument = doc;
    append(...children) { for (const child of children) { child.parent = this; this.children.push(child); } }
    prepend(child) { this.append(child); this.children.unshift(this.children.pop()); }
    setAttribute(name, value) { this.attributes.set(name, value); }
    removeAttribute(name) { this.attributes.delete(name); }
    getContext() { return null; }
    addEventListener(type, handler) { this.handlers.set(type, handler); }
    removeEventListener(type, handler) { if (this.handlers.get(type) === handler) this.handlers.delete(type); }
    contains(node) { return !!node && (node === this || this.children.some(child => child.contains(node))); }
    closest(selector) { return selector === '.' + this.className ? this : this.parent?.closest(selector); }
    getBoundingClientRect() { return { left: 0, top: 0 }; }
    setPointerCapture(pointer) { this.captured = pointer; }
    remove() { this.parent.children = this.parent.children.filter(child => child !== this); }
  }
  const doc = {
    defaultView: null, createElement: () => new Element(), createElementNS: () => new Element(),
    elementFromPoint: () => hovered,
  };
  return { container: new Element(), hover: node => { hovered = node; } };
}

test('mounted fallback board supports tap, drag, reveal and destroy', () => {
  const { container, hover } = boardFixture();
  const checks = [];
  let reveals = 0;
  const question = questions[0];
  const board = mount(container, question, { onCheck: result => checks.push(result), onReveal: () => reveals++ });
  const [root] = container.children;
  const [stage] = root.children;
  const [art] = stage.children;
  assert.equal(art.className, 'mt-art');
  const slot = id => stage.children.find(node => node.dataset.slot === id);
  const source = slot('2:b');
  const destination = slot('2:f');
  const send = (type, target, detail = {}) => stage.handlers.get(type)({ target, ...detail });
  assert.equal(board.check().correct, false);
  send('click', source);
  assert.equal(source.attributes.get('aria-pressed'), 'true');
  send('click', destination);
  assert.equal(board.check().correct, true);
  assert.equal(destination.dataset.state, 'filled');

  const touch = { pointerId: 2, button: 0, isPrimary: true, clientX: 10, clientY: 10 };
  send('pointerdown', destination, touch);
  send('pointermove', destination, { ...touch, clientX: 35 });
  assert.equal(stage.captured, touch.pointerId);
  hover(source);
  send('pointerup', stage, { ...touch, clientX: 35 });
  send('click', source, { detail: 1 });
  assert.equal(source.attributes.get('aria-pressed'), 'false');
  assert.equal(board.check().correct, false);

  board.reveal();
  assert.equal(reveals, 1);
  assert.equal(stage.attributes.get('aria-label'), '火柴等式：1+5=6');
  assert.equal(board.check().correct, true);
  assert.deepEqual(checks.map(result => result.correct), [false, true, false, true]);
  board.destroy();
  board.destroy();
  assert.equal(stage.handlers.size, 0);
  assert.deepEqual(container.children, []);
});
