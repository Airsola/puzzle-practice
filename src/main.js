import './styles.css';
import './patterns.css';
import './matches.css';
import * as tangram from './tangram.js';
import * as matches from './matches.js';
import * as patterns from './patterns.js';

const categories = [
  { key: 'tangram', label: '七巧板', tag: '空间想象', copy: '转一转，拼出新图案', theme: 'mint', game: tangram },
  { key: 'matches', label: '巧移火柴棒', tag: '逻辑推理', copy: '动一动，让图形变个样', theme: 'peach', game: matches },
  { key: 'patterns', label: '找规律', tag: '观察思考', copy: '看一看，猜出下一项', theme: 'lilac', game: patterns },
];
const levels = { low: '低', medium: '中', high: '高' };
const art = {
  tangram: '<svg viewBox="0 0 160 105"><path fill="#237759" d="M28 85V16l69 69Z"/><path fill="#69b88d" d="M33 15h69v69Z"/><path fill="#ffcc63" d="m108 39 25-24 24 24-24 24Z"/><path fill="#43a37d" d="m112 84 18-18 24 1-18 18Z"/></svg>',
  matches: '<svg viewBox="0 0 160 105" fill="none" stroke-linecap="round"><path stroke="#bc7651" stroke-width="8" d="m28 78 39-56m8 0 39 56m-1 7H29m101-46 21-19"/><path stroke="#da513d" stroke-width="11" d="m61 31 6-9m8 0 6 9m23 54h9m31-59 7-6"/></svg>',
  patterns: '<svg viewBox="0 0 160 105"><circle cx="25" cy="58" r="16" fill="#7b56c5"/><rect x="52" y="42" width="32" height="32" rx="6" fill="#a58adf"/><circle cx="110" cy="58" r="16" fill="#7b56c5"/><text x="135" y="72" font-size="39" font-weight="800" fill="#6d49af">?</text></svg>',
};
const root = document.querySelector('#app');
const key = 'puzzle-practice-solved-v1';
let solved = new Set();
try { const data = JSON.parse(localStorage.getItem(key) ?? '[]'); if (Array.isArray(data)) solved = new Set(data); } catch { /* progress is optional */ }
let selected = categories[0];
let difficulty = 'all';
let question = selected.game.questions[0];
let instance;
let hintCount = 0;
let revealed = false;
let assisted = false;
let successReported = false;
const idFor = (q, cat = selected) => cat.key + ':' + q.id;
const total = categories.reduce((sum, { game }) => sum + game.questions.length, 0);
const completedIn = cat => cat.game.questions.filter(q => solved.has(idFor(q, cat))).length;
const completed = () => categories.reduce((sum, cat) => sum + completedIn(cat), 0);
const doneLabel = '<span class="done"><span aria-hidden="true">✓</span> 已完成</span>';
const filtered = () => selected.game.questions.filter(q => difficulty === 'all' || q.difficulty === difficulty);
const $ = selector => root.querySelector(selector);
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const e = escapeHTML;
const buildTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'medium',
}).format(new Date(__BUILD_TIME__));
const buildLabel = '<p class="build-info">构建时间：<time datetime="' + e(__BUILD_TIME__) + '">' + e(buildTime) + '</time>（北京时间）' +
  (__BUILD_REVISION__ ? ' · 版本 ' + e(__BUILD_REVISION__) : '') + '</p>';

root.innerHTML =   '<header class="top"><div class="wrap top-inner"><a class="brand" href="./" aria-label="小小解题家首页"><span class="brand-mark" aria-hidden="true">✦</span>小小解题家</a><span class="progress" id="progress"></span><nav class="quick-picker" aria-label="快速切换题目"><button type="button" data-step="-1" aria-label="上一题">‹</button><select id="quick-question" aria-label="快速选题"></select><button type="button" data-step="1" aria-label="下一题">›</button></nav></div></header>' +
  '<main class="wrap" id="main"><section class="hero"><div><p class="eyebrow">动手 · 观察 · 推理</p>' + buildLabel + '<h1>智力练习场<span aria-hidden="true">✦</span></h1><p class="hero-copy">今天，想解哪一种谜题？</p></div><div class="hero-stamp" aria-hidden="true"><span>✧</span><b>动脑<br>时间</b><span>★</span></div></section>' +
  '<nav class="categories" aria-label="选择游戏"></nav><section class="practice" id="practice" aria-labelledby="game-title"><aside class="picker"></aside><article class="board" id="board"></article></section></main>' +
  '<footer class="wrap footer"><span>小小解题家 · 公开练习题库</span><span>不限时 · 进度仅保存在当前浏览器</span></footer>';

function updateProgress() { $('#progress').textContent = '独立完成 ' + completed() + ' / ' + total; }
function drawCategories() {
  $('.categories').innerHTML = categories.map(cat =>     '<button type="button" class="category ' + cat.theme + '" data-category="' + cat.key + '" aria-pressed="' + (cat === selected) + '"><span class="cat-tag">' + cat.tag + '</span><span class="cat-label">' + cat.label + '</span><span class="cat-copy">' + cat.copy + '</span><span class="cat-art" aria-hidden="true">' + art[cat.key] + '</span></button>').join('');
}
function updateCategorySelection() {
  for (const button of root.querySelectorAll('[data-category]')) {
    button.setAttribute('aria-pressed', String(button.dataset.category === selected.key));
  }
}
function updateQuickPicker() {
  const select = $('#quick-question');
  select.innerHTML = categories.map(cat => '<optgroup label="' + cat.label + '">' +
    cat.game.questions.map((q, i) => '<option value="' + e(idFor(q, cat)) + '">' +
      (solved.has(idFor(q, cat)) ? '✓ ' : '') + cat.label + ' · ' + (i + 1) + '. ' + e(q.title) + '</option>').join('') + '</optgroup>').join('');
  select.value = idFor(question);
  const list = filtered();
  const index = list.indexOf(question);
  $('[data-step="-1"]').disabled = index <= 0;
  $('[data-step="1"]').disabled = index >= list.length - 1;
}
function drawPicker({ revealCurrent = false } = {}) {
  updateQuickPicker();
  const listTop = $('.question-list')?.scrollTop;
  $('.picker').innerHTML = '<div class="picker-head"><h2>选题练习</h2><span class="category-progress">已完成 ' + completedIn(selected) + ' / ' + selected.game.questions.length + '</span></div><div class="filters" role="group" aria-label="难度筛选">' + Object.entries({ all:'全部', ...levels }).map(([key,label]) =>     '<button type="button" data-level="' + key + '" aria-pressed="' + (key === difficulty) + '">' + label + '</button>').join('') + '</div><div class="question-list" aria-label="题目列表">' + filtered().map(q => {
      const no = String(selected.game.questions.indexOf(q) + 1).padStart(2,'0');
      const current = q === question ? ' aria-current="true"' : '';
      const done = solved.has(idFor(q));
      return '<button type="button" class="question-link" data-question="' + e(q.id) + '"' + current + '><span class="question-no">' + no + '</span><span class="question-name">' + e(q.title) + '</span><span class="level level-' + q.difficulty + '">' + levels[q.difficulty] + '</span>' + (done ? doneLabel : '') + '</button>';
    }).join('') + '</div>';
  if (listTop !== undefined && !revealCurrent) $('.question-list').scrollTop = listTop;
  else $('.question-link[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
}

function showFeedback(message, tone = 'neutral') {
  const el = $('#feedback');
  el.textContent = message;
  el.dataset.tone = tone;
}
function celebrateTangram() {
  const stage = $('.tg-stage');
  if (!stage) return;
  const celebration = document.createElement('div');
  celebration.id = 'celebration';
  celebration.className = 'tangram-celebration';
  celebration.setAttribute('aria-hidden', 'true'); // The persistent feedback region already announces success.
  celebration.innerHTML = '<div class="celebration-card"><span class="celebration-stars"><span>✦</span><span>✧</span></span>' +
    '<span class="celebration-medal">✓</span><strong>拼图成功！</strong><span class="celebration-caption">七块拼片，全部就位</span></div>';
  stage.append(celebration);
  setTimeout(() => celebration.remove(), 3600);
}
function openQuestion({ focus = false } = {}) {
  instance?.destroy(); instance = undefined;
  hintCount = 0; revealed = false; assisted = false; successReported = false;
  const q = question;
  const no = String(selected.game.questions.indexOf(q) + 1).padStart(2,'0');
  const list = filtered();
  const index = list.indexOf(q);
  const next = list[index + 1];
  $('#board').innerHTML = '<div class="board-head"><div><p class="eyebrow">' + selected.label + ' · 第 ' + no + ' 题</p><h2 id="game-title" tabindex="-1">' + e(q.title) + '</h2></div><div class="board-badges"><span class="level level-' + q.difficulty + '">' + levels[q.difficulty] + '难度</span><span class="board-done"' + (solved.has(idFor(q)) ? '' : ' hidden') + '>' + doneLabel + '</span></div></div>' +
    '<p class="prompt">' + e(q.prompt) + '</p><div id="game" class="game-stage"></div>' +
    '<div class="controls"><button type="button" class="primary" data-action="check">检查答案</button><button type="button" data-action="hint">' + (selected.key === 'tangram' ? '帮我拼一块' : '看提示') + '</button><button type="button" data-action="reset">重来</button><button type="button" data-action="answer" aria-expanded="false" aria-controls="answer-detail">看答案</button></div>' +
    '<div id="feedback" class="feedback" role="status" aria-live="polite" aria-atomic="true"></div><ol id="hint-detail" class="help-detail" hidden></ol><p id="answer-detail" class="help-detail" hidden></p>' +
    '<div class="board-foot"><span>当前筛选：第 ' + (index + 1) + ' / ' + list.length + ' 题</span>' + (next ? '<button type="button" data-question="' + e(next.id) + '">下一题 →</button>' : '<span>已到本组最后一题</span>') + '</div>';
  try {
    instance = selected.game.mount($('#game'), q, { onSolved: result => {
      if (!revealed && !successReported) reportCheck(result);
    } });
  } catch (error) {
    console.error(error);
    $('#game').textContent = selected.key === 'patterns' ? '题目加载失败，请点「重来」。' : '无法启动这道题的 3D 画面。请用支持 WebGL 的 Safari 或 Chrome 浏览器打开，再点「重来」。';
    $('[data-action="check"]').disabled = true;
    if (selected.key === 'tangram') $('[data-action="hint"]').disabled = true;
  }
  if (focus) $('#game-title').focus({ preventScroll: true });
}
function reportCheck({ correct, message }) {
  if (!correct) showFeedback(message, 'retry');
  else if (revealed) showFeedback('这是答案演示，不计入完成。点「重来」可以自己试一次。');
  else if (assisted) showFeedback('拼对了！这次用了拼放提示，不计入独立完成。', 'success');
  else {
    const id = idFor(question);
    const alreadySolved = solved.has(id);
    if (!alreadySolved) {
      solved.add(id);
      try { localStorage.setItem(key, JSON.stringify([...solved])); } catch { /* progress still works this session */ }
      $('.board-done').hidden = false;
      updateProgress(); drawPicker();
    }
    if (!successReported) {
      successReported = true;
      const detail = alreadySolved ? '这道题之前已记录。' : '已记入独立完成进度。';
      showFeedback(message + ' ' + detail, 'success');
      if (selected.key === 'tangram') celebrateTangram();
    } else showFeedback(message, 'success');
  }
}
function handleAction(action) {
  if (action === 'reset') { openQuestion(); $('[data-action="reset"]').focus(); showFeedback('已回到这道题的起点。'); }
  if (action === 'check' && instance) reportCheck(instance.check());
  if (action === 'hint' && selected.key === 'tangram') {
    const result = instance?.hint();
    if (!result) return;
    if (result.placed) {
      assisted = true;
      const stage = $('.tg-stage');
      if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start', behavior: 'instant' });
      showFeedback(result.done ? '已经拼完整了，可以检查答案。' : result.overlap
        ? '放好了一块；把挡住它的拼片挪开就能继续。' : '放好了一块，剩下的你来试试。');
    } else showFeedback('已经拼完整了，可以检查答案。');
    return;
  }
  if (action === 'hint' && hintCount < question.hints.length) {
    const detail = $('#hint-detail');
    const item = document.createElement('li');
    item.textContent = question.hints[hintCount++];
    detail.append(item); detail.hidden = false;
    showFeedback('已显示第 ' + hintCount + ' 条提示。');
    const button = $('[data-action="hint"]');
    button.textContent = hintCount < question.hints.length ? '下一条提示' : '提示已展开';
    button.setAttribute('aria-disabled', String(hintCount === question.hints.length));
  }
  if (action === 'answer') {
    if (!revealed) {
      revealed = true;
      const detail = $('#answer-detail');
      detail.textContent = [question.answer, question.explanation].filter(Boolean).join('　');
      detail.hidden = false;
      $('[data-action="answer"]').setAttribute('aria-expanded', 'true');
      $('[data-action="answer"]').textContent = '重看答案';
    }
    instance?.reveal();
    if (selected.key === 'tangram') $('[data-action="hint"]').disabled = true;
    showFeedback('已展开答案；本次不计入独立完成。');
  }
}
function scrollBoard() {
  $('#board').scrollIntoView({ block:'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
function goToQuestion(cat, next) {
  if (!next || (cat === selected && next === question)) return;
  if (cat !== selected || !filtered().includes(next)) difficulty = 'all';
  selected = cat;
  question = next;
  updateCategorySelection(); drawPicker({ revealCurrent: true }); openQuestion({ focus: true }); scrollBoard();
}
$('#quick-question').addEventListener('change', event => {
  const value = event.currentTarget.value;
  for (const cat of categories) {
    const next = cat.game.questions.find(q => idFor(q, cat) === value);
    if (next) { goToQuestion(cat, next); break; }
  }
});
root.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !root.contains(button)) return;
  const data = button.dataset;
  if (data.step !== undefined) {
    const list = filtered();
    goToQuestion(selected, list[list.indexOf(question) + Number(data.step)]);
  } else if (data.category !== undefined) {
    const cat = categories.find(cat => cat.key === data.category);
    if (selected === cat) return;
    selected = cat; difficulty = 'all'; question = filtered()[0];
    // Keep the tapped control and the viewport stable. On touch devices the
    // next gesture must not compete with focus-driven or scripted scrolling.
    updateCategorySelection(); drawPicker(); openQuestion();
  } else if (data.level !== undefined) {
    if (difficulty === data.level) return;
    difficulty = data.level;
    const changed = !filtered().includes(question);
    if (changed) question = filtered()[0];
    drawPicker();
    if (changed) openQuestion();
    else {
      const i = filtered().indexOf(question);
      const foot = $('.board-foot');
      const next = filtered()[i + 1];
      foot.innerHTML = '<span>当前筛选：第 ' + (i + 1) + ' / ' + filtered().length + ' 题</span>' + (next ? '<button type="button" data-question="' + e(next.id) + '">下一题 →</button>' : '<span>已到本组最后一题</span>');
    }
    $(      '[data-level="' + difficulty + '"]'    ).focus();
  } else if (data.question !== undefined) {
    const next = filtered().find(q => String(q.id) === data.question);
    goToQuestion(selected, next);
  } else if (data.action !== undefined) handleAction(data.action);
});
updateProgress(); drawCategories(); drawPicker(); openQuestion();
