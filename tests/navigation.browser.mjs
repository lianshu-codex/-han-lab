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

test('the restored homepage keeps the profile avatar without loading the 3D companion', async () => {
  const home = await browser.newPage();
  const companionRequests = [];
  home.on('request', request => {
    if (/^\/profile\/(miso[-.]|satin\/)/i.test(new URL(request.url()).pathname)) {
      companionRequests.push(request.url());
    }
  });
  try {
    await home.goto(base);
    await home.locator('.theme-button:enabled').waitFor();
    const hero = home.locator('.lab-hero');
    const avatar = hero.getByRole('img', { name: '少卿的橘猫头像' });
    await avatar.waitFor();
    assert.match(await avatar.getAttribute('src'), /shaoqing-cat\.webp/);
    assert.equal(await hero.getByRole('heading', { name: 'Hand Lab' }).count(), 1);
    assert.equal(await hero.locator('button[aria-haspopup="dialog"], canvas, video').count(), 0);
    assert.equal(await home.locator('[aria-label*="Miso"]').count(), 0);
    assert.deepEqual(companionRequests, []);
  } finally {
    await home.close();
  }
});

test('the footer dock combines social links, site navigation, and return to top', async () => {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const dock = page.getByRole('navigation', { name: '页脚快捷栏' });
  await dock.waitFor({ timeout: 3500 });
  const links = dock.getByRole('link');
  assert.equal(await links.count(), 8);
  assert.deepEqual(await links.evaluateAll(items => items.map(item => item.getAttribute('aria-label'))), [
    'GitHub', 'Gmail', 'X', 'ChatGPT @hand20010611', '研究', '作品集', '简历', '返回顶部',
  ]);
  assert.equal(await dock.getByRole('link', { name: '研究' }).getAttribute('href'), '/research');
  assert.equal(await dock.getByRole('link', { name: '返回顶部' }).getAttribute('href'), '#');
  assert.equal(await links.locator(':is(img,svg):not(.contact-icon-dark)').count(), 8);
  assert.ok(await links.locator('img').evaluateAll(images => images.every(image => image.src.endsWith('.svg'))));
  await dock.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => Boolean(document.querySelector('.hl-footer-dock [data-dock-item]')?.style.transform));
  const box = await dock.locator('[data-dock-bar]').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForFunction(() => {
    const icons = Array.from(document.querySelectorAll('.hl-footer-dock [data-dock-item]'));
    return icons.filter(icon => new DOMMatrix(getComputedStyle(icon).transform).m11 > 1.06).length >= 2;
  });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    await page.waitForFunction(() => document.querySelector('.hl-footer-dock')?.dataset.motion === 'static');
    await links.last().hover();
    assert.ok(await links.evaluateAll(items => items.every(item => {
      const { transform, translate, scale } = getComputedStyle(item);
      return new DOMMatrix(transform === 'none' ? undefined : transform).isIdentity && translate === 'none' && scale === 'none';
    })));
  } finally {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  }
});

test('footer navigation icons retain distinct colors in light and dark themes', async () => {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const icons = page.getByRole('navigation', { name: '页脚快捷栏' }).locator('svg');
  await icons.first().waitFor();
  const colors = () => icons.evaluateAll(items => items.map(icon => getComputedStyle(icon).stroke));
  const light = await colors();
  assert.equal(new Set(light).size, 4);
  await page.getByRole('button', { name: '切换至夜间模式' }).click();
  try {
    await page.locator('html.dark').waitFor({ state: 'attached' });
    const dark = await colors();
    assert.equal(new Set(dark).size, 4);
    assert.ok(dark.every((color, index) => color !== light[index]));
  } finally {
    await page.getByRole('button', { name: '切换至日间模式' }).click();
    await page.locator('html.dark').waitFor({ state: 'detached' });
  }
});

test('the homepage projects use the same compact cards as the lessons', async () => {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  const slides = page.locator('#courses');
  await slides.locator('.course-row').first().waitFor();
  assert.equal(await slides.getByRole('heading', { name: '作品集', exact: true }).count(), 1);
  assert.equal(await slides.locator('.course-row').count(), 4);
  assert.equal(await slides.getByRole('link', { name: '全部课件', exact: true }).getAttribute('href'), '/portfolio#ppt');
  assert.equal(await slides.getByRole('link', { name: '全部作品', exact: true }).getAttribute('href'), '/portfolio');

  const projects = slides.locator('.course-row#portfolio');
  const projectCards = projects.locator('.course-card-list:not([aria-hidden]) .course-card');
  assert.deepEqual(await projectCards.allTextContents(), [
    'Ceiling', '教师备课工作流', '课序 · 课堂点名', 'AI 解题助手',
  ]);
  const lesson = await slides.locator('.course-row').first().locator('.course-card').first().boundingBox();
  for (const card of await projectCards.all()) {
    const size = await card.boundingBox();
    assert.ok(Math.abs(size.width - lesson.width) < 1);
    assert.ok(Math.abs(size.height - lesson.height) < 1);
  }
  assert.equal(await page.locator('main > section#portfolio').count(), 0);
  assert.equal(await projects.getByRole('link', { name: 'Ceiling', exact: true }).getAttribute('href'), '/portfolio#open-source');
  assert.equal(await projects.getByRole('link', { name: '教师备课工作流', exact: true }).getAttribute('href'), '/portfolio#workflow');
  assert.match(await projects.getByRole('link', { name: '课序 · 课堂点名', exact: true }).getAttribute('href'), /random-roll-call/);
  assert.equal(await projects.getByRole('link', { name: 'AI 解题助手', exact: true }).getAttribute('href'), '/portfolio#agents');

  await page.goto(base + '/#roll-call');
  assert.equal(await projects.locator('.course-track > :first-child').evaluate(copy => getComputedStyle(copy).transform), 'none');
  const point = projects.getByRole('link', { name: '课序 · 课堂点名', exact: true });
  assert.ok((await point.boundingBox()).x < 350);
});

test('the portfolio replaces apps and games with a complete GitHub workflow showcase', async () => {
  await page.goto(base + '/portfolio', { waitUntil: 'domcontentloaded' });
  const archive = page.locator('.photo-archive');
  const workflow = archive.locator('#workflow');
  await workflow.getByRole('heading', { name: '教师备课工作流' }).waitFor();
  assert.deepEqual(await archive.locator('section.archive-section').evaluateAll(sections => sections.map(section => section.id)),
    ['ppt', 'workflow', 'agents', 'open-source']);
  assert.equal(await page.locator('.archive-nav a[href="#workflow"]').count(), 1);
  assert.equal(await workflow.getByRole('link', { name: '查看 GitHub 仓库' }).getAttribute('href'),
    'https://github.com/lianshu-codex/teaching-courseware-workflow');

  const slider = workflow.getByRole('region', { name: '浏览工作流功能' });
  await slider.waitFor({ timeout: 3500 });
  await page.waitForFunction(() => document.querySelector('.podie-cards-track')?.style.touchAction === 'pan-y');
  const chapters = [
    ['三套版式预览', ['彩色积木', '蓝色讲义', '复古窗口']],
    ['交互式课件', ['打开完整课件']],
    ['Word 配套练习', ['下载 Word 练习与答案']],
  ];
  for (const [chapter, names] of chapters) {
    const button = slider.getByRole('button', { name: chapter, exact: true });
    await button.press('Enter');
    await workflow.locator('#workflow-feature-details').getByRole('heading', { name: chapter, exact: true }).waitFor();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    for (const name of names) {
      const href = await workflow.getByRole('link', { name, exact: true }).getAttribute('href');
      const asset = await page.request.get(base + href);
      assert.equal(asset.ok(), true, href);
      assert.ok(href.endsWith('.docx') || (await asset.text()).includes('<html'), href);
    }
  }
  assert.equal(await workflow.getByRole('img', { name: /Python 列表进阶配套练习/ }).count(), 2);
});

test('the assistant and Ceiling each have three function cards with full-HD screenshots', async () => {
  await page.goto(base + '/portfolio#agents', { waitUntil: 'domcontentloaded' });
  const assistant = page.locator('#agents');
  const assistantSlider = assistant.getByRole('region', { name: '浏览 AI 学习助手功能' });
  await assistantSlider.waitFor({ timeout: 3500 });
  await page.waitForFunction(() => document.querySelector('#agents .podie-cards-track')?.style.touchAction === 'pan-y');
  assert.equal(await assistantSlider.locator('.podie-cards-slide').count(), 3);
  await assistant.getByRole('button', { name: '打开助手界面' }).waitFor();
  await assistantSlider.getByRole('button', { name: '分步解题' }).press('Enter');
  await assistant.getByText('展开解题步骤', { exact: true }).click();
  await assistant.getByText('鸡有 5 只，兔有 3 只。', { exact: true }).waitFor();
  await assistantSlider.getByRole('button', { name: 'B 站教学视频' }).press('Enter');
  assert.match(await assistant.getByRole('link', { name: '观看 B 站教学视频' }).getAttribute('href'), /^https:\/\/www\.bilibili\.com\/video\//);
  assert.match(await assistant.getByRole('link', { name: '在 B 站搜索同一知识点' }).getAttribute('href'), /^https:\/\/search\.bilibili\.com\//);

  const ceiling = page.locator('#open-source');
  const ceilingSlider = ceiling.getByRole('region', { name: '浏览 Ceiling 功能' });
  assert.equal(await ceilingSlider.locator('.podie-cards-slide').count(), 3);
  assert.equal(await ceiling.getByRole('link', { name: '查看操作演示' }).getAttribute('href'), '/lab/ceiling/demo.mp4');
  await ceilingSlider.getByRole('button', { name: 'DeepSeek Harness 明细' }).press('Enter');
  assert.match(await ceiling.getByRole('link', { name: '查看已合并的贡献' }).getAttribute('href'), /\/pull\/535$/);

  const screenshots = await page.locator('#agents .podie-slider-cover img, #open-source .podie-slider-cover img').evaluateAll(
    images => Promise.all(images.map(async image => {
      image.loading = 'eager';
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }))
  );
  assert.equal(screenshots.length, 6);
  assert.ok(screenshots.every(([width, height]) => width >= 1920 && height >= 1080));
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

test('the home portfolio starts sliding automatically and lessons are keyboard accessible', async () => {
  const response = await page.goto(base);
  assert.equal(response.ok(), true);
  const courses = page.locator('#courses');
  const tracks = courses.locator('.course-track > :first-child');
  assert.equal(await tracks.count(), 4);
  assert.equal(await courses.getByRole('heading', { name: '作品集', exact: true }).count(), 1);
  assert.equal(await courses.getByRole('checkbox', { name: '自动滑动' }).count(), 0);
  assert.equal(await page.locator('.lab-hero-meta, #courses .lab-section-number').count(), 0);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 1440);
  await courses.locator('.course-gallery').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => [...document.querySelectorAll('.course-track > :first-child')]
    .every(copy => copy.style.transform.startsWith('translateX(')));
  const positions = () => tracks.evaluateAll((elements) =>
    elements.map((element) => new DOMMatrix(getComputedStyle(element).transform).m41),
  );
  const initial = await positions();
  await page.waitForFunction((start) => {
    const positions = [...document.querySelectorAll('.course-track > :first-child')].map(
      (element) => new DOMMatrix(getComputedStyle(element).transform).m41,
    );
    return positions[0] < start[0] - 2 && positions[1] > start[1] + 2 &&
      positions[2] < start[2] - 2 && positions[3] > start[3] + 2;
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
    elements.map((element) => getComputedStyle(element).transform),
  ), ['none', 'none', 'none', 'none']);
  const card = courses.getByRole('link', { name: /初识 while 循环/ });
  await card.focus();
  await card.press('Enter');
  await page.locator('iframe').waitFor();
  assert.equal(new URL(page.url()).pathname, '/portfolio/viewer');
  assert.equal(await page.locator('iframe').getAttribute('src'), '/portfolio/ppt/html/python-while/index.html');
});

test('the home marquee respects reduced motion on mobile', async () => {
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await mobile.goto(base, { waitUntil: 'domcontentloaded' });
    const gallery = mobile.locator('.course-gallery');
    const firstCopy = gallery.locator('.course-track > :first-child').first();
    await firstCopy.waitFor();
    await mobile.waitForFunction(() => document.querySelector('.course-track > :first-child')?.style.transform.startsWith('translateX('), undefined, { timeout: 3500 });
    assert.equal(await mobile.getByRole('button', { name: /暂停滚动|继续滚动/ }).count(), 0);
    assert.equal(await gallery.locator('.course-card-list[aria-hidden] .course-card:not([tabindex="-1"])').count(), 0);

    await mobile.emulateMedia({ reducedMotion: 'reduce' });
    await mobile.waitForFunction(() => document.querySelector('.course-gallery')?.dataset.motion === 'manual');
    assert.equal(await firstCopy.evaluate(copy => getComputedStyle(copy).transform), 'none');
    const viewport = gallery.locator('.course-row-window').first();
    await viewport.evaluate(row => { row.scrollLeft = 220; });
    assert.equal(await viewport.evaluate(row => row.scrollLeft), 220);
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth), 390);
  } finally {
    await mobile.close();
  }
});

test('portfolio shows every course category with its gallery closed until opened', async () => {
  await page.goto(base + '/portfolio', { waitUntil: 'domcontentloaded' });
  await page.locator('.archive-course-group > h3').first().waitFor();
  const { pptGroups } = await import('../app/portfolio/teaching-works.ts');
  assert.equal(await page.locator('#ppt [role="tab"]').count(), 0);
  assert.deepEqual(await page.locator('.archive-course-group > h3').allTextContents(), Object.keys(pptGroups));
  const galleries = page.locator('#ppt .course-gravity-all');
  assert.equal(await galleries.count(), Object.keys(pptGroups).length);
  assert.equal(await page.locator('#ppt .course-gravity-all[open]').count(), 0);
  const firstGallery = galleries.first();
  const firstPhoto = firstGallery.locator('.work-row').first();
  assert.equal(await firstPhoto.isVisible(), false);
  await firstGallery.locator('summary').click();
  await firstPhoto.waitFor();
  assert.equal(await firstGallery.getAttribute('open'), '');
  await firstGallery.locator('summary').click();
  await firstPhoto.waitFor({ state: 'hidden' });
  assert.equal(await firstGallery.getAttribute('open'), null);
});

async function portfolio(category='C++') {
  await page.goto(`${base}/portfolio?category=${encodeURIComponent(category)}#ppt`);
  await waitForCourseGallery(category);
}

test('portfolio gravity walls retire distant picture tiles and restore them on return', async () => {
  await page.goto(base + '/portfolio?category=HTML+PPT#ppt', { waitUntil: 'domcontentloaded' });
  const walls = page.locator('#ppt .course-gravity-stage');
  const first = walls.first();
  const last = walls.last();
  const tiles = wall => wall.locator('section > div:first-child img');

  await first.scrollIntoViewIfNeeded();
  await tiles(first).first().waitFor({ state: 'attached', timeout: 5000 });
  await last.evaluate(wall => wall.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await tiles(last).first().waitFor({ state: 'attached', timeout: 5000 });
  await tiles(first).first().waitFor({ state: 'detached', timeout: 5000 });
  assert.equal(await first.getByRole('region', { name: 'HTML PPT照片墙' }).count(), 1);

  await first.evaluate(wall => wall.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await tiles(first).first().waitFor({ state: 'attached', timeout: 5000 });
});

async function waitForCourseGallery(category) {
  await courseGroup(category).locator('.course-gravity-stage').scrollIntoViewIfNeeded();
  await page.getByRole('region', { name: category + '照片墙', exact: true }).waitFor();
}

function courseGroup(category) {
  return page.locator('.archive-course-group').filter({
    has: page.getByRole('heading', { name: category, exact: true, level: 3 }),
  });
}

async function openFirstCoursePreview(category = 'C++') {
  const gallery = courseGroup(category).locator('.course-gravity-all');
  if ((await gallery.getAttribute('open')) === null) await gallery.locator('summary').click();
  await gallery.locator('.work-actions button').first().click();
}
test('a category link scrolls to its course group while leaving the other groups visible', async () => {
  await page.goto(`${base}/portfolio?category=Python#ppt`);
  await page.waitForFunction(() => {
    const group = document.getElementById('ppt-Python');
    const top = group?.getBoundingClientRect().top;
    return top >= 0 && top < 160;
  });
  assert.ok(await courseGroup('C++').count());
  assert.equal(await page.locator('#ppt details[open]').count(), 0);
});
test('preview closes with back and reopens with forward',async()=>{
  await portfolio('Python');
  await openFirstCoursePreview('Python');
  await page.locator('dialog[open] iframe').waitFor();
  await page.goBack();
  await page.locator('dialog[open]').waitFor({state:'detached'});
  await page.goForward();
  await page.locator('dialog[open] iframe').waitFor({timeout:2500});
  await page.getByRole('button',{name:'关闭预览',exact:true}).click();
  await page.locator('dialog[open]').waitFor({state:'detached'});
  assert.equal(await courseGroup('Python').locator('details').getAttribute('open'), '');
});
test('refreshing an open preview keeps its history state consistent',async()=>{
  await portfolio('C++');
  await openFirstCoursePreview();
  await page.locator('dialog[open] iframe').waitFor();
  await page.reload();
  await page.locator('dialog[open] iframe').waitFor({timeout:2500});
  await page.getByRole('button',{name:'关闭预览',exact:true}).click();
  await page.locator('dialog[open]').waitFor({state:'detached'});
});
test('closing a preview also works after navigation inside the iframe',async()=>{
  await portfolio();
  await page.getByRole('button', { name: '打开助手界面' }).click();
  const frame=page.frameLocator('dialog[open] iframe');
  const skipLink=frame.locator('a[href="#question"]');
  await skipLink.focus();
  await skipLink.click();
  await page.getByRole('button',{name:'关闭预览',exact:true}).click();
  await page.locator('dialog[open]').waitFor({state:'detached',timeout:2500});
  await page.waitForFunction(()=>!window.history.state?.portfolioPreview,null,{timeout:2500});
  await page.reload();
  await waitForCourseGallery('C++');
  assert.equal(await page.locator('dialog[open]').count(),0);
  await openFirstCoursePreview();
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
    ['/portfolio/apps/random-roll-call.html','/#roll-call'],
    ['/portfolio/games/neon-snake.html','/portfolio'],
  ];
  for(const [source,back] of cases) {
    await page.goto(`${base}/portfolio/viewer?src=${encodeURIComponent(source)}`);
    await page.locator('iframe').waitFor();
    assert.equal(await page.locator('header a').getAttribute('href'),back);
  }
});
test('main pages and local links load without errors',async()=>{
  const links=new Set();
  for(const route of ['/','/research','/resume']) {
    const response=await page.goto(base+route);assert.equal(response.ok(),true,route);
    for(const href of await page.locator('a[href]').evaluateAll(as=>as.map(a=>a.getAttribute('href')))) if(href.startsWith('/'))links.add(href);
  }
  assert.equal((await page.request.get(base+'/blog')).status(), 404);
  for(const href of links) {
    const response=await (/\.pdf$/i.test(href) ? page.request.head(base+href) : page.request.get(base+href));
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
  await page.goto(base+'/research');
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
    for(const route of ['/','/portfolio','/research','/resume']) {
      await page.goto(base+route);
      const {scroll,client}=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
      assert.ok(scroll<=client+1,`${route} at ${width}px: ${scroll}>${client}`);
    }
  }
  assert.deepEqual(errors,[]);
});

test('the orange profile avatar still sends stars on click', async () => {
  const home = await browser.newPage({ reducedMotion: 'no-preference' });
  try {
    await home.goto(base);
    const avatar = home.getByRole('button', { name: /少卿的橘猫头像/ });
    await avatar.click();
    const particles = home.locator('.avatar-spark');
    await particles.first().waitFor({ state: 'attached', timeout: 1500 });
    // Another burst must never evict earlier stars, even above the old 96 limit.
    for (let i = 0; i < 4; i++) await avatar.click();
    const count = await particles.count();
    assert.ok(count > 96);
    await home.waitForFunction(() => [...document.querySelectorAll('.avatar-spark')].every(star =>
      star.getAnimations().length === 1 && getComputedStyle(star).opacity === '1'));
    assert.equal(await particles.count(), count);
    assert.equal(await home.getByRole('dialog').count(), 0);
    await particles.first().waitFor({ state: 'detached', timeout: 16000 });
    assert.equal(await particles.count(), 0);
  } finally {
    await home.close();
  }
});
