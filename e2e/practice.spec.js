import { expect, test } from '@playwright/test';
import { questions as patterns } from '../src/patterns.js';

const choose = (page, key) => page.locator('[data-category="' + key + '"]').tap();

test('published subpath loads all games and all difficulty groups', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '智力练习场' })).toBeVisible();
  await expect(page.locator('#progress')).toHaveText('独立完成 0 / 36');
  for (const key of ['tangram', 'matches', 'patterns']) {
    await choose(page, key);
    await expect(page.locator('.question-link')).toHaveCount(12);
    if (key !== 'patterns') await expect(page.locator('#game canvas').first()).toBeVisible();
    for (const level of ['low', 'medium', 'high']) {
      await page.locator('[data-level="' + level + '"]').tap();
      await expect(page.locator('.question-link')).toHaveCount(4);
      await expect(page.locator('#game-title')).toHaveText(await page.locator('.question-link').first().locator('.question-name').textContent());
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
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
  await expect(page.locator('#progress')).toHaveText('独立完成 0 / 36');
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
  await expect(page.locator('.category-progress')).toHaveText('已完成 1 / 12');
  await page.getByRole('button', { name: '检查答案' }).tap();
  await expect(page.locator('#progress')).toHaveText('独立完成 1 / 36');
  await page.reload();
  await expect(page.locator('#progress')).toHaveText('独立完成 1 / 36');
  await choose(page, 'patterns');
  await expect(page.locator('.board-done')).toBeVisible();
  await expect(page.locator('.category-progress')).toHaveText('已完成 1 / 12');
  await expect(page.locator('#celebration')).toHaveCount(0);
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
  await expect(quick.locator('option')).toHaveCount(36);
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

test('the page scrolls immediately after loading and swipes starting on a piece still scroll', async ({ page, context, browserName }) => {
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
  await swipe(510, 550);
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
  // Reset prior gesture momentum, then swipe toward the top so the assertion
  // does not depend on how much space remains below the board.
  await page.reload();
  const canvas = page.locator('.tg-canvas');
  await canvas.evaluate(node => window.scrollBy(0, node.getBoundingClientRect().top - 100));
  const box = await canvas.boundingBox();
  // This is the same red piece center exercised by the touch placement test.
  const x = Math.round(box.x + box.width * .27);
  const y = Math.round(box.y + box.height * .69);
  const initial = await page.evaluate(() => scrollY);
  expect(initial).toBeGreaterThan(100);
  await swipe(x, y, 1);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(initial - 30);
  await expect(page.locator('.tg-piece-picker')).toHaveValue('');
  await expect(page.getByRole('combobox', { name: '快速选题' })).toBeInViewport();
});

test('a selected piece can be dragged without moving the page, and blank wood still scrolls', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Continuous touch uses Chrome DevTools Protocol');
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const canvas = page.locator('.tg-canvas');
  await canvas.evaluate(node => window.scrollBy(0, node.getBoundingClientRect().top - 100));
  const box = await canvas.boundingBox();
  const point = (x, y) => ({ x: Math.round(box.x + box.width * x), y: Math.round(box.y + box.height * y) });
  const start = point(.27, .69);
  const target = page.locator('.tg-drag-target');
  await expect(target).toBeHidden();
  await page.touchscreen.tap(start.x, start.y);
  await expect(page.locator('.tg-piece-picker')).toHaveValue('0');
  await expect(target).toBeVisible();
  const from = await target.boundingBox();
  const initial = await page.evaluate(() => scrollY);
  const cdp = await context.newCDPSession(page);
  async function drag(points) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [points[0]] });
    for (const point of points.slice(1)) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await drag([start, point(.33, .57), point(.42, .40), point(.50, .22)]);
  expect((await target.boundingBox()).y).toBeLessThan(from.y - 60);
  expect(await page.evaluate(() => scrollY)).toBe(initial);
  const blank = point(.08, .65);
  await drag([blank, ...[30, 85, 155, 210].map(dy => ({ x: blank.x, y: blank.y + dy }))]);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(initial - 30);
  await expect(page.locator('.tg-piece-picker')).toHaveValue('0');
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
  await expect(page.locator('#progress')).toHaveText('独立完成 0 / 36');
  await page.getByRole('button', { name: '重来', exact: true }).tap();
  await check.tap();
  await expect(page.locator('#feedback')).toHaveAttribute('data-tone', 'retry');
});
