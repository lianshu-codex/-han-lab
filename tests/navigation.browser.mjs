import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base = process.env.HAN_LAB_BASE_URL || 'http://localhost:5173';
let browser, page;
const errors=[];
before(async()=>{
  browser=await chromium.launch({headless:true,...(process.platform==='win32'?{channel:'msedge'}:{})});
  page=await browser.newPage({viewport:{width:1440,height:900}});
  page.on('pageerror',e=>errors.push(e.message));
});
after(async()=>{await browser?.close();});
test('the home work demos alternate their first switches and then keep a ten-second cadence', async () => {
  await page.goto(base);
  assert.equal(await page.getByRole('link', { name: '探索所有ppt', exact: true }).count(), 1);
  const grid = page.locator('.work-demo-grid');
  await grid.scrollIntoViewIfNeeded();
  const top = grid.locator('.work-demo-card--top .work-demo-title');
  const bottom = grid.locator('.work-demo-card--bottom .work-demo-title');
  const roll = grid.locator('.work-demo-card--featured video');
  await roll.waitFor();
  const start = performance.now();
  assert.equal(await roll.evaluate((video) => video.loop && video.muted), true);
  assert.equal(await top.innerText(), '钢琴演示 C3–C5');
  assert.equal(await bottom.innerText(), '花园连连看 · 五岛之旅');

  const waitForTitle = (selector, title) => page.waitForFunction(
    ({ selector, title }) => document.querySelector(selector)?.textContent === title,
    { selector, title },
    { timeout: 9000 },
  );
  const assertSwitchTime = (seconds) =>
    assert.ok(Math.abs(performance.now() - start - seconds * 1000) < 1500);
  await waitForTitle('.work-demo-card--top .work-demo-title', '教师备课进度管理');
  assertSwitchTime(5);
  assert.equal(await bottom.innerText(), '花园连连看 · 五岛之旅');
  await waitForTitle('.work-demo-card--bottom .work-demo-title', '2048 经典版');
  assertSwitchTime(10);
  assert.equal(await top.innerText(), '教师备课进度管理');
  await waitForTitle('.work-demo-card--top .work-demo-title', '钢琴演示 C3–C5');
  assertSwitchTime(15);
  assert.equal(await bottom.innerText(), '2048 经典版');
  await waitForTitle('.work-demo-card--bottom .work-demo-title', '花园连连看 · 五岛之旅');
  assertSwitchTime(20);
  assert.equal(await top.innerText(), '钢琴演示 C3–C5');
});

test('the replacement roll-call app reads the existing roster and the removed game no longer opens', async () => {
  const context = await browser.newContext();
  try {
    await context.addInitScript(() => {
      localStorage.setItem('classroom-random-rollcall-stage-v1', JSON.stringify({
        schemaVersion: 2,
        classes: [{ id: 'demo', name: '迁移测试班级', students: ['示例同学'], picked: [], excluded: [] }],
        currentClassId: 'demo',
      }));
    });
    const isolated = await context.newPage();
    await isolated.goto(base + '/portfolio/apps/random-roll-call.html');
    assert.equal(await isolated.title(), '课序 · 课堂点名');
    assert.match(await isolated.locator('#rosterList').innerText(), /示例同学/);
    const removed = await isolated.request.get(base + '/portfolio/games/qingzhu-sword-array/index.html');
    assert.equal(removed.status(), 404);
  } finally {
    await context.close();
  }
});

test('the header planets rotate on their axes while the surrounding elements animate', async () => {
  await page.goto(base);
  const scene = page.locator('.brand-scene');
  assert.equal(await scene.count(), 1);
  const world = scene.locator('.brand-world');
  const book = scene.locator('.brand-book');
  const sun = scene.locator('.brand-sun');
  const plane = scene.locator('.brand-plane');
  const appearance = (part) => part.evaluate((el) => {
    const { animationName, backgroundImage, visibility } = getComputedStyle(el);
    return { animationName, backgroundImage, visibility };
  });
  const assertAxialRotation = async () => {
    const initialPosition = await world.evaluate((el) => getComputedStyle(el).backgroundPositionX);
    await page.waitForFunction((position) => {
      const style = getComputedStyle(document.querySelector('.brand-world'));
      return style.backgroundPositionX !== position && style.transform === 'none';
    }, initialPosition, { timeout: 3000 });
  };
  assert.match((await appearance(world)).backgroundImage, /earth-rotation\.webp/);
  for (const part of [world, book, sun, plane]) {
    assert.notEqual((await appearance(part)).animationName, 'none');
  }
  await assertAxialRotation();

  await page.getByRole('button', { name: '切换至夜间模式' }).click();
  await page.getByRole('button', { name: '切换至日间模式' }).waitFor();
  assert.match((await appearance(world)).backgroundImage, /moon-rotation\.webp/);
  await assertAxialRotation();
  assert.equal((await appearance(sun)).visibility, 'hidden');
  assert.equal((await appearance(book)).visibility, 'visible');
  assert.equal((await appearance(plane)).visibility, 'visible');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const part of [world, book, sun, plane]) {
    assert.equal((await appearance(part)).animationName, 'none');
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: '切换至日间模式' }).click();
  await page.getByRole('button', { name: '切换至夜间模式' }).waitFor();
  assert.match((await appearance(world)).backgroundImage, /earth-rotation\.webp/);
});

test('home PPT gallery starts sliding automatically and the uploaded lessons are keyboard accessible', async () => {
  const response = await page.goto(base);
  assert.equal(response.ok(), true);
  const courses = page.locator('#courses');
  const tracks = courses.locator('.course-track');
  assert.equal(await tracks.count(), 3);
  assert.equal(await courses.getByRole('heading', { name: 'PPT 作品展示' }).count(), 1);
  assert.equal(await courses.getByRole('checkbox', { name: '自动滑动' }).count(), 0);
  assert.equal(await page.locator('.lab-hero-meta, #courses .lab-section-number').count(), 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1440);
  await courses.locator('.course-gallery').scrollIntoViewIfNeeded();
  const positions = () => tracks.evaluateAll((elements) =>
    elements.map((element) => new DOMMatrix(getComputedStyle(element).transform).m41),
  );
  const initial = await positions();
  await page.waitForFunction((start) => {
    const positions = [...document.querySelectorAll('.course-track')].map(
      (element) => new DOMMatrix(getComputedStyle(element).transform).m41,
    );
    return positions[0] < start[0] - 2 && positions[1] > start[1] + 2 &&
      positions[2] < start[2] - 2;
  }, initial, { timeout: 3000 });

  await page.keyboard.press('Tab');
  await courses.getByRole('link', { name: 'Python', exact: true }).focus();
  const lastCard = courses.locator('.course-card-list:not([aria-hidden])').first().getByRole('link').last();
  await lastCard.focus();
  await page.waitForFunction(() => {
    const link = document.activeElement;
    const row = link?.closest('.course-row');
    return row && link.getBoundingClientRect().right <= row.getBoundingClientRect().right + 1;
  }, undefined, { timeout: 3000 });

  assert.deepEqual(await tracks.evaluateAll((elements) =>
    elements.map((element) => getComputedStyle(element).animationName),
  ), ['none', 'none', 'none']);
  const card = courses.getByRole('link', { name: /初识 while 循环/ });
  await card.focus();
  await card.press('Enter');
  await page.locator('iframe').waitFor();
  assert.equal(new URL(page.url()).pathname, '/portfolio/viewer');
  assert.equal(await page.locator('iframe').getAttribute('src'), '/portfolio/ppt/html/python-while/index.html');
});

test('server renders the category in the URL before hydration', async () => {
  const response = await page.request.get(`${base}/portfolio?category=Python`);
  const html = await response.text();
  const selected = [...html.matchAll(/<button[^>]*aria-selected="true"[^>]*>([\s\S]*?)<\/button>/g)]
    .map((match) => match[1].replace(/<[^>]+>/g, ''));
  assert.deepEqual(selected, ['Python22']);
});
async function portfolio(category='C++') {
  await page.goto(`${base}/portfolio?category=${encodeURIComponent(category)}#ppt`);
  await page.waitForFunction(category=>document.querySelector('[role=tab][aria-selected=true]')?.textContent.startsWith(category),category);
}
test('category survives refresh and browser back/forward',async()=>{
  await portfolio();
  await page.getByRole('tab',{name:/^Python/}).click();
  assert.equal(new URL(page.url()).searchParams.get('category'),'Python');
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('[role=tab][aria-selected=true]')?.textContent.startsWith('Python'));
  await page.getByRole('tab',{name:/^五年级奥数/}).click();
  await page.goBack();
  await page.waitForFunction(()=>document.querySelector('[role=tab][aria-selected=true]')?.textContent.startsWith('Python'));
  await page.goForward();
  await page.waitForFunction(()=>document.querySelector('[role=tab][aria-selected=true]')?.textContent.startsWith('五年级奥数'));
});
test('keyboard arrows, Home and End select and focus the category',async()=>{
  await portfolio('Python');
  await page.getByRole('tab',{name:/^Python/}).focus();
  await page.keyboard.press('ArrowLeft');
  assert.match(await page.locator('[role=tab][aria-selected=true]').innerText(),/^五年级奥数/);
  await page.keyboard.press('Home');
  assert.match(await page.locator('[role=tab][aria-selected=true]').innerText(),/^HTML PPT/);
  await page.keyboard.press('End');
  assert.match(await page.locator('[role=tab][aria-selected=true]').innerText(),/^Python/);
  assert.equal(await page.locator('[role=tab][aria-selected=true]').evaluate(el=>el===document.activeElement),true);
});
test('preview closes with back and reopens with forward',async()=>{
  await portfolio('Python');
  await page.locator('#ppt .work-actions button').first().click();
  await page.locator('dialog[open] iframe').waitFor();
  await page.goBack();
  await page.locator('dialog[open]').waitFor({state:'detached'});
  await page.goForward();
  await page.locator('dialog[open] iframe').waitFor({timeout:2500});
  await page.getByRole('button',{name:'关闭预览',exact:true}).click();
  await page.locator('dialog[open]').waitFor({state:'detached'});
  assert.match(await page.locator('[role=tab][aria-selected=true]').innerText(),/^Python/);
});
test('refreshing an open preview keeps its history state consistent',async()=>{
  await portfolio('C++');
  await page.locator('#ppt .work-actions button').first().click();
  await page.locator('dialog[open] iframe').waitFor();
  await page.reload();
  await page.locator('dialog[open] iframe').waitFor({timeout:2500});
  await page.getByRole('button',{name:'关闭预览',exact:true}).click();
  await page.locator('dialog[open]').waitFor({state:'detached'});
});
test('closing a preview also works after navigation inside the iframe',async()=>{
  await portfolio();
  const row=page.locator('.work-row').filter({has:page.getByRole('heading',{name:'霓虹俄罗斯方块 · 实验版',exact:true})});
  await row.locator('.work-actions button').click();
  const frame=page.frameLocator('dialog[open] iframe');
  await frame.locator('a[href="#"]').first().click();
  await page.getByRole('button',{name:'关闭预览',exact:true}).click();
  await page.locator('dialog[open]').waitFor({state:'detached',timeout:2500});
  await page.waitForFunction(()=>!window.history.state?.portfolioPreview,null,{timeout:2500});
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('[role=tab][aria-selected=true]'));
  assert.equal(await page.locator('dialog[open]').count(),0);
  await page.locator('#ppt .work-actions button').first().click();
  await page.locator('dialog[open] iframe').waitFor();
  await page.getByRole('button',{name:'关闭预览',exact:true}).click();
  await page.locator('dialog[open]').waitFor({state:'detached',timeout:2500});
});
test('unknown and traversal preview URLs show an error without a frame',async()=>{
  for(const source of ['/portfolio/missing.pdf','/portfolio/../resume','/portfolio/%2e%2e/resume','/portfolio/viewer','https://example.com']) {
    await page.goto(`${base}/portfolio/viewer?src=${encodeURIComponent(source)}`);
    await page.locator('.viewer-error').waitFor();
    assert.equal(await page.locator('iframe').count(),0);
  }
});
test('standalone previews return to their category or section',async()=>{
  const cases=[
    ['/portfolio/ppt/cpp/array-insert.pdf','/portfolio?category=C%2B%2B#ppt'],
    ['/portfolio/apps/random-roll-call.html','/portfolio#apps'],
    ['/portfolio/games/neon-snake.html','/portfolio#games'],
  ];
  for(const [source,back] of cases) {
    await page.goto(`${base}/portfolio/viewer?src=${encodeURIComponent(source)}`);
    await page.locator('iframe').waitFor();
    assert.equal(await page.locator('header a').getAttribute('href'),back);
  }
});
test('main pages and local links load without errors',async()=>{
  const links=new Set();
  for(const route of ['/','/research','/blog','/resume']) {
    const response=await page.goto(base+route);assert.equal(response.ok(),true,route);
    for(const href of await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.getAttribute('href')))) if(href.startsWith('/'))links.add(href);
  }
  for(const href of links) {
    const response=await page.request.get(base+href);
    assert.equal(response.ok(),true,`${href}: HTTP ${response.status()}`);
  }
});
test('catalogued files are served as resources rather than error pages',async()=>{
  const {pptGroups}=await import('../app/portfolio/teaching-works.ts');
  const {apps,agents,games}=await import('../app/portfolio/web-works.ts');
  const resources=new Set();
  for(const work of [...apps,...agents,...games,...Object.values(pptGroups).flat()]) {
    for(const resource of [work.href,work.download,work.thumbnail,...(work.attachments||[]).map(a=>a.href)]) if(resource)resources.add(resource);
  }
  for(const resource of resources) {
    const response=await page.request.head(base+resource);
    assert.equal(response.ok(),true,`${resource}: HTTP ${response.status()}`);
    if(!resource.endsWith('.html')) assert.ok(!response.headers()['content-type']?.includes('text/html'),resource);
  }
});
test('theme setting persists after navigating away',async()=>{
  await page.goto(base+'/');
  await page.getByRole('button',{name:'切换至夜间模式'}).click();
  await page.waitForFunction(()=>document.documentElement.classList.contains('dark'));
  await page.goto(base+'/blog');
  await page.waitForFunction(()=>document.documentElement.classList.contains('dark'));
  await page.getByRole('button',{name:'切换至日间模式'}).click();
  await page.waitForFunction(()=>document.documentElement.classList.contains('light'));
});
test('homework interface preview avoids unavailable service calls',async()=>{
  const previewPage=await browser.newPage();
  const calls=[];
  previewPage.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))calls.push(r.url());});
  try {
    await previewPage.goto(base+'/portfolio/agents/homework-agent/index.html',{waitUntil:'networkidle'});
    assert.equal(await previewPage.locator('#submit-button').isDisabled(),true);
    assert.equal(await previewPage.locator('#manage-videos').isDisabled(),true);
    await previewPage.locator('#question').fill('1 + 1 等于多少？');
    await previewPage.locator('#question').press('Control+Enter');
    assert.equal(await previewPage.locator('#question').inputValue(),'1 + 1 等于多少？');
    assert.deepEqual(calls,[]);
    assert.equal(await previewPage.locator('#preview-notice').isVisible(),true);
  } finally {await previewPage.close();}
});
test('main pages fit phone and tablet widths',async()=>{
  for(const width of [320,360,390,768]) {
    await page.setViewportSize({width,height:844});
    for(const route of ['/','/portfolio','/blog','/resume']) {
      await page.goto(base+route);
      const {scroll,client}=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
      assert.ok(scroll<=client+1,`${route} at ${width}px: ${scroll}>${client}`);
    }
  }
  assert.deepEqual(errors,[]);
});
