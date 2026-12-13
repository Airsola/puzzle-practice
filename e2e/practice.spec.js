import { expect, test } from '@playwright/test';
import { questions as patterns } from '../src/patterns.js';
import { questions as tangram } from '../src/tangram.js';
import { questions as matches } from '../src/matches.js';

const banks = { tangram, matches, patterns };
const total = Object.values(banks).reduce((count, bank) => count + bank.length, 0);

const choose = (page, key) => page.locator('[data-category="' + key + '"]').tap();

test('published subpath loads all games and all difficulty groups', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '智力练习场' })).toBeVisible();
  await expect(page.locator('#progress')).toHaveText(`独立完成 0 / ${total}`);
  for (const key of ['tangram', 'matches', 'patterns']) {
    await choose(page, key);
    await expect(page.locator('.question-link')).toHaveCount(banks[key].length);
    if (key !== 'patterns') await expect(page.locator('#game canvas').first()).toBeVisible();
    for (const level of ['low', 'medium', 'high']) {
      await page.locator('[data-level="' + level + '"]').tap();
      await expect(page.locator('.question-link')).toHaveCount(banks[key].filter(q => q.difficulty === level).length);
      await expect(page.locator('#game-title')).toHaveText(await page.locator('.question-link').first().locator('.question-name').textContent());
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('the two-column picker scrolls internally without stretching the whole practice row', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('./');
  const picker = page.locator('.picker');
  const list = page.locator('.question-list');
  const board = page.locator('#board');
  const before = await Promise.all([picker.boundingBox(), list.boundingBox(), board.boundingBox()]);
  expect(before.every(Boolean)).toBe(true);
  expect(await list.evaluate(node => node.scrollHeight > node.clientHeight)).toBe(true);
  expect(before[0].height).toBeLessThan(before[2].height);

  await page.locator('#quick-question').selectOption('tangram:tg-dagger');
  await expect(page.locator('#game-title')).toHaveText('古剑');
  await expect(page.locator('.question-link').last()).toBeInViewport({ ratio: 0.99 });
  expect(await list.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  expect((await picker.boundingBox()).height).toBeLessThan((await board.boundingBox()).height);
});

test('expanded matchstick and pattern banks expose their new final questions', async ({ page }) => {
  await page.goto('./');
  await page.locator('[data-category="matches"]').click();
  await expect(page.locator('.question-link')).toHaveCount(45);
  await page.locator('#quick-question').selectOption('matches:mt-seven-two-nine');
  await expect(page.locator('#game-title')).toHaveText('七加二等于九');
  await expect(page.locator('.mt-stage')).toBeVisible();

  await page.locator('[data-category="patterns"]').click();
  await expect(page.locator('.question-link')).toHaveCount(24);
  await page.locator('#quick-question').selectOption('patterns:pattern-triangle-dots');
  await expect(page.locator('#game-title')).toHaveText('三角点阵长大了');
  await expect(page.locator('.patterns__choice')).toHaveCount(4);
});

test('the single-column picker keeps its horizontal question strip', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 900 });
  await page.goto('./');
  const list = page.locator('.question-list');
  expect(await list.evaluate(node => ({ overflowX: getComputedStyle(node).overflowX, overflowY: getComputedStyle(node).overflowY, maxHeight: getComputedStyle(node).maxHeight })))
    .toEqual({ overflowX: 'auto', overflowY: 'hidden', maxHeight: 'none' });
});

test('tangram filters reflect silhouette clues and keep progress after reclassification', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('puzzle-practice-solved-v1', JSON.stringify(['tangram:tg-square'])));
  await page.goto('./');
  const link = id => page.locator('[data-question="tg-' + id + '"]');

  await page.locator('[data-level="low"]').tap();
  await expect(link('rocket')).toBeVisible();
  await expect(link('dog')).toBeVisible();
  await expect(link('square')).toHaveCount(0);

  await page.locator('[data-level="high"]').tap();
  await link('square').tap();
  await expect(page.locator('#game-title')).toHaveText('正方形');
  await expect(page.locator('.board-badges .level')).toHaveText('高难度');
  await expect(page.locator('.board-done')).toBeVisible();
  await expect(page.locator('#progress')).toHaveText(`独立完成 1 / ${total}`);
});

test('a new pentagonal house opens from the quick picker and has a playable reference', async ({ page }) => {
  await page.goto('./');
  await page.locator('#quick-question').selectOption('tangram:tg-pentagon-house');
  await expect(page.locator('#game-title')).toHaveText('五边形小房子');
  await expect(page.locator('.tg-canvas')).toBeVisible();
  await page.getByRole('button', { name: '看答案' }).tap();
  await expect(page.locator('#answer-detail')).toContainText('绿色在屋尖');
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#feedback')).toContainText('答案演示');
  await expect(page.locator('#progress')).toHaveText(`独立完成 0 / ${total}`);
});

test('new convex and figurative silhouettes are playable from the quick picker', async ({ page }) => {
  await page.goto('./');
  for (const [id, title] of [['isosceles-trapezoid', '等腰梯形'], ['crane', '展翅鹤'], ['dog', '立耳小狗']]) {
    await page.locator('#quick-question').selectOption('tangram:tg-' + id);
    await expect(page.locator('#game-title')).toHaveText(title);
    await expect(page.locator('.tg-canvas')).toBeVisible();
    await page.getByRole('button', { name: '看答案' }).tap();
    await page.getByRole('button', { name: '检查答案' }).tap();
    await expect(page.locator('#feedback')).toContainText('答案演示');
  }
  await expect(page.locator('#progress')).toHaveText(`独立完成 0 / ${total}`);
});

test('switching categories updates in place without moving the viewport or replacing the tapped button', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('./');
  const choices = page.locator('.categories button');
  const original = await choices.elementHandles();
  for (const key of ['matches', 'patterns', 'tangram']) {
    await choose(page, key);
    await expect(page.locator('[data-category="' + key + '"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect(await page.locator('#game-title').evaluate(el => el === document.activeElement)).toBe(false);
    for (const button of original) expect(await button.evaluate(el => el.isConnected)).toBe(true);
  }
});

test('hint stages and explicit reveal do not inflate independent progress', async ({ page }) => {
  await page.goto('./');
  await choose(page, 'patterns');
  await expect(page.locator('#answer-detail')).toBeHidden();
  await page.getByRole('button', { name: '看提示' }).tap();
  await expect(page.locator('#hint-detail li')).toHaveCount(1);
  await page.getByRole('button', { name: '下一条提示' }).tap();
  await expect(page.locator('#hint-detail li')).toHaveCount(2);
  await page.getByRole('button', { name: '看答案' }).tap();
  await expect(page.locator('#answer-detail')).toContainText(patterns[0].answer);
  await expect(page.locator('.patterns__correct-tag:not([hidden])')).toHaveText('正确答案');
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#progress')).toHaveText(`独立完成 0 / ${total}`);
  await expect(page.locator('.board-done')).toBeHidden();
  await expect(page.locator('#celebration')).toHaveCount(0);
  await page.getByRole('button', { name: '重来', exact: true }).tap();
  await expect(page.locator('#answer-detail')).toBeHidden();
  await expect(page.locator('#hint-detail')).toBeHidden();
  await page.locator('.board-foot button').tap();
  await expect(page.locator('#game-title')).toHaveText(patterns[1].title);
});

test('touch selection lets a child retry, solve and keep progress after reload', async ({ page }) => {
  await page.goto('./');
  await choose(page, 'patterns');
  const options = page.locator('.patterns__choice');
  const index = patterns[0].choices.findIndex(option => option.label === patterns[0].answer);
  await options.nth((index + 1) % patterns[0].choices.length).tap();
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#feedback')).toContainText('还不对');
  await options.nth(index).tap();
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'success');
  await expect(page.locator('#feedback')).toContainText('已记入独立完成进度');
  await expect(page.locator('#celebration, .celebration-toast, .celebration-confetti')).toHaveCount(0);
  await expect(page.locator('.board-done')).toBeVisible();
  await expect(page.locator('.question-link[aria-current="true"] .done')).toHaveText('✓ 已完成');
  await expect(page.locator('.category-progress')).toHaveText('已完成 1 / 24');
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#progress')).toHaveText(`独立完成 1 / ${total}`);
  await page.reload();
  await expect(page.locator('#progress')).toHaveText(`独立完成 1 / ${total}`);
  await choose(page, 'patterns');
  await expect(page.locator('.board-done')).toBeVisible();
  await expect(page.locator('.category-progress')).toHaveText('已完成 1 / 24');
  await expect(page.locator('#celebration')).toHaveCount(0);
});

test('old progress survives a new beginner solve and reload', async ({ page }) => {
  await page.goto('./');
  const key = 'puzzle-practice-solved-v1';
  const previous = ['matches:mt-change-sign', 'matches:mt-seven-two-nine', 'patterns:pattern-lanterns', 'tangram:tg-square'];
  await page.evaluate(([key, ids]) => localStorage.setItem(key, JSON.stringify(ids)), [key, previous]);
  await page.reload();
  await page.locator('#quick-question').selectOption('matches:mt-middle-wall');
  await expect(page.locator('.category-progress')).toHaveText('已完成 2 / 45');
  await page.locator('.mt-slot[data-slot="v30"]').tap();
  await page.locator('.mt-slot[data-slot="v10"]').tap();
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('.category-progress')).toHaveText('已完成 3 / 45');
  await page.reload();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key))
    .toEqual([...previous, 'matches:mt-middle-wall']);
  await expect(page.locator('#progress')).toHaveText('独立完成 5 / ' + total);
});

test('matchsticks accepts a touch move that makes the equation true', async ({ page }) => {
  await page.goto('./');
  await choose(page, 'matches');
  await page.locator('[data-question="mt-switch-sides"]').tap();
  // The right-up stick of 3 can be placed in the left-up slot, turning 3 into 5.
  await page.locator('.mt-slot[data-slot="2:b"]').tap();
  await page.locator('.mt-slot[data-slot="2:f"]').tap();
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'success');
});

test('matchsticks accepts a square formed with one touch move', async ({ page }) => {
  await page.goto('./');
  await choose(page, 'matches');
  await page.locator('[data-question="mt-close-a-square"]').tap();
  await page.locator('.mt-slot[data-slot="h10"]').tap();
  await page.locator('.mt-slot[data-slot="v10"]').tap();
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'success');
});

test('top question picker stays reachable and reload returns to the top', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const build = page.locator('.build-info time');
  await expect(build).toBeVisible();
  await expect(build).toHaveText(/^[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}$/);
  const builtAt = await build.getAttribute('datetime');
  const quick = page.getByRole('combobox', { name: '快速选题' });
  await expect(quick.locator('option')).toHaveCount(total);
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(quick).toBeInViewport();
  await quick.selectOption('tangram:tg-square');
  await expect(page.locator('#game-title')).toHaveText('正方形');
  await page.locator('[data-step="1"]').tap();
  await expect(quick).not.toHaveValue('tangram:tg-square');
  await page.locator('[data-step="-1"]').tap();
  await expect(quick).toHaveValue('tangram:tg-square');
  await expect.poll(() => page.evaluate(() => document.querySelector('#game-title').getBoundingClientRect().top - document.querySelector('.top').getBoundingClientRect().bottom)).toBeGreaterThan(0);
  await page.evaluate(() => history.replaceState(history.state, '', '#main'));
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.reload();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(build).toHaveAttribute('datetime', builtAt);
});

test('the page scrolls outside the board immediately after loading and switching categories', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Continuous touch uses Chrome DevTools Protocol');
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const cdp = await context.newCDPSession(page);
  async function swipe(x, y, direction = -1) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (const dy of [30, 85, 155, 210]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + direction * dy }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await swipe(12, 550);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(30);
  for (const key of ['matches', 'patterns', 'tangram']) {
    await page.reload();
    if (key === 'tangram') await choose(page, 'patterns');
    await choose(page, key);
    const tab = await page.locator('[data-category="' + key + '"]').boundingBox();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await swipe(Math.round(tab.x + tab.width / 2), Math.round(tab.y + tab.height * .8));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(30);
  }
  await expect(page.getByRole('combobox', { name: '快速选题' })).toBeInViewport();
});

test('dragging a piece only moves the piece; swiping empty wood or beside the board scrolls', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Continuous touch uses Chrome DevTools Protocol');
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const canvas = page.locator('.tg-canvas');
  await canvas.evaluate(node => window.scrollBy(0, node.getBoundingClientRect().top - 100));
  const box = await canvas.boundingBox();
  const point = (x, y) => ({ x: Math.round(box.x + box.width * x), y: Math.round(box.y + box.height * y) });
  const start = point(.27, .69);
  const picker = page.locator('.tg-piece-picker');
  await expect(picker).toHaveValue('');
  const initial = await page.evaluate(() => scrollY);
  const cdp = await context.newCDPSession(page);
  async function drag(points) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [points[0]] });
    for (const point of points.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await drag([start, point(.33, .57), point(.42, .40), point(.50, .22)]);
  expect(await page.evaluate(() => scrollY)).toBe(initial);
  await expect(picker).toHaveValue('0');
  await picker.evaluate(node => { node.value = ''; node.dispatchEvent(new Event('change')); });
  const destination = point(.50, .22);
  await page.touchscreen.tap(destination.x, destination.y);
  await expect(picker).toHaveValue('0');
  // Use the same empty point that accepted a tap, before any piece was dropped there.
  await page.reload();
  await canvas.evaluate(node => window.scrollBy(0, node.getBoundingClientRect().top - 100));
  await drag([destination, ...[30, 85, 155, 210].map(dy => ({ x: destination.x, y: destination.y + dy }))]);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(initial - 30);
  await expect(picker).toHaveValue('');

  await canvas.evaluate(node => window.scrollBy(0, node.getBoundingClientRect().top - 100));
  const gutter = { x: 12, y: point(0, .50).y };
  await drag([gutter, ...[30, 85, 155, 210].map(dy => ({ x: gutter.x, y: gutter.y + dy }))]);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(initial - 30);
});

test('a landscape tablet can place a tangram piece with two taps', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await choose(page, 'tangram');
  const canvas = page.locator('.tg-canvas');
  await canvas.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const before = await canvas.screenshot();
  const box = await canvas.boundingBox();
  expect(box.height).toBeLessThan(768);
  const tap = (x, y) => page.touchscreen.tap(Math.round(box.x + box.width * x), Math.round(box.y + box.height * y));
  const picker = page.locator('.tg-piece-picker');
  await tap(.27, .69);
  await expect(picker).toHaveValue('0');
  await tap(.50, .22);
  await expect(picker).toHaveValue('');
  await tap(.50, .22);
  await expect(picker).toHaveValue('0');
  const after = await canvas.screenshot();
  expect(after.equals(before)).toBe(false);
});

test('independently placing the last tangram piece shows a temporary, non-blocking celebration', async ({ page, context, browserName }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const time = Date.now();
  await page.clock.install({ time });
  await page.clock.pauseAt(time + 60_000);
  await page.goto('./');
  const canvas = page.locator('.tg-canvas');
  await canvas.evaluate(node => window.scrollBy(0, node.getBoundingClientRect().top - 100));
  const initialY = await page.evaluate(() => scrollY);
  const box = await canvas.boundingBox();
  // Square solution: target centroids plus left turns from the starting poses.
  const goals = [[2,2/3,3], [2/3,2,3], [10/3,10/3,2,true], [1,11/3,0],
    [8/3,2,2], [2,3,7], [7/2,3/2,7]];
  const [unitsW, unitsH] = await canvas.evaluate(node => node.parentElement.style.aspectRatio.split('/').map(Number));
  const picker = page.locator('.tg-piece-picker');
  const celebration = page.locator('#celebration');
  for (const [i, [x, y, turns, flip]] of goals.entries()) {
    await picker.evaluate((control, { i, turns, flip }) => {
      control.value = String(i);
      control.dispatchEvent(new Event('change'));
      const toolbar = control.parentElement;
      for (let n = 0; n < turns; n++) toolbar.querySelector('.tg-rotate-ccw').click();
      if (flip) toolbar.querySelector('.tg-flip').click();
    }, { i, turns, flip });
    await page.touchscreen.tap(Math.round(box.x + (x + 3.3) / unitsW * box.width), Math.round(box.y + (4.5 - y) / unitsH * box.height));
    if (i < 6) await expect(celebration).toHaveCount(0);
  }
  await expect(celebration).toHaveText(/拼图成功！/);
  await expect(page.locator('#progress')).toHaveText(`独立完成 1 / ${total}`);
  expect(await page.evaluate(() => scrollY)).toBe(initialY);
  expect(await celebration.locator('strong').evaluate(node => {
    const box = node.getBoundingClientRect();
    return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.matches('.tg-canvas');
  })).toBe(true);
  if (browserName === 'chromium') {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 12, y: 385 }] });
    for (const dy of [32, 84, 150]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 12, y: 385 + dy }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(initialY - 30);
    await expect(celebration).toBeAttached();
  }
  await page.clock.fastForward(3600);
  await expect(celebration).toHaveCount(0);
  await expect(page.locator('#feedback')).toContainText('已记入独立完成进度');
});

test('tangram controls rotate and flip, then reveal a correctly packed outline', async ({ page }) => {
  await page.goto('./');
  await choose(page, 'tangram');
  const picker = page.getByRole('combobox', { name: '选择一块拼片' });
  const rotate = page.getByRole('button', { name: '顺时针旋转 45°', exact: true });
  const flip = page.getByRole('button', { name: '翻转选中的拼片' });
  await expect(rotate).toBeDisabled();
  await picker.selectOption('6');
  await rotate.tap();
  await flip.tap();
  await expect(page.locator('.tg-status')).toContainText('平行四边形');
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'retry');
  await page.getByRole('button', { name: '看答案' }).tap();
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#feedback')).toContainText('答案演示');
  await expect(page.locator('#celebration')).toHaveCount(0);
  await expect(picker).toBeDisabled();
});

test('tangram hint places one block at a time, without text hints or independent credit', async ({ page }) => {
  await page.goto('./');
  await choose(page, 'tangram');
  const hint = page.getByRole('button', { name: '帮我拼一块' });
  const check = page.getByRole('button', { name: '检查答案' });
  await hint.tap();
  await expect(page.locator('#hint-detail')).toBeHidden();
  await expect(page.locator('#answer-detail')).toBeHidden();
  await check.tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'retry');
  for (let i = 1; i < 7; i++) await hint.tap();
  await check.tap();
  await expect(page.locator('#feedback')).toContainText('不计入独立完成');
  await expect(page.locator('#progress')).toHaveText(`独立完成 0 / ${total}`);
  await expect(page.locator('#celebration')).toHaveCount(0);
  await page.getByRole('button', { name: '重来', exact: true }).tap();
  await check.tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'retry');
});
