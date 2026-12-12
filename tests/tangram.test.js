import test from 'node:test';
import assert from 'node:assert/strict';
import { mount, piecePolygon, questions, validatePlacement } from '../src/tangram.js';

// Compare silhouettes after translation, rotation, or reflection, ignoring
// which boundary vertex was listed first.
function outlineKey(outline) {
  // Discard extra vertices on straight edges so snapping/authoring grids
  // cannot make a rotated or mirrored duplicate look like a new puzzle.
  outline = outline.filter(([x, y], i, points) => {
    const [a, b] = points[(i + points.length - 1) % points.length];
    const [c, d] = points[(i + 1) % points.length];
    return Math.abs((x - a) * (d - y) - (y - b) * (c - x)) > 1e-7;
  });
  const alternatives = [];
  for (const direction of [-1, 1]) {
    for (let turn = 0; turn < 8; turn++) {
      const angle = turn * Math.PI / 4;
      const c = Math.cos(angle), s = Math.sin(angle);
      const transformed = outline.map(([x, y]) => [x * direction * c - y * s, x * direction * s + y * c]);
      const minX = Math.min(...transformed.map(p => p[0])), minY = Math.min(...transformed.map(p => p[1]));
      const vertices = transformed.map(([x, y]) => [Math.round((x - minX) * 1e6), Math.round((y - minY) * 1e6)].join(','));
      for (const order of [vertices, vertices.slice().reverse()]) {
        for (let i = 0; i < order.length; i++) alternatives.push([...order.slice(i), ...order.slice(0, i)].join(';'));
      }
    }
  }
  return alternatives.sort()[0];
}

const square = questions.find(({ id }) => id === 'tg-square');
const fish = questions.find(({ id }) => id === 'tg-fish');
const boat = questions.find(({ id }) => id === 'tg-boat');

function attempt(question, edit = () => {}) {
  const poses = question.solution.map(pose => ({ ...pose }));
  edit(poses);
  return validatePlacement(question, poses);
}

test('tangram expansions retain existing progress IDs and add distinct silhouettes', () => {
  const byId = new Set(questions.map(q => q.id));
  assert.equal(byId.size, questions.length);
  for (const key of ['square', 'triangle', 'rectangle', 'trapezoid', 'parallelogram', 'hexagon',
    'bevel', 'bar', 'boat', 'fish', 'hourglass', 'sign', 'pentagon-house', 'rocket', 'cat', 'rabbit', 'swan', 'runner']) {
    assert.ok(byId.has('tg-' + key), key);
  }
  const seen = new Map();
  for (const q of questions) {
    const key = outlineKey(q.outline);
    assert.ok(!seen.has(key), q.id + ' duplicates ' + seen.get(key));
    seen.set(key, q.id);
  }
  for (const difficulty of ['low', 'medium', 'high']) {
    assert.ok(questions.filter(q => q.difficulty === difficulty).length >= 4);
  }
  assert.equal(questions.find(q => q.id === 'tg-pentagon-house')?.outline.length, 5);
  for (const q of questions) {
    assert.ok(q.title && q.prompt && q.answer, q.id);
    assert.equal(q.hints.length, 2, q.id);
    assert.ok(q.hints.every(hint => typeof hint === 'string' && hint.trim().length > 0), q.id);
    assert.notEqual(...q.hints);
    assert.ok(q.guides.every(i => Number.isInteger(i) && i >= 0 && i < 7));
  }
});

test('the bank contains all 13 distinct classical convex tangrams', () => {
  const convex = questions.filter(({ outline }) => {
    const turns = outline.map(([x, y], i) => {
      const [a, b] = outline[(i + 1) % outline.length];
      const [c, d] = outline[(i + 2) % outline.length];
      return (a - x) * (d - b) - (b - y) * (c - a);
    });
    return turns.every(turn => turn >= -1e-7) || turns.every(turn => turn <= 1e-7);
  });
  assert.equal(convex.length, 13, convex.map(q => q.id).join(', '));
});

test('all reference solutions tile their silhouette, including concave targets', () => {
  for (const q of questions) assert.equal(attempt(q).correct, true, q.id);
});

test('a rotated geometric tiling and swapped identical pieces need no solution data', () => {
  const rotated = square.solution.map(({ x, y, turn, flipped }) => ({ x: 4 - y, y: x, turn: turn + 2, flipped }));
  [rotated[0], rotated[1]] = [rotated[1], rotated[0]];
  [rotated[3], rotated[4]] = [rotated[4], rotated[3]];
  assert.notDeepEqual(rotated, square.solution);
  assert.deepEqual(validatePlacement({ outline: square.outline }, rotated).correct, true);
});

test('45-degree alternate orientations also validate in a rotated frame', () => {
  const rotation = ([x, y]) => [(x - y) * Math.SQRT1_2, (x + y) * Math.SQRT1_2];
  const outline = square.outline.map(rotation);
  const poses = square.solution.map(({ x, y, turn, flipped }) => {
    const [u, v] = rotation([x, y]);
    return { x: u, y: v, turn: turn + 1, flipped };
  });
  assert.equal(validatePlacement({ outline }, poses).correct, true);
});

test('overlap invalidates a placement even when every piece stays inside', () => {
  const result = attempt(square, poses => { poses[1] = { ...poses[0] }; });
  assert.equal(result.correct, false);
  assert.match(result.message, /重叠/);
});

test('rejects spill outside the silhouette and into a concave notch', () => {
  assert.match(attempt(square, poses => { poses[0].y -= 0.02; }).message, /轮廓/);
  // Push the red large triangle towards the tail notch, remaining in the box.
  assert.match(attempt(fish, poses => { poses[0].x += 0.2; poses[0].y += 0.2; }).message, /轮廓/);
});

test('checks the orientation of a flipped parallelogram using its actual corners', () => {
  const pose = boat.solution[6];
  assert.equal(pose.flipped, true);
  assert.notDeepEqual(piecePolygon(6, pose), piecePolygon(6, { ...pose, flipped: false }));
  assert.equal(attempt(boat, poses => { poses[6].flipped = false; }).correct, false);
});

test('partial, sparse, or non-finite input cannot pass', () => {
  assert.equal(validatePlacement(square, square.solution.slice(1)).correct, false);
  assert.equal(validatePlacement(square, Array(7)).correct, false);
  assert.equal(attempt(square, poses => { poses[3].x = NaN; }).correct, false);
});

test('mouse drag, touch placement, transforms and reveal share one game state', t => {
  let trace, strokes, capture, resizeObserverDisconnected;
  const grainTiles = [], patterns = [];
  const ctx = {
    createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w }; },
    getImageData() { return grainTiles[0]; },
    putImageData(image) { grainTiles.push(image); },
    createPattern(tile) { patterns.push(tile); return {}; },
    setTransform() {}, beginPath() { this.points = []; }, closePath() {}, stroke() { strokes++; },
    moveTo(x, y) { this.points.push([x, y]); }, lineTo(x, y) { this.points.push([x, y]); },
    fill() { trace.push(this.points); }, fillRect() { trace = []; strokes = 0; },
  };
  class Node extends EventTarget {
    constructor() { super(); this.style = {}; this.children = []; }
    append(...children) { for (const child of children) child.parent = this; this.children.push(...children); }
    add(child) { this.append(child); }
    remove() { this.parent.children = this.parent.children.filter(child => child !== this); }
    setAttribute() {}
    getContext(type) { return type === '2d' ? ctx : null; }
    getBoundingClientRect() { return { left: 17, top: 29, width: 424, height: 400 }; }
    setPointerCapture(id) { capture = id; }
    hasPointerCapture(id) { return capture === id; }
    releasePointerCapture(id) { if (capture === id) capture = null; }
  }
  const browser = {
    document: { createElement: () => new Node() },
    Option: class { constructor(text, value) { Object.assign(this, { text, value }); } },
    ResizeObserver: class { observe() {} disconnect() { resizeObserverDisconnected = true; } },
  };
  const saved = Object.fromEntries(Object.keys(browser).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(browser)) Object.defineProperty(globalThis, key, { value, configurable: true });
  t.after(() => {
    for (const [key, descriptor] of Object.entries(saved)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  const root = new Node(), results = [];
  let reveals = 0;
  const game = mount(root, square, { onCheck: result => results.push(result), onReveal: () => reveals++ });
  const [, stage, toolbar] = root.children[0].children;
  const [canvas] = stage.children;
  const [picker, counterclockwise, clockwise, flip] = toolbar.children;
  assert.equal(grainTiles.length, 8, 'one raw grain and seven colored grains');
  assert.equal(patterns.length, 7);
  const grainVariation = ({ data, width }, dx, dy) => {
    let variation = 0;
    for (let y = 0; y < width - dy; y++) for (let x = 0; x < width - dx; x++) {
      const i = (y * width + x) * 4;
      variation += Math.abs(data[i] - data[i + (dy * width + dx) * 4]);
    }
    return variation;
  };
  for (const tile of grainTiles.slice(1)) {
    assert.ok(grainVariation(tile, 0, 2) > 2 * grainVariation(tile, 2, 0), 'wood texture has a distinct direction');
  }
  assert.equal(canvas.style.touchAction, 'manipulation');
  assert.equal(stage.children.length, 1);
  assert.equal(counterclockwise.disabled, true);
  assert.equal(game.check().correct, false);

  assert.equal(strokes, 8, 'only the outline and seven pieces, even on low difficulty');
  const red = trace[1]; // target fill is first, then red is first in the tray stack
  const [[a, b], [c, d], [e, f]] = red;
  const [unitsW, unitsH] = stage.style.aspectRatio.split(' / ').map(Number);
  const { width, height, left, top } = canvas.getBoundingClientRect();
  const x = left + (a + c + e) / 3 / unitsW * width;
  const y = top + (b + d + f) / 3 / unitsH * height;
  function touchIsConsumed(clientX, clientY) {
    const touches = [{ clientX, clientY }];
    return !canvas.dispatchEvent(Object.assign(new Event('touchstart', { cancelable: true }), {
      touches, changedTouches: touches,
    }));
  }
  assert.equal(touchIsConsumed(x, y), true, 'a piece touch takes priority over page scroll');
  assert.equal(touchIsConsumed(left + 1, top + 1), false, 'empty wood allows native scrolling');
  function mouse(type, clientX, clientY) {
    canvas.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
      pointerId: 4, pointerType: 'mouse', button: 0, clientX, clientY,
    }));
  }
  mouse('pointerdown', x, y);
  mouse('pointerup', x + 2, y + 1); // small finger jitter still counts as a tap
  const tapped = trace.at(-1);
  assert.notDeepEqual(tapped, red);
  counterclockwise.dispatchEvent(new Event('click'));
  clockwise.dispatchEvent(new Event('click'));
  const near = (first, second) => first.forEach((point, i) => point.forEach((v, j) => {
    assert.ok(Math.abs(v - second[i][j]) < 1e-6);
  }));
  near(tapped, trace.at(-1)); // tap matches the clockwise button
  counterclockwise.dispatchEvent(new Event('click'));

  mouse('pointerdown', x, y);
  assert.equal(capture, 4);
  assert.equal(picker.value, '0');
  mouse('pointermove', x + 20, y - 40);
  mouse('pointerup', x + 20, y - 40);
  assert.equal(capture, null);
  const moved = trace.at(-1);
  assert.notDeepEqual(moved, red);
  const edge = points => points[0].map((v, i) => points[1][i] - v);
  near([edge(moved)], [edge(red)]); // dropping never also rotates the piece
  clockwise.dispatchEvent(new Event('click'));
  const rotated = trace.at(-1);
  assert.notDeepEqual(rotated, moved);
  flip.dispatchEvent(new Event('click'));
  assert.notDeepEqual(trace.at(-1), rotated);

  game.reveal();
  game.reveal();
  assert.equal(reveals, 1);
  const revealedPoint = trace[1].reduce(([x, y], [a, b]) => [x + a / 3, y + b / 3], [0, 0]);
  assert.equal(touchIsConsumed(left + revealedPoint[0] / unitsW * width, top + revealedPoint[1] / unitsH * height), false,
    'visible pieces no longer claim a gesture after revealing the answer');
  assert.equal(results.length, 1);
  assert.equal(game.check().correct, true);
  assert.equal(results.at(-1).correct, true);
  assert.equal(picker.disabled, true);
  game.destroy();
  assert.equal(resizeObserverDisconnected, true);
  assert.equal(root.children.length, 0);
  const auto = [];
  const remounted = mount(root, square, { onSolved: result => auto.push(result) });
  const [, practiceStage, practiceToolbar] = root.children[0].children;
  const [practiceCanvas] = practiceStage.children;
  const [practicePicker, turnLeft, , turnOver] = practiceToolbar.children;
  const center = points => [0, 1].map(i => points.reduce((sum, p) => sum + p[i], 0) / points.length);
  const place = (type, x, y) => practiceCanvas.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
    pointerId: 5, pointerType: 'touch', isPrimary: true, button: 0, clientX: left + x / unitsW * width, clientY: top + y / unitsH * height,
  }));
  const startingTurns = [1, 7, 0, 0, 4, 1, 3];
  assert.equal(remounted.check().correct, false);
  for (const [i, goal] of square.solution.entries()) {
    practicePicker.value = String(i);
    practicePicker.dispatchEvent(new Event('change'));
    for (let n = (goal.turn - startingTurns[i] + 8) % 8; n > 0; n--) turnLeft.dispatchEvent(new Event('click'));
    if (goal.flipped) turnOver.dispatchEvent(new Event('click'));
    const [u, v] = center(piecePolygon(i, goal));
    place('pointerdown', u + 3.3, 4.5 - v);
    assert.equal(auto.length, 0, 'no success until the last piece is released');
    place('pointerup', u + 3.3, 4.5 - v);
  }
  assert.equal(auto.length, 1);
  assert.equal(auto[0].correct, true);
  remounted.destroy();
  const demo = mount(root, square, { onSolved: result => auto.push(result) });
  for (let i = 0; i < 7; i++) demo.hint();
  demo.reveal();
  assert.equal(auto.length, 1, 'neither assisted placements nor reveal emits manual success');
  demo.destroy();
});
