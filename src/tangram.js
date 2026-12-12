import * as THREE from 'three';
import { convexClassics } from './tangram-convex-classics.js';
import { figurativeClassics } from './tangram-figurative-classics.js';

const EPSILON = 1e-7;
const STEP = Math.PI / 4;
// Macaron base colors shared by the 3D pieces and the 2D fallback.
const palette = ['#ff8c78', '#83b9fb', '#a3d98f', '#ffdc79', '#c4a5ed', '#ffafd0', '#77d9d9'];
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
// Upright house: 45°-turned reference grid, so each marked unit is √2.
const houseUnit = Math.SQRT2;
const bank = [
  ['square', '正方形', 'high', [[0,0],[4,0],[4,4],[0,4]], square, fullGuides,
    '两块大三角形各占正方形的一整条边。', '先拼左边和下边：两块大三角形的直角都指向方形中心。',
    '红、蓝大三角形贴住下边和左边；绿中三角形填右上角。粉正方形是中间偏左上的菱形，黄色补粉色左上方，紫色在中心右边，青色拼出右侧竖边。'],
  ['triangle', '大三角形', 'high', [[0,0],[8,0],[4,4]], triangle, fullGuides,
    '把两块大三角形放在同一条长边上。', '让两块大三角形的斜边分别占底边的一半，直角朝上。',
    '红、蓝沿底边并排；绿色中三角形的顶点落在底边中点。粉色菱形正好占顶尖，黄色填它的左下方；翻转青色拼中心竖缝，紫色补它的右边。'],
  ['rectangle', '斜放的长方形', 'high', [[0,2],[4,6],[6,4],[2,0]], rectangle, fullGuides,
    '它虽然斜着放，四个角仍然都是直角。', '红色大三角形的直角放在最低点；蓝色大三角形紧贴红色，朝下。',
    '红、蓝大三角形填满左边一半，绿色贴在它们右边。粉色菱形贴上边，黄色在它下方，翻转后的青色接在粉色右边，紫色补最右角。'],
  ['trapezoid', '直角梯形', 'medium', [[0,0],[6,0],[2,4],[0,4]], trapezoid, fullGuides,
    '先找唯一又直又长的竖边。', '蓝色大三角形的斜边拼出整条左边，红色大三角形贴底边。',
    '红、蓝填左下半部，绿色填短顶边。粉色菱形居中，黄色补它的右上角，紫色补粉色的右下方，翻转青色填出右下尖角。'],
  ['parallelogram', '斜斜的平行四边形', 'high', [[0,0],[4,0],[8,4],[4,4]],
    [[2,2,4],[6,2,0],...triangle.slice(2)], [0],
    '两块大三角形分别靠在上下两条平行边上。', '红色大三角形在左下，蓝色在右上；它们的直角都指向内部。',
    '红贴左下底边，蓝贴右上顶边；绿色补红色右边的空隙。粉色菱形贴住左上斜边，黄色紧贴粉色左下方；翻转青色拼出中心竖缝，紫色贴青色右边。'],
  ['hexagon', '六角宝石', 'high', [[2,0],[4,0],[6,2],[4,4],[2,4],[0,2]],
    [[4,0,0],[4,4,4],[2,0,0],[1,1,6],[2,2,0],[0,2,0],[1,3,0]], [0],
    '右半块宝石可以由两块相同的拼片组成。', '两块大三角形在右侧上下相对，共用一条横边。',
    '红、蓝在右侧合成大菱形；绿色拼左下底边，黄色补最左下斜角，粉色菱形对准左尖，紫色紧靠其右上边，青色填左上顶边。'],
  ['bevel', '切角徽章', 'high', [[0,0],[2,0],[5,3],[5,5],[3,5],[0,2]],
    [[2,0,0],[2,4,4],[0,0,0],[4,4,0],[3,3,6],[2,4,0],[5,5,2,1]], [0],
    '这个六边形有一对特别短的竖边和一对特别长的斜边。', '把红色大三角形的直角放在底边右端，再把蓝色大三角形倒过来贴在它上方。',
    '红、蓝在中左部拼成大菱形，绿色填左下短边；粉色菱形贴左上斜边，紫色贴粉色下方，黄色补顶边，翻转青色拼出右边短竖边。'],
  ['bar', '双切角长条', 'medium', [[1,0],[5,0],[7,2],[6,3],[2,3],[0,1]],
    [[2,3,4],[4,1,0],[5,0,0,1],[1,0,0],[6,1,2],[5,2,0],[1,0,0]], [0],
    '左右尖端都太窄，先找中间可以放大三角形的位置。', '红色大三角形的直角贴左上角；蓝色大三角形倒过来，斜边沿着整条顶边。',
    '红蓝的大三角形拼出顶部，绿色横贴底边。青色从底边左端向右斜，黄色补最左端；粉色菱形补最右端，紫色贴在粉色下方。'],
  ['boat', '单帆船', 'medium', [[0,2],[2,0],[4,0],[6,2],[4,2],[4,6]],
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
  ['sign', '缺角路标', 'medium', [[0,0],[4,0],[4,4],[2,6],[0,4],[2,2]],
    [square[0],[2,6,4],...square.slice(2)], [],
    '最上面像一个屋顶，下面左边有一个缺口。', '把蓝色大三角形单独用作尖顶；红色大三角形沿着整条底边。',
    '蓝色尖顶压住整条横接缝；绿中三角形补尖顶下方右边，粉色菱形对着左侧缺口。黄色接粉色的左上边，紫色在中部，青色补右下方。'],
  ['pentagon-house', '五边形小房子', 'medium', [[0,0],[4,0],[4,1],[2,3],[0,1]].map(([x,y]) => [x * houseUnit, y * houseUnit]),
    [[1,2,5],[3,0,1],[2,3,5],[1,0,1],[3,1,7],[3,1,7],[1,2,5]].map(([x,y,turn]) => [x * houseUnit, y * houseUnit, turn]), [],
    '先观察屋顶最上方的直角，再找两块大三角形能放在哪里。', '绿色中三角形的直角对准屋尖；红、蓝两块可以合成屋子中间的大正方形。',
    '绿色在屋尖。红、蓝在中间合成正方形；左下是黄色，左侧斜边接青色；粉色正方形在右下，紫色贴着它的上边。'],
  ['rocket', '升空火箭', 'low', [[0,0],[1,1],[3,1],[4,0],[4,2],[3,3],[3,5],[4,5],[2,7],[0,5],[1,5],[1,3],[0,2]],
    [[2,7,4],[1,3,6],[1,5,6],[1,1,2],[2,2,4],[0,2,0],[4,0,2]], [],
    '先找整支火箭最大的三角形：箭头。', '红色大三角形当箭头。两片尾翼形似，仔细看它们向外伸出的边。',
    '红色在箭头，绿色与蓝色组成箭身；下方左翼由粉色和黄色拼成，紫色补尾部中间，青色形成右侧尾翼。'],
  ['cat', '翘尾猫', 'low', [[0,3],[2,1],[2,0],[3,1],[5,1],[6,2],[6,4],[4,2],[2,4],[2,7],[1,6],[0,7],[0,5],[1,4]],
    [[0,3,6],[4,2,2],[5,1,2],[1,6,2],[1,6,6],[0,5,0],[6,4,2,1]], [],
    '两个尖耳朵给出了最明显的起手位置。', '用黄、紫两块小三角形拼双耳，再用粉色正方形接出猫脸。',
    '黄、紫拼耳朵，粉色拼脸，红、蓝拼身体，绿色接尾巴根部，翻面后的青色竖起尾巴。'],
  ['rabbit', '长耳兔', 'low', [[0,1],[2,1],[3,0],[5,2],[6,2],[5,3],[6,4],[6,6],[5,7],[5,5],[3,7],[3,5],[4,4],[2,2],[1,2]],
    [[4,4,4],[3,0,0],[3,5,0],[4,4,0],[1,2,4],[4,4,0],[6,4,2]], [],
    '先别急着拼身子，看看两只耳朵的外边一样不一样。', '绿色中三角形和青色平行四边形各拼一只长耳。',
    '绿色、青色拼双耳；黄色和粉色拼头部，红、蓝拼身子，紫色补左侧翘起的小尾巴。'],
  ['swan', '昂首天鹅', 'medium', [[0,6],[1,5],[1,3],[2,2],[1,2],[3,0],[5,0],[5,2],[6,2],[4,4],[3,3],[2,4],[2,6],[1,7]],
    [[4,4,4],[3,0,0],[5,0,2],[2,6,2],[0,6,6],[1,3,0],[1,3,6,1]], [],
    '细长的颈部和宽大的身体适合用不同的拼片分开想。', '把青色平行四边形翻面接成长颈；黄、紫两块合成头部。',
    '黄、紫拼头，翻面后的青色拼长颈，粉色接颈和身体；红、蓝拼主体，再用绿色补右下角。'],
  ['runner', '冲刺跑者', 'low', [[0,2],[2,2],[4,0],[5,1],[4,2],[4,4],[5,5],[7,5],[7,7],[6,6],[4,6],[5,7],[4,8],[3,7],[3,3],[1,3]],
    [[5,5,2],[2,2,6],[7,5,2],[5,5,0],[5,1,2],[3,7,0],[0,2,0]], [],
    '先从最有辨识度的头和向前伸出的手找起点。', '粉色正方形转成菱形做头；靠右边的抬起手臂由黄、绿两块接起来。',
    '粉色拼头，黄、绿拼右臂，红色拼上身；蓝色斜向下接腿，紫色补脚边，青色向左伸出另一条腿。'],
];

export const questions = [...bank, ...convexClassics, ...figurativeClassics].map(([key, title, difficulty, outline, placement, guides, first, second, answer]) => ({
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

function triangulateOutline(outline) {
  return THREE.ShapeUtils.triangulateShape(outline.map(p => new THREE.Vector2(...p)), [])
    .map(indices => indices.map(i => outline[i]));
}

function fitsOutline(polygon, triangles) {
  return area(polygon) - triangles.reduce((sum, tri) => sum + intersectArea(polygon, tri), 0) <= EPSILON;
}

export function validatePlacement(question, poses) {
  if (poses.length !== pieceShapes.length || !pieceShapes.every((_, i) => {
    const p = poses[i];
    return p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isInteger(p.turn);
  })) return { correct: false, message: '请摆放全部七块拼片后再检查。' };

  const polygons = poses.map((pose, index) => piecePolygon(index, pose));
  const outline = question.outline;
  const triangles = triangulateOutline(outline);
  for (const [i, polygon] of polygons.entries()) {
    if (!fitsOutline(polygon, triangles)) {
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

// Generate the tile once; each material samples it at its own scale and offset.
let woodGrain;
function grainSurface() {
  if (woodGrain) return woodGrain;
  const size = 256;
  const surface = document.createElement('canvas');
  surface.width = surface.height = size;
  const ctx = surface.getContext('2d');
  const image = ctx.createImageData(size, size);
  const tau = Math.PI * 2;
  let seed = 151;
  const noise = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) - 0.5;
  const fiber = Array.from({ length: size }, noise);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size * tau, v = y / size * tau;
      const bend = .15 * Math.sin(u) + .08 * Math.sin(2 * u + v);
      const p = v + bend;
      const grain = 228 + 7 * Math.sin(11 * p + Math.sin(3 * v)) + 4 * Math.sin(23 * p)
        + 5 * Math.cos(4 * v - u) + 16 * fiber[Math.floor(y + bend * size / tau + size) % size] + 7 * noise();
      const index = (y * size + x) * 4;
      image.data[index] = grain + 9;
      image.data[index + 1] = grain + 2;
      image.data[index + 2] = grain - 10;
      image.data[index + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  woodGrain = surface;
  return woodGrain;
}

function woodTexture(repeat, tile = grainSurface()) {
  const map = new THREE.CanvasTexture(tile);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(...repeat);
  map.anisotropy = 4;
  return map;
}

// Tint the board's directional grain for painted wooden pieces on both renderers.
const paintedGrains = new Map();
function paintedGrain(base = '#ffffff') {
  if (paintedGrains.has(base)) return paintedGrains.get(base);
  const grain = grainSurface();
  const tile = document.createElement('canvas');
  tile.width = tile.height = grain.width;
  const ctx = tile.getContext('2d');
  if (!ctx) return null;
  const source = grain.getContext('2d').getImageData(0, 0, grain.width, grain.height).data;
  const image = ctx.createImageData(tile.width, tile.height);
  const rgb = [1, 3, 5].map(start => parseInt(base.slice(start, start + 2), 16));
  for (let i = 0; i < image.data.length; i += 4) {
    const flow = (source[i + 1] - 230) / 60;
    const shade = .89 + flow * .29;
    for (let c = 0; c < 3; c++) image.data[i + c] = rgb[c] * shade;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  paintedGrains.set(base, tile);
  return tile;
}

const pieceCenters = pieceShapes.map(centroid);
const grooveDepth = .19;
const blockDepth = .18;
const blockBevel = .05;
const blockRadiusZ = blockDepth / 2 + blockBevel;
function visualPose(index, pose, lift, seated) {
  const [x, y] = centroid(piecePolygon(index, pose));
  return { x, y, angle: pose.turn * STEP, tilt: pose.flipped ? Math.PI : 0, lift, sink: seated ? grooveDepth : 0 };
}

function createView(stage, world, outline) {
  const width = world.right - world.left, height = world.top - world.bottom;
  // The top-down camera keeps pointer and puzzle coordinates exactly aligned.
  let canvas = element('canvas', 'canvas');
  let gl;
  try { gl = canvas.getContext('webgl2', { antialias: true, alpha: false }); } catch { /* fallback */ }
  if (!gl) canvas = element('canvas', 'canvas');
  Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', touchAction: 'manipulation', cursor: 'grab' });
  canvas.setAttribute('aria-label', '七巧板拼图区');
  stage.append(canvas);
  const dpr = () => Math.min(globalThis.devicePixelRatio || 1, 2);

  if (!gl) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { canvas, draw() {}, resize() {}, destroy() {} };
    const finishes = palette.map(color => {
      const tile = paintedGrain(color);
      return tile ? ctx.createPattern(tile, 'repeat') : null;
    });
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
      draw(visuals, order, selected) {
        ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        ctx.fillStyle = '#eac69b';
        ctx.fillRect(0, 0, width, height);
        polygon(outline, '#c8a078', '#916640', 0.075);
        for (const i of order) {
          const { x, y, angle, tilt, lift, sink } = visuals[i];
          const [cx, cy] = pieceCenters[i];
          const cos = Math.cos(angle), sin = Math.sin(angle);
          const points = pieceShapes[i].map(([u, v]) => {
            u = (u - cx) * Math.cos(tilt); v -= cy;
            return [x + u * cos - v * sin, y + u * sin + v * cos];
          });
          const contact = 1 - .79 * sink / grooveDepth;
          ctx.shadowColor = '#5a341580'; ctx.shadowBlur = canvas.width * (.013 * contact + lift * .05);
          ctx.shadowOffsetX = canvas.width * (.008 * contact + lift * .03);
          ctx.shadowOffsetY = canvas.width * (.012 * contact + lift * .04);
          const finish = finishes[i];
          if (finish?.setTransform && typeof DOMMatrix === 'function') {
            const size = grainSurface().width;
            const along = 5.6 / size, across = 2.2 / size * Math.sign(Math.cos(tilt));
            finish.setTransform(new DOMMatrix([cos * along, -sin * along, sin * across, cos * across, x - world.left, world.top - y]));
          }
          polygon(points, finish || palette[i], i === selected ? '#4b2814' : '#653d2466', i === selected ? 0.068 : 0.035);
        }
        ctx.shadowColor = 'transparent';
      },
      destroy() {},
    };
  }

  const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(world.left, world.right, world.top, world.bottom, 0.1, 25);
  camera.position.z = 10;
  scene.add(new THREE.HemisphereLight('#fff5e6', '#9a765e', 1.55));
  const light = new THREE.DirectionalLight('#fff2de', 2.35);
  const centerX = (world.left + world.right) / 2, centerY = (world.top + world.bottom) / 2;
  light.position.set(centerX - 3.5, centerY + 5, 10);
  light.target.position.set(centerX, centerY, 0);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  const extent = Math.max(width, height) * .72;
  Object.assign(light.shadow.camera, { left: -extent, right: extent, bottom: -extent, top: extent, near: 1, far: 24 });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.normalBias = .018;
  light.shadow.bias = -.0003;
  light.shadow.radius = 3;
  scene.add(light, light.target);

  const resources = [];
  const own = resource => { resources.push(resource); return resource; };
  const material = (color, map, roughness = .78) => own(new THREE.MeshStandardMaterial({ color, map, roughness }));
  const wood = own(woodTexture([.18, .43]));
  const tile = paintedGrain();
  const pieceWood = tile ? own(woodTexture([1 / 5.6, 1 / 2.2], tile)) : null;
  const loop = (points, Type = THREE.Shape) => new Type(points.map(p => new THREE.Vector2(...p))).closePath();
  function surface(geometry, mat, z, parent = scene, casts = false) {
    const mesh = new THREE.Mesh(own(geometry), mat);
    mesh.position.z = z;
    mesh.castShadow = casts;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function line(points, color, z, parent = scene) {
    const geom = own(new THREE.BufferGeometry().setFromPoints(points.map(([x, y]) => new THREE.Vector3(x, y, z))));
    const object = new THREE.LineLoop(geom, own(new THREE.LineBasicMaterial({ color })));
    parent.add(object);
    return object;
  }
  const { left, right, bottom, top } = world;
  const frame = loop([[left - 1, bottom - 1], [right + 1, bottom - 1], [right + 1, top + 1], [left - 1, top + 1]]);
  const base = frame.clone();
  frame.holes.push(loop(outline, THREE.Path));
  surface(new THREE.ShapeGeometry(base), material('#b28a65', wood, .9), -grooveDepth);
  surface(new THREE.ExtrudeGeometry(frame, { depth: grooveDepth, bevelEnabled: false }), material('#e4bd91', wood), -grooveDepth, scene, true);
  line(outline, '#9c7451', .002);

  const pieces = pieceShapes.map((points, i) => {
    const group = new THREE.Group();
    const body = new THREE.Group();
    const [cx, cy] = pieceCenters[i];
    body.position.set(-cx, -cy, -blockDepth / 2);
    group.add(body);
    group.rotation.order = 'ZYX';
    scene.add(group);
    const geometry = new THREE.ExtrudeGeometry(loop(points), {
      depth: blockDepth, bevelEnabled: true, bevelThickness: blockBevel, bevelSize: .055, bevelOffset: -.055, bevelSegments: 4,
    });
    const face = material(palette[i], pieceWood, .72);
    const edge = material(face.color.clone().multiplyScalar(.72), null, .82);
    surface(geometry, [face, edge], 0, body, true);
    const mark = line(points, '#4d2d19', blockDepth + blockBevel + .008, body);
    return { group, mark };
  });
  return {
    canvas,
    resize(w, h) { renderer.setPixelRatio(dpr()); renderer.setSize(w, h, false); },
    draw(visuals, order, selected) {
      order.forEach((id, z) => {
        const { group, mark } = pieces[id];
        const { x, y, angle, tilt, lift, sink } = visuals[id];
        // Lift the lower edge above the tray while the block is on its side.
        const clearance = Math.max(...pieceShapes[id].map(([u]) => Math.abs(u - pieceCenters[id][0]))) * Math.abs(Math.sin(tilt));
        group.position.set(x, y, blockRadiusZ + .003 + z * .001 + lift - sink + clearance);
        group.rotation.set(0, tilt, angle);
        mark.position.z = Math.cos(tilt) < 0 ? -2 * (blockRadiusZ + .008) : 0;
        mark.visible = id === selected;
      });
      renderer.render(scene, camera);
    },
    destroy() {
      for (const resource of resources) resource.dispose();
      light.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

const buttonStyles = {
  minHeight: '44px', padding: '0 0.8rem', borderRadius: '9px',
  color: '#4f3523', background: '#f7eddd', border: '1px solid #d1b796',
  font: 'inherit', fontWeight: '600', cursor: 'pointer', touchAction: 'manipulation',
};

export function mount(container, question, { onCheck, onReveal, onSolved } = {}) {
  const { spawn, world } = layout(question.outline);
  const { outline } = question;
  const outlineTriangles = triangulateOutline(outline);
  const seatCache = new WeakMap();
  const guides = question.guides.map(index => piecePolygon(index, question.solution[index]));
  const fixedFeatures = [outline, ...guides].flatMap(verticesAndMids);
  const targetBottom = boundsOf(outline).bottom;
  let poses = spawn.map(pose => ({ ...pose }));
  let order = poses.map((_, i) => i);
  let selected = null, drag = null, revealed = false, destroyed = false;

  const root = element('div', 'game', { width: '100%', maxWidth: '43rem', marginInline: 'auto', boxSizing: 'border-box' });
  const instruction = element('p', 'instructions', { fontSize: '0.9rem', margin: '0 0 0.55rem' },
    '按住拼片直接拖动，从木板空白处或外侧滑动可滚动页面。也可以先点拼片，再点空处放下。');
  const stage = element('div', 'stage', {
    position: 'relative', width: '100%', aspectRatio: (world.right - world.left) + ' / ' + (world.top - world.bottom),
    border: '1px solid #9f754e', borderRadius: '14px', overflow: 'hidden', boxSizing: 'border-box', background: '#eac69b', boxShadow: '0 3px 0 #b98d62, 0 7px 15px #59371c24',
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

  const view = createView(stage, world, outline);
  const { canvas } = view;
  let emptyTap = null;
  const listeners = new AbortController(), signal = listeners.signal;
  const canAnimate = typeof globalThis.requestAnimationFrame === 'function'
    && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const tweens = new Map();
  let frame;
  const draggedLift = index => canAnimate && drag?.index === index ? .24 : 0;
  const mix = (a, b, t) => a + (b - a) * t;
  const nearestAngle = (from, to) => to + Math.round((from - to) / (2 * Math.PI)) * 2 * Math.PI;
  function sample(index, now) {
    const pose = poses[index];
    if (!seatCache.has(pose)) seatCache.set(pose, fitsOutline(piecePolygon(index, pose), outlineTriangles));
    const end = visualPose(index, pose, draggedLift(index), drag?.index !== index && seatCache.get(pose));
    const tween = tweens.get(index);
    if (!tween) return end;
    const { from, start, duration, arc, follow } = tween;
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    if (t === 1) { tweens.delete(index); return end; }
    const ease = t * t * (3 - 2 * t);
    return {
      x: follow ? end.x : mix(from.x, end.x, ease),
      y: follow ? end.y : mix(from.y, end.y, ease),
      angle: mix(from.angle, nearestAngle(from.angle, end.angle), ease),
      tilt: mix(from.tilt, nearestAngle(from.tilt, end.tilt), ease),
      lift: mix(from.lift, end.lift, ease) + arc * Math.sin(Math.PI * t),
      sink: mix(from.sink, end.sink, ease),
    };
  }
  function draw(now = performance.now()) {
    view.draw(poses.map((_, index) => sample(index, now)), order, selected);
    if (tweens.size && frame === undefined) frame = requestAnimationFrame(time => { frame = undefined; draw(time); });
  }
  function animate(index, from, duration, arc = 0, follow = false) {
    if (canAnimate) tweens.set(index, { from, start: performance.now(), duration, arc, follow });
  }
  let renderedWidth, renderedHeight;
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (width && height && (width !== renderedWidth || height !== renderedHeight)) {
      renderedWidth = width;
      renderedHeight = height;
      view.resize(width, height);
      draw();
    }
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
      ? '已选：' + names[index] + '。可以拖动、点空处放下，或用方向键移动。' : '';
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

  function checkAfterMove() {
    if (!onSolved || revealed || destroyed) return;
    const result = validatePlacement(question, poses);
    if (result.correct) onSolved(result);
  }

  function transform(turn, shouldFlip = false, from = null) {
    if (selected === null || drag || revealed) return;
    const before = poses[selected];
    const after = { ...before, turn: (before.turn + turn + 8) % 8, flipped: shouldFlip ? !before.flipped : before.flipped };
    const [x, y] = centroid(piecePolygon(selected, before));
    const [u, v] = centroid(piecePolygon(selected, after));
    from ??= sample(selected, performance.now());
    poses[selected] = snap(selected, { ...after, x: after.x + x - u, y: after.y + y - v });
    animate(selected, from, shouldFlip ? 340 : 230, .12);
    draw();
    checkAfterMove();
  }

  function location(event) {
    const box = canvas.getBoundingClientRect();
    return [world.left + (event.clientX - box.left) / box.width * (world.right - world.left),
      world.top - (event.clientY - box.top) / box.height * (world.top - world.bottom)];
  }

  canvas.tabIndex = 0;
  function hitAt(point) {
    return order.slice().reverse().find(index => {
      const poly = ccw(piecePolygon(index, poses[index]));
      return poly.every((vertex, i) => cross(vertex, poly[(i + 1) % poly.length], point) >= -EPSILON);
    });
  }
  function beginDrag(event) {
    if (drag || revealed || event.button !== 0) return;
    const touch = event.pointerType === 'touch';
    if (touch && !event.isPrimary) return;
    const point = location(event);
    const hit = hitAt(point);
    if (hit === undefined) {
      if (touch && selected !== null) emptyTap = { id: event.pointerId, x: event.clientX, y: event.clientY };
      else select(null);
      return;
    }
    event.preventDefault();
    const from = sample(hit, performance.now());
    drag = { pointer: event.pointerId, index: hit, point, screen: [event.clientX, event.clientY], pose: { ...poses[hit] }, moved: false, rotateOnTap: !touch || selected === hit };
    animate(hit, from, 105, 0, true);
    select(hit);
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
  }
  canvas.addEventListener('pointerdown', beginDrag, { signal });
  // The canvas is one DOM surface. Cancel the native pan only when the
  // touch starts on a movable piece, not on the empty wood or a revealed board.
  canvas.addEventListener('touchstart', event => {
    if (revealed || !event.cancelable || event.touches.length !== 1) return;
    if (hitAt(location(event.changedTouches[0])) !== undefined) event.preventDefault();
  }, { signal, passive: false });
  function movedTooFar(event, start) {
    return Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 8;
  }
  function finishEmptyTap(event) {
    if (emptyTap?.id !== event.pointerId) return;
    const tap = emptyTap;
    emptyTap = null;
    if (event.type !== 'pointerup' || selected === null || revealed || movedTooFar(event, tap)) return;
    const point = location(event);
    const index = selected;
    const before = poses[index];
    const [x, y] = centroid(piecePolygon(index, before));
    const from = sample(index, performance.now());
    poses[index] = snap(index, bounded(index, { ...before, x: before.x + point[0] - x, y: before.y + point[1] - y }));
    animate(index, from, 200, .14);
    select(null);
    checkAfterMove();
  }

  function updateDrag(event) {
    const [x, y] = location(event);
    const [a, b] = drag.point;
    if (!drag.moved && Math.hypot(event.clientX - drag.screen[0], event.clientY - drag.screen[1]) < 6) return false;
    drag.moved = true;
    poses[drag.index] = bounded(drag.index, { ...drag.pose, x: drag.pose.x + x - a, y: drag.pose.y + y - b });
    return true;
  }
  canvas.addEventListener('pointermove', event => {
    if (emptyTap?.id === event.pointerId && movedTooFar(event, emptyTap)) emptyTap = null;
    if (drag?.pointer === event.pointerId && updateDrag(event)) draw();
  }, { signal });
  function stopDrag(event) {
    finishEmptyTap(event);
    if (drag?.pointer !== event.pointerId) return;
    const dropped = event.type === 'pointerup';
    if (dropped) updateDrag(event);
    const { index, pointer, pose, moved, rotateOnTap } = drag;
    const from = sample(index, performance.now());
    drag = null;
    if (moved) poses[index] = dropped ? snap(index, poses[index]) : pose;
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    canvas.style.cursor = 'grab';
    if (dropped && !moved && rotateOnTap) transform(-1, false, from);
    else {
      animate(index, from, 165);
      draw();
      if (dropped) checkAfterMove();
    }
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
    checkAfterMove();
  }, { signal });
  select(null);
  resize();

  return {
    hint() {
      if (drag || revealed || destroyed) return null;
      if (validatePlacement(question, poses).correct) return { done: true };
      const current = poses.map((pose, index) => piecePolygon(index, pose));
      const remaining = question.solution.flatMap((pose, index) => {
        const goal = piecePolygon(index, pose);
        if (area(goal) - intersectArea(current[index], goal) <= EPSILON) return [];
        const overlap = current.reduce((sum, other, i) => i === index ? sum : sum + intersectArea(goal, other), 0);
        return [{ index, pose, overlap }];
      }).sort((a, b) => a.overlap - b.overlap);
      const next = remaining[0];
      if (!next) return { done: true };
      const { index, pose, overlap } = next;
      const from = sample(index, performance.now());
      poses[index] = { ...pose };
      animate(index, from, 480, .38);
      select(index);
      return { placed: true, done: validatePlacement(question, poses).correct, overlap: overlap > EPSILON };
    },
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
      const now = performance.now();
      const from = poses.map((_, index) => sample(index, now));
      poses = question.solution.map(pose => ({ ...pose }));
      poses.forEach((_, index) => animate(index, from[index], 470, .26));
      select(null);
      onReveal?.();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (frame !== undefined) cancelAnimationFrame(frame);
      tweens.clear();
      listeners.abort();
      if (drag && canvas.hasPointerCapture(drag.pointer)) canvas.releasePointerCapture(drag.pointer);
      drag = null;
      observer?.disconnect();
      view.destroy();
      root.remove();
    },
  };
}
