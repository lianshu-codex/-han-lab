import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';

const appUrl = new URL('../public/portfolio/apps/lesson-planner.html', import.meta.url).href;
let browser;

before(async () => {
  browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
});

after(async () => {
  await browser?.close();
});

async function openBoard(page) {
  await page.context().setOffline(true);
  await page.goto(appUrl);
  await page.getByRole('heading', { name: '备课看板' }).waitFor();
}

async function addCard(page, title) {
  await page.getByRole('button', { name: '新建备课', exact: true }).click();
  const editor = page.getByRole('dialog');
  await editor.getByLabel('课题').fill(title);
  await editor.getByLabel('班级').fill('四年级奥数');
  await editor.getByLabel('备课笔记').fill('准备一张方格纸。');
  await editor.getByRole('button', { name: '保存' }).click();
  await page.getByRole('button', { name: title, exact: true }).waitFor();
}

test('offline lesson cards support drag, ordering, edit, search, reload and backup', async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 780 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await openBoard(page);
    assert.deepEqual(await page.locator('.column-head h2').allTextContents(), ['待备课', '备课中', '已备课']);
    assert.equal(await page.locator('.kanban-card').count(), 0);
    await addCard(page, '植树问题');
    await addCard(page, '一笔画');

    const todo = page.locator('[data-column-id="to-do"]');
    const inProgress = page.locator('[data-column-id="in-progress"]');
    const done = page.locator('[data-column-id="done"]');
    const second = todo.locator('.kanban-card').filter({ hasText: '一笔画' });
    await second.getByRole('button', { name: '一笔画' }).focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('aria-label'), '向上移动');
    await page.keyboard.press('Enter');
    assert.deepEqual(await todo.locator('h3').allTextContents(), ['一笔画', '植树问题']);

    const title = todo.getByRole('button', { name: '植树问题', exact: true });
    const start = await title.boundingBox();
    const target = await inProgress.locator('.column-cards').boundingBox();
    assert.ok(start && target);
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(target.x + 30, target.y + 48, { steps: 10 });
    await page.locator('.kanban-card.dragging').waitFor();
    assert.match(await page.locator('.kanban-card.dragging').evaluate(card => getComputedStyle(card).transitionProperty), /transform/);
    await page.mouse.up();
    await inProgress.getByRole('button', { name: '植树问题', exact: true }).waitFor();
    assert.equal(await page.getByRole('dialog').count(), 0);

    await inProgress.getByRole('button', { name: '植树问题', exact: true }).press('Enter');
    const editor = page.getByRole('dialog');
    await editor.getByLabel('备课进度').selectOption('done');
    await editor.getByRole('button', { name: '保存' }).click();
    await done.getByRole('button', { name: '植树问题', exact: true }).waitFor();
    await page.getByRole('searchbox').fill('一笔');
    assert.deepEqual(await page.locator('.kanban-card h3').allTextContents(), ['一笔画']);
    await page.reload();
    await done.getByRole('button', { name: '植树问题', exact: true }).waitFor();

    const downloadEvent = page.waitForEvent('download');
    await page.getByRole('button', { name: '导出备份' }).click();
    const download = await downloadEvent;
    const backup = await readFile(await download.path());
    assert.equal(JSON.parse(backup).cards.length, 2);
    await page.locator('input[type="file"]').setInputFiles({ name: '备份.json', mimeType: 'application/json', buffer: backup });
    await page.getByRole('status').filter({ hasText: '没有新增备课记录' }).waitFor();
    assert.equal(await page.locator('.kanban-card').count(), 2);
    assert.deepEqual(errors, []);
  } finally {
    await page.context().close();
  }
});

test('mobile board fits the viewport and honors reduced motion', async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  try {
    await openBoard(page);
    await addCard(page, '分数加法');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    const board = page.getByRole('region', { name: '备课进度' });
    assert.equal(await board.evaluate(element => element.scrollWidth > element.clientWidth), true);
    const card = page.locator('.kanban-card');
    assert.equal(await card.evaluate(element => getComputedStyle(element).transitionDuration), '0s');
    await card.getByRole('button', { name: '分数加法' }).tap();
    const editor = page.getByRole('dialog');
    await editor.getByLabel('备课进度').selectOption('in-progress');
    await editor.getByRole('button', { name: '保存' }).tap();
    await page.locator('[data-column-id="in-progress"] .kanban-card').waitFor();
  } finally {
    await page.context().close();
  }
});
