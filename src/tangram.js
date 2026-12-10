import * as THREE from 'three';

const EPSILON = 1e-7;
const STEP = Math.PI / 4;
const palette = ['#ef6b63', '#4581e8', '#20a987', '#e8a526', '#a474e3', '#e86caa', '#19a7bf'];
const names = ['红色大三角形', '蓝色大三角形', '绿色中三角形', '黄色小三角形', '紫色小三角形', '粉色正方形', '青色平行四边形'];
const large = [[0, 0], [2, 2], [-2, 2]];
const small = [[0, 0], [1, 1], [-1, 1]];
export const pieceShapes = [large, large, [[0, 0], [2, 0], [0, 2]], small, small,
  [[0, 0], [1, -1], [2, 0], [1, 1]], [[0, 0], [2, 0], [3, 1], [1, 1]]];

// Coordinates use y-up. Each solution row is x, y, eighth-turns counterclockwise,
// and (when needed) reflection in the piece's local x coordinate before rotation.
const fullGuides = [0, 1, 2, 3, 4, 5, 6];
const square = [[2,2,4],[2,2,2],[4,4,2,1],[1,3,0],[2,2,6],[1,3,0],[4,0,2]];
const triangle = [[2,2,4],[6,2,4],[4,2,2,1],[3,3,4],[6,2,2],[3,3,0],[5,3,2,1]];
const rectangle = [[2,0,0],[2,4,4],[4,4,2,1],[3,5,4],[6,4,2],[3,5,0],[5,5,2,1]];
const trapezoid = [[2,2,4],[2,2,2],[2,4,2,1],[3,3,2],[4,2,4],[2,2,0],[6,0,0,1]];
const bank = [
  ['square', '正方形', 'low', [[0,0],[4,0],[4,4],[0,4]], square, fullGuides,
    '两块大三角形各占正方形的一整条边。', '先拼左边和下边：两块大三角形的直角都指向方形中心。',
    '红、蓝大三角形贴住下边和左边；绿中三角形填右上角。粉正方形是中间偏左上的菱形，黄色补粉色左上方，紫色在中心右边，青色拼出右侧竖边。'],
  ['triangle', '大三角形', 'low', [[0,0],[8,0],[4,4]], triangle, fullGuides,
    '把两块大三角形放在同一条长边上。', '让两块大三角形的斜边分别占底边的一半，直角朝上。',
    '红、蓝沿底边并排；绿色中三角形的顶点落在底边中点。粉色菱形正好占顶尖，黄色填它的左下方；翻转青色拼中心竖缝，紫色补它的右边。'],
  ['rectangle', '斜放的长方形', 'low', [[0,2],[4,6],[6,4],[2,0]], rectangle, fullGuides,
    '它虽然斜着放，四个角仍然都是直角。', '红色大三角形的直角放在最低点；蓝色大三角形紧贴红色，朝下。',
    '红、蓝大三角形填满左边一半，绿色贴在它们右边。粉色菱形贴上边，黄色在它下方，翻转后的青色接在粉色右边，紫色补最右角。'],
  ['trapezoid', '直角梯形', 'low', [[0,0],[6,0],[2,4],[0,4]], trapezoid, fullGuides,
    '先找唯一又直又长的竖边。', '蓝色大三角形的斜边拼出整条左边，红色大三角形贴底边。',
    '红、蓝填左下半部，绿色填短顶边。粉色菱形居中，黄色补它的右上角，紫色补粉色的右下方，翻转青色填出右下尖角。'],
  ['parallelogram', '斜斜的平行四边形', 'medium', [[0,0],[4,0],[8,4],[4,4]],
    [[2,2,4],[6,2,0],...triangle.slice(2)], [0],
    '两块大三角形分别靠在上下两条平行边上。', '红色大三角形在左下，蓝色在右上；它们的直角都指向内部。',
    '红贴左下底边，蓝贴右上顶边；绿色补红色右边的空隙。粉色菱形贴住左上斜边，黄色紧贴粉色左下方；翻转青色拼出中心竖缝，紫色贴青色右边。'],
  ['hexagon', '六角宝石', 'medium', [[2,0],[4,0],[6,2],[4,4],[2,4],[0,2]],
    [[4,0,0],[4,4,4],[2,0,0],[1,1,6],[2,2,0],[0,2,0],[1,3,0]], [0],
    '右半块宝石可以由两块相同的拼片组成。', '两块大三角形在右侧上下相对，共用一条横边。',
    '红、蓝在右侧合成大菱形；绿色拼左下底边，黄色补最左下斜角，粉色菱形对准左尖，紫色紧靠其右上边，青色填左上顶边。'],
  ['bevel', '切角徽章', 'medium', [[0,0],[2,0],[5,3],[5,5],[3,5],[0,2]],
    [[2,0,0],[2,4,4],[0,0,0],[4,4,0],[3,3,6],[2,4,0],[5,5,2,1]], [0],
    '这个六边形有一对特别短的竖边和一对特别长的斜边。', '把红色大三角形的直角放在底边右端，再把蓝色大三角形倒过来贴在它上方。',
    '红、蓝在中左部拼成大菱形，绿色填左下短边；粉色菱形贴左上斜边，紫色贴粉色下方，黄色补顶边，翻转青色拼出右边短竖边。'],
  ['bar', '双切角长条', 'medium', [[1,0],[5,0],[7,2],[6,3],[2,3],[0,1]],
    [[2,3,4],[4,1,0],[5,0,0,1],[1,0,0],[6,1,2],[5,2,0],[1,0,0]], [0],
    '左右尖端都太窄，先找中间可以放大三角形的位置。', '红色大三角形的直角贴左上角；蓝色大三角形倒过来，斜边沿着整条顶边。',
    '红蓝的大三角形拼出顶部，绿色横贴底边。青色从底边左端向右斜，黄色补最左端；粉色菱形补最右端，紫色贴在粉色下方。'],
  ['boat', '单帆船', 'high', [[0,2],[2,0],[4,0],[6,2],[4,2],[4,6]],
    [[2,4,6],[4,0,0],[2,0,0],[1,1,6],[2,4,4],[0,2,0],[4,2,0,1]], [],
    '帆和船身各用一块大三角形。', '红色大三角形的斜边竖起来形成右侧的帆边；蓝色大三角形的直角放在船底右端。',
    '红色撑起帆，紫色补帆的左下方；蓝色向上拼船身，绿色托住船底，黄色补左下边。粉色菱形占左尖，翻转青色横放在帆的下沿。'],
  ['fish', '深尾小鱼', 'high', [[0,2],[2,0],[6,0],[4,2],[6,4],[2,4]],
    [[4,2,4],[4,2,0],[2,2,2,1],[1,3,4],[4,2,2],[1,3,0],[3,3,2,1]], [],
    '鱼尾的缺口顶点是两块大三角形对齐的位置。', '两块大三角形的直角相接，红色斜边朝下，蓝色斜边朝上。',
    '红、蓝夹住尾部缺口；绿色填鱼头下边，粉色菱形贴鱼头上边。黄色在粉色的左下方，紫色连接上下鱼身，翻转青色补下方的中段。'],
  ['hourglass', '沙漏', 'high', [[0,0],[6,0],[4,2],[6,4],[0,4],[2,2]],
    [[2,2,4],[2,2,0],[4,0,0],[3,1,6],[4,2,0],[2,2,0],[3,3,0]], [],
    '先拼出沙漏左侧的两个斜面。', '两块大三角形的直角在左侧缺口相碰；给中间留出一块菱形。',
    '红、蓝在左侧上下相对；粉色菱形从左侧缺口通向右侧缺口。绿色补右下边，青色补右上边，黄色和紫色分别补下方、上方剩余的小空隙。'],
  ['sign', '缺角路标', 'high', [[0,0],[4,0],[4,4],[2,6],[0,4],[2,2]],
    [square[0],[2,6,4],...square.slice(2)], [],
    '最上面像一个屋顶，下面左边有一个缺口。', '把蓝色大三角形单独用作尖顶；红色大三角形沿着整条底边。',
    '蓝色尖顶压住整条横接缝；绿中三角形补尖顶下方右边，粉色菱形对着左侧缺口。黄色接粉色的左上边，紫色在中部，青色补右下方。'],
];

export const questions = bank.map(([key, title, difficulty, outline, placement, guides, first, second, answer]) => ({
  id: 'tg-' + key, title, difficulty,
  prompt: '用全部七块拼片填满「' + title + '」的轮廓。拼片不能重叠，也不能超出边界。',
  hints: [first, second], answer, outline, guides,
  solution: placement.map(([x, y, turn, flip]) => ({ x, y, turn, flipped: !!flip })),
}));

export function piecePolygon(index, { x, y, turn, flipped }) {
  const cos = Math.cos(turn * STEP), sin = Math.sin(turn * STEP);
  return pieceShapes[index].map(([u, v]) => {
    if (flipped) u = -u;
    return [x + u * cos - v * sin, y + u * sin + v * cos];
  });
}

const cross = ([ax, ay], [bx, by], [x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
const signedArea = polygon => polygon.reduce((sum, [x, y], i) => {
  const [u, v] = polygon[(i + 1) % polygon.length];
  return sum + x * v - y * u;
}, 0) / 2;
const area = polygon => Math.abs(signedArea(polygon));
const ccw = polygon => signedArea(polygon) < 0 ? polygon.slice().reverse() : polygon;

// Clip a convex piece by one convex polygon. The outline may be concave, so
// triangulate it first and sum the intersection areas of its disjoint triangles.
function intersectArea(subject, clip) {
  const edges = ccw(clip);
  let polygon = subject;
  for (let i = 0; i < edges.length && polygon.length; i++) {
    const a = edges[i], b = edges[(i + 1) % edges.length];
    const prev = polygon;
    polygon = [];
    let p = prev.at(-1), dp = cross(a, b, p);
    for (const q of prev) {
      const dq = cross(a, b, q);
      if ((dp >= 0) !== (dq >= 0)) {
        const t = dp / (dp - dq);
        polygon.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
      if (dq >= 0) polygon.push(q);
      p = q;
      dp = dq;
    }
  }
  return area(polygon);
}

export function validatePlacement(question, poses) {
  if (poses.length !== pieceShapes.length || !pieceShapes.every((_, i) => {
    const p = poses[i];
    return p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isInteger(p.turn);
  })) return { correct: false, message: '请摆放全部七块拼片后再检查。' };

  const polygons = poses.map((pose, index) => piecePolygon(index, pose));
  const outline = question.outline;
  const triangles = THREE.ShapeUtils.triangulateShape(outline.map(p => new THREE.Vector2(...p)), [])
    .map(indices => indices.map(i => outline[i]));
  for (const [i, polygon] of polygons.entries()) {
    const coveredArea = triangles.reduce((sum, tri) => sum + intersectArea(polygon, tri), 0);
    if (area(polygon) - coveredArea > EPSILON) {
      return { correct: false, message: names[i] + '还没有完全放进轮廓内。' };
    }
    if (polygons.slice(0, i).some(other => intersectArea(polygon, other) > EPSILON)) {
      return { correct: false, message: '拼片有重叠，把它们分开再试试。' };
    }
  }
  // Seven fixed-area pieces inside the outline with disjoint interiors cover
  // it iff their total area matches it. No reference placement is consulted.
  const correct = Math.abs(area(outline) - polygons.reduce((sum, p) => sum + area(p), 0)) <= EPSILON;
  return { correct, message: correct ? '拼对了！七块拼片恰好填满轮廓。' : '轮廓里还有空隙。' };
}

const boundsOf = polygon => polygon.reduce((b, [x, y]) => ({
  left: Math.min(b.left, x), right: Math.max(b.right, x),
  bottom: Math.min(b.bottom, y), top: Math.max(b.top, y),
}), { left: Infinity, right: -Infinity, bottom: Infinity, top: -Infinity });
const poseAt = (turn, flipped = false) => ({ x: 0, y: 0, turn, flipped });
const centroid = polygon => polygon.reduce(([x, y], [u, v]) => [x + u / polygon.length, y + v / polygon.length], [0, 0]);
const verticesAndMids = poly => poly.flatMap(([x, y], i) => {
  const [u, v] = poly[(i + 1) % poly.length];
  return [[x, y], [(x + u) / 2, (y + v) / 2]];
});

function layout(outline) {
  const target = boundsOf(outline);
  const center = (target.left + target.right) / 2;
  const spawn = [poseAt(1), poseAt(7), poseAt(0), poseAt(0), poseAt(4), poseAt(1), poseAt(3)];
  let top = target.bottom - 0.8;
  for (const indices of [[0, 1, 2], [3, 4, 5, 6]]) {
    const boxes = indices.map(i => boundsOf(piecePolygon(i, spawn[i])));
    const rowWidth = boxes.reduce((sum, box) => sum + box.right - box.left, (indices.length - 1) * 0.5);
    let left = center - rowWidth / 2;
    boxes.forEach((box, j) => {
      Object.assign(spawn[indices[j]], { x: left - box.left, y: top - box.top });
      left += box.right - box.left + 0.5;
    });
    top -= Math.max(...boxes.map(b => b.top - b.bottom)) + 0.38;
  }
  return { spawn, world: { left: center - 5.3, right: center + 5.3, top: target.top + 0.5, bottom: top - 0.14 } };
}

function element(tag, className, styles, text) {
  const node = document.createElement(tag);
  node.className = 'tg-' + className;
  Object.assign(node.style, styles);
  if (text) node.textContent = text;
  return node;
}

function createView(stage, world, outline, guides) {
  const background = '#f5f7fc', targetFill = '#dfe6f4', targetEdge = '#627492';
  const width = world.right - world.left, height = world.top - world.bottom;
  // Passing the context avoids a thrown WebGLRenderer constructor on devices
  // with WebGL disabled. Keep the same game playable through a 2D fallback.
  let canvas = element('canvas', 'canvas');
  let gl;
  try { gl = canvas.getContext('webgl2', { antialias: true, alpha: false }); } catch { /* fallback */ }
  if (!gl) canvas = element('canvas', 'canvas');
  Object.assign(canvas.style, { width: '100%', height: '100%', display: 'block', touchAction: 'none', cursor: 'grab' });
  canvas.setAttribute('aria-label', '七巧板拼图区');
  stage.append(canvas);
  const dpr = () => Math.min(globalThis.devicePixelRatio || 1, 2);

  if (!gl) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { canvas, draw() {}, resize() {}, destroy() {} };
    function polygon(points, fill, stroke, strokeWidth) {
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x - world.left, world.top - y) : ctx.moveTo(x - world.left, world.top - y));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth;
      ctx.stroke();
    }
    return {
      canvas,
      resize(w, h) { canvas.width = Math.round(w * dpr()); canvas.height = Math.round(h * dpr()); },
      draw(poses, order, selected) {
        ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, width, height);
        polygon(outline, targetFill, targetEdge, 0.045);
        for (const guide of guides) polygon(guide, null, '#a3aec1', 0.038);
        for (const i of order) polygon(piecePolygon(i, poses[i]), palette[i], i === selected ? '#162940' : '#ffffff', i === selected ? 0.072 : 0.042);
      },
      destroy() {},
    };
  }

  const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  const camera = new THREE.OrthographicCamera(world.left, world.right, world.top, world.bottom, 0.1, 10);
  camera.position.z = 5;
  const resources = [];
  function addPolygon(points, color, border, parent) {
    const shape = new THREE.Shape(points.map(p => new THREE.Vector2(...p)));
    const lineGeometry = new THREE.BufferGeometry().setFromPoints(points.map(([x, y]) => new THREE.Vector3(x, y, 0)));
    const lineMaterial = new THREE.LineBasicMaterial({ color: border, depthTest: false });
    const line = new THREE.LineLoop(lineGeometry, lineMaterial);
    resources.push(lineGeometry, lineMaterial);
    let mesh;
    if (color) {
      const meshGeometry = new THREE.ShapeGeometry(shape);
      const meshMaterial = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthTest: false });
      mesh = new THREE.Mesh(meshGeometry, meshMaterial);
      parent.add(mesh);
      resources.push(meshGeometry, meshMaterial);
    }
    parent.add(line);
    return { mesh, line };
  }
  addPolygon(outline, targetFill, targetEdge, scene).line.renderOrder = 1;
  guides.forEach(guide => { addPolygon(guide, null, '#a3aec1', scene).line.renderOrder = 2; });
  const pieces = pieceShapes.map((points, i) => {
    const group = new THREE.Group();
    scene.add(group);
    return { group, ...addPolygon(points, palette[i], '#ffffff', group) };
  });
  return {
    canvas,
    resize(w, h) { renderer.setPixelRatio(dpr()); renderer.setSize(w, h, false); },
    draw(poses, order, selected) {
      order.forEach((id, z) => {
        const { group, mesh, line } = pieces[id];
        const { x, y, turn, flipped } = poses[id];
        group.position.set(x, y, 0);
        group.rotation.z = turn * STEP;
        group.scale.x = flipped ? -1 : 1;
        mesh.renderOrder = 3 + z * 2;
        line.renderOrder = mesh.renderOrder + 1;
        line.material.color.set(id === selected ? '#162940' : '#ffffff');
      });
      renderer.render(scene, camera);
    },
    destroy() {
      for (const resource of resources) resource.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

const buttonStyles = {
  minHeight: '44px', padding: '0 0.8rem', borderRadius: '9px',
  color: '#1c3150', background: '#f5f7fc', border: '1px solid #bdc9da',
  font: 'inherit', fontWeight: '600', cursor: 'pointer', touchAction: 'manipulation',
};

export function mount(container, question, { onCheck, onReveal } = {}) {
  const { spawn, world } = layout(question.outline);
  const { outline } = question;
  const guides = question.guides.map(index => piecePolygon(index, question.solution[index]));
  const fixedFeatures = [outline, ...guides].flatMap(verticesAndMids);
  const targetBottom = boundsOf(outline).bottom;
  let poses = spawn.map(pose => ({ ...pose }));
  let order = poses.map((_, i) => i);
  let selected = null, drag = null, revealed = false, destroyed = false;

  const root = element('div', 'game', { width: '100%', maxWidth: '43rem', marginInline: 'auto', boxSizing: 'border-box' });
  const instruction = element('p', 'instructions', { fontSize: '0.9rem', margin: '0 0 0.55rem' },
    '拖动下方的拼片。点选拼片后，可以旋转或翻转。' + (guides.length === 7 ? '细线标出各拼片的分界。' : guides.length ? '细线标出其中一块拼片的位置。' : ''));
  const stage = element('div', 'stage', {
    width: '100%', aspectRatio: (world.right - world.left) + ' / ' + (world.top - world.bottom),
    border: '1px solid #c8d2e2', borderRadius: '14px', overflow: 'hidden', boxSizing: 'border-box', background: '#f5f7fc',
  });
  const toolbar = element('div', 'toolbar', { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem', marginTop: '0.65rem' });
  const picker = element('select', 'piece-picker', { ...buttonStyles, maxWidth: '100%' });
  picker.setAttribute('aria-label', '选择一块拼片');
  const placeholder = new Option('选择拼片', '');
  picker.add(placeholder);
  names.forEach((name, i) => picker.add(new Option(name, String(i))));
  const counterclockwise = element('button', 'rotate-ccw', buttonStyles, '↶ 左转');
  const clockwise = element('button', 'rotate-cw', buttonStyles, '↷ 右转');
  const flip = element('button', 'flip', buttonStyles, '⇋ 翻转');
  counterclockwise.setAttribute('aria-label', counterclockwise.title = '逆时针旋转 45°');
  clockwise.setAttribute('aria-label', clockwise.title = '顺时针旋转 45°');
  flip.setAttribute('aria-label', '翻转选中的拼片');
  const buttons = [counterclockwise, clockwise, flip];
  for (const button of buttons) button.type = 'button';
  toolbar.append(picker, ...buttons);
  const status = element('p', 'status', { minHeight: '1.25em', margin: '0.45rem 0 0', fontSize: '0.85rem' });
  status.setAttribute('role', 'status');
  root.append(instruction, stage, toolbar, status);
  container.append(root);

  const view = createView(stage, world, outline, guides);
  const { canvas } = view;
  const listeners = new AbortController(), signal = listeners.signal;
  const draw = () => view.draw(poses, order, selected);
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (width && height) { view.resize(width, height); draw(); }
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
  if (observer) observer.observe(stage);
  else globalThis.addEventListener('resize', resize, { signal });

  function select(index) {
    selected = index;
    const active = index !== null;
    picker.value = active ? String(index) : '';
    if (active) order = [...order.filter(item => item !== index), index];
    for (const button of buttons) {
      button.disabled = !active || revealed;
      button.style.opacity = button.disabled ? '0.54' : '1';
    }
    status.textContent = revealed ? '已展示一种拼法。点击「重来」可以再练习。' : active
      ? '已选：' + names[index] + '。也可聚焦拼图区，用方向键移动。' : '';
    draw();
  }

  function bounded(index, pose) {
    const box = boundsOf(piecePolygon(index, pose));
    return {
      ...pose,
      x: pose.x + Math.max(0, world.left - box.left) - Math.max(0, box.right - world.right),
      y: pose.y + Math.max(0, world.bottom - box.bottom) - Math.max(0, box.top - world.top),
    };
  }

  function snap(index, pose) {
    const polygon = piecePolygon(index, pose);
    if (boundsOf(polygon).top < targetBottom - 0.3) return bounded(index, pose);
    const nearby = poses.flatMap((other, id) => id === index ? [] : verticesAndMids(piecePolygon(id, other)));
    const worldFeatures = [...fixedFeatures, ...nearby];
    // Prefer the closest compatible (sub-grid) vertex or edge midpoint. The
    // integer lattice is also available, but is not a validation constraint.
    let distance = 0.34 ** 2;
    let dx = 0, dy = 0;
    function consider(x, y) {
      const next = x * x + y * y;
      if (next < distance) { distance = next; dx = x; dy = y; }
    }
    if (pose.turn % 2 === 0) consider(Math.round(pose.x) - pose.x, Math.round(pose.y) - pose.y);
    for (const [x, y] of verticesAndMids(polygon)) {
      for (const [u, v] of worldFeatures) consider(u - x, v - y);
    }
    return bounded(index, { ...pose, x: pose.x + dx, y: pose.y + dy });
  }

  function transform(turn, shouldFlip = false) {
    if (selected === null || drag || revealed) return;
    const before = poses[selected];
    const after = { ...before, turn: (before.turn + turn + 8) % 8, flipped: shouldFlip ? !before.flipped : before.flipped };
    const [x, y] = centroid(piecePolygon(selected, before));
    const [u, v] = centroid(piecePolygon(selected, after));
    poses[selected] = snap(selected, { ...after, x: after.x + x - u, y: after.y + y - v });
    draw();
  }

  function location(event) {
    const box = canvas.getBoundingClientRect();
    return [world.left + (event.clientX - box.left) / box.width * (world.right - world.left),
      world.top - (event.clientY - box.top) / box.height * (world.top - world.bottom)];
  }

  canvas.tabIndex = 0;
  canvas.addEventListener('pointerdown', event => {
    if (drag || revealed || event.button !== 0) return;
    const point = location(event);
    const hit = order.slice().reverse().find(index => {
      const poly = ccw(piecePolygon(index, poses[index]));
      return poly.every((vertex, i) => cross(vertex, poly[(i + 1) % poly.length], point) >= -EPSILON);
    });
    if (hit === undefined) { select(null); return; }
    event.preventDefault();
    select(hit);
    drag = { pointer: event.pointerId, index: hit, point, pose: { ...poses[hit] }, moved: false };
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
  }, { signal });
  function updateDrag(event) {
    const [x, y] = location(event);
    const [a, b] = drag.point;
    if (!drag.moved && Math.hypot(x - a, y - b) < 0.02) return false;
    drag.moved = true;
    poses[drag.index] = bounded(drag.index, { ...drag.pose, x: drag.pose.x + x - a, y: drag.pose.y + y - b });
    return true;
  }
  canvas.addEventListener('pointermove', event => {
    if (drag?.pointer === event.pointerId && updateDrag(event)) draw();
  }, { signal });
  function stopDrag(event) {
    if (drag?.pointer !== event.pointerId) return;
    const dropped = event.type === 'pointerup';
    if (dropped) updateDrag(event);
    const { index, pointer, pose, moved } = drag;
    drag = null;
    if (moved) poses[index] = dropped ? snap(index, poses[index]) : pose;
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    canvas.style.cursor = 'grab';
    draw();
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, stopDrag, { signal });
  picker.addEventListener('change', () => {
    select(picker.value === '' ? null : Number(picker.value));
  }, { signal });
  counterclockwise.addEventListener('click', () => transform(1), { signal });
  clockwise.addEventListener('click', () => transform(-1), { signal });
  flip.addEventListener('click', () => transform(0, true), { signal });
  canvas.addEventListener('keydown', event => {
    if (selected === null || drag || revealed) return;
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[event.key];
    if (!arrow) return;
    event.preventDefault();
    const pose = poses[selected];
    const step = event.shiftKey ? 0.05 : 0.5;
    poses[selected] = bounded(selected, { ...pose, x: pose.x + arrow[0] * step, y: pose.y + arrow[1] * step });
    draw();
  }, { signal });
  canvas.addEventListener('keyup', event => {
    if (selected === null || drag || revealed || !event.key.startsWith('Arrow')) return;
    // Shift allows fine adjustments without attracting the piece back to a snap point.
    if (!event.shiftKey) { poses[selected] = snap(selected, poses[selected]); draw(); }
  }, { signal });
  select(null);
  resize();

  return {
    check() {
      const result = validatePlacement(question, poses);
      onCheck?.(result);
      return result;
    },
    reveal() {
      if (revealed || destroyed) return;
      revealed = true;
      const pointer = drag?.pointer;
      drag = null;
      if (pointer !== undefined && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
      canvas.style.cursor = 'default';
      picker.disabled = true;
      poses = question.solution.map(pose => ({ ...pose }));
      select(null);
      onReveal?.();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      listeners.abort();
      if (drag && canvas.hasPointerCapture(drag.pointer)) canvas.releasePointerCapture(drag.pointer);
      drag = null;
      observer?.disconnect();
      view.destroy();
      root.remove();
    },
  };
}
