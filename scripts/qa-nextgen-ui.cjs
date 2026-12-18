/* Reproducible UI checks. Uses local pages and browser-only demo data; all API
 * traffic is intercepted, so this script cannot write to the production DB. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const base = process.env.NEXTGEN_QA_BASE || 'http://127.0.0.1:4173';
const origin = new URL(base).origin;
const output = process.env.NEXTGEN_QA_DIR || path.resolve('artifacts/nextgen-ui');
const widths = [[320, 900], [390, 900], [768, 900], [1440, 900], [390, 500]];
const results = [];
const exceptions = [];
const layoutIssues = [];
const intercepted = [];
let mockUser = null;
const emptyHome = { mine: [], mentoring: [], queue: [], mentors: [], metrics: null, is_operator: false };
let mockHome = emptyHome;

async function checkLayout(page, label) {
  const metrics = await page.evaluate(() => {
    const root = document.documentElement;
    return {
      width: root.clientWidth, scroll: root.scrollWidth,
      font: getComputedStyle(document.body).fontFamily,
      header: document.querySelector('.pub-nav, .topbar')?.getBoundingClientRect().height,
      offenders: [...document.querySelectorAll('main *')].filter(el => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > root.clientWidth + 2 || r.left < -2) && getComputedStyle(el).position !== 'absolute';
      }).slice(0, 5).map(el => ({tag: el.tagName, cls: el.className, text: el.textContent.slice(0, 60)})),
    };
  });
  assert(metrics.scroll <= metrics.width + 2, `${label}: overflow ${JSON.stringify(metrics)}`);
  assert(metrics.font.includes('Malgun Gothic'), `${label}: Keep family system font missing`);
  if (metrics.header >= 100) layoutIssues.push(`${label}: header exceeds compact one-line target (${metrics.header}px)`);
  results.push({label, ...metrics});
}

async function checkMenu(page, label) {
  const toggles = page.locator('.mobile-menu > summary:visible');
  const mobile = page.viewportSize().width <= 1100;
  assert.equal(await toggles.count(), mobile ? 1 : 0, `${label}: expected one mobile menu toggle or none on desktop`);
  if (!mobile) return;
  const summary = toggles.first();
  const details = summary.locator('..');
  assert.equal(await details.getAttribute('open'), null, `${label}: menu must start closed`);
  await summary.click();
  assert.equal(await details.getAttribute('open'), '', `${label}: menu did not open`);
  const nav = details.locator(':scope > nav');
  const metrics = await nav.evaluate(el => {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    const links = [...el.querySelectorAll('a')];
    const special = el.querySelector('.mobile-special-group[aria-label="특별 멘토링"]');
    return { height: r.height, left: r.left, right: r.right, viewport: innerWidth, viewportHeight: innerHeight,
      cols: s.gridTemplateColumns.split(' ').length,
      specialCols: special ? getComputedStyle(special).gridTemplateColumns.split(' ').length : 0,
      links: links.map(a => ({height: a.getBoundingClientRect().height, font: parseFloat(getComputedStyle(a).fontSize)})) };
  });
  assert(metrics.cols === 2, `${label}: mobile menu must have two columns`);
  assert(metrics.specialCols === 2, `${label}: special mentoring group must retain two columns`);
  assert(metrics.height <= Math.min(300, metrics.viewportHeight * .45) + 2, `${label}: menu too tall ${metrics.height}`);
  if (metrics.left < -1 || metrics.right > metrics.viewport + 1) {
    layoutIssues.push(`${label}: menu extends beyond viewport ${JSON.stringify({left:metrics.left,right:metrics.right,width:metrics.viewport})}`);
    await page.screenshot({path: path.join(output, `menu-issue-${label.replace(/[^a-zA-Z0-9]+/g, '-')}.png`)});
  }
  assert(metrics.links.every(l => l.height >= 44 && l.font >= 14), `${label}: menu targets or font too small`);
  await page.keyboard.press('Escape');
  assert.equal(await details.getAttribute('open'), null, `${label}: Escape did not close menu`);
  assert(await summary.evaluate(el => document.activeElement === el), `${label}: Escape did not restore focus`);
  // Exercise the real shared link handler, including links inside the special
  // group. Use the current destination when present to avoid unrelated state.
  const before = page.url();
  const pathname = new URL(before).pathname;
  await summary.click();
  const samePage = nav.locator(`a[href="${pathname}"]`).first();
  const destination = (await samePage.count()) ? samePage : nav.locator('.mobile-special-group a[href="/special"]');
  const href = new URL(await destination.getAttribute('href'), before);
  await destination.click();
  await page.waitForURL(url => url.pathname === href.pathname);
  assert.equal(await page.locator('.mobile-menu[open]').count(), 0, `${label}: link click did not close menu`);
  if (page.url() !== before) await page.goto(before, {waitUntil:'networkidle'});
  assert.equal(await page.locator('.mobile-menu[open]').count(), 0, `${label}: menu reopened after navigation`);
  results.push({label: `${label} menu`, ...metrics, defaultClosed:true, singleToggle:true, escapeFocus:true, linkCloses:true});
}

async function checkSpecialNavigation(page, label, loggedIn) {
  const pathname = new URL(page.url()).pathname;
  const specialRoute = pathname === '/special' || pathname === '/nextgen' || pathname.startsWith('/nextgen/');
  const general = page.locator('nav[aria-label="주 메뉴"], nav[aria-label="앱 메뉴"]');
  assert.equal(await general.count(), 1, `${label}: main navigation missing`);
  assert.equal(await general.locator('a[href="/special"], a[href="/nextgen"], a[href^="/nextgen/"]').count(), 0, `${label}: special programmes must not appear in general navigation`);

  const desktop = page.locator('nav[aria-label="특별 멘토링 메뉴"]');
  assert.equal(await desktop.count(), 1, `${label}: independent special mentoring navigation missing`);
  assert.equal(await desktop.locator('a').count(), 1, `${label}: desktop special navigation should have one hub entry`);
  const group = page.locator('.mobile-special-group[aria-label="특별 멘토링"]');
  assert.equal(await group.count(), 1, `${label}: special mobile group missing`);
  assert.equal(await group.locator('a[href="/nextgen"]').count(), 1, `${label}: programme introduction missing`);
  if (loggedIn) await group.locator('a[href="/nextgen/workspace"]').waitFor({state:'attached'});
  assert.equal(await group.locator('a[href="/nextgen/workspace"]').count(), loggedIn ? 1 : 0, `${label}: signed-in journey link visibility is incorrect`);
  const misplaced = await page.locator('.mobile-menu > nav a').evaluateAll(links => links.filter(a => {
    const pathname = new URL(a.href).pathname;
    return (pathname === '/special' || pathname === '/nextgen' || pathname.startsWith('/nextgen/')) && !a.closest('.mobile-special-group');
  }).map(a => a.getAttribute('href')));
  assert.deepEqual(misplaced, [], `${label}: special links escaped their mobile group`);
  for (const scope of [desktop, group]) {
    const hub = scope.locator('a[href="/special"]');
    assert.equal(await hub.count(), 1, `${label}: hub link missing`);
    assert.equal(await hub.getAttribute('aria-current'), specialRoute ? (pathname === '/special' ? 'page' : 'location') : null, `${label}: special area active state is incorrect`);
    assert.equal(await hub.evaluate(a => a.classList.contains('on')), specialRoute, `${label}: special area highlight is incorrect`);
  }
  const bar = page.locator('.special-section-bar');
  assert.equal(await bar.count(), specialRoute ? 1 : 0, `${label}: special context bar scope is incorrect`);
  if (specialRoute) {
    assert(await bar.isVisible(), `${label}: special context bar is hidden`);
    assert.equal(await bar.locator('a[href="/special"]').count(), 1, `${label}: hub return link missing`);
    if (pathname !== '/special') {
      for (const href of ['/nextgen', '/nextgen/workspace']) {
        const link = bar.locator(`a[href="${href}"]`);
        assert.equal(await link.count(), 1, `${label}: context destination missing ${href}`);
        assert.equal(await link.getAttribute('aria-current'), pathname === href ? 'page' : null, `${label}: context highlight must match the exact destination ${href}`);
      }
    }
  }
  results.push({label:`${label} special navigation`, loggedIn, separateGeneralMenu:true, hubCurrent:specialRoute, contextBar:specialRoute});
}

async function checkSpecialRoundTrip(page, label, loggedIn) {
  await page.locator('.special-section-bar a[href="/special"]').click();
  await page.waitForURL(url => url.pathname === '/special');
  await page.getByRole('heading', {level:1, name:'특별 멘토링', exact:true}).waitFor();
  await checkLayout(page, `${label} hub return`);
  await checkSpecialNavigation(page, `${label} hub return`, loggedIn);
  assert(await page.locator('main a[href="/nextgen/workspace"]').count(), `${label}: hub journey destination missing`);
  await page.locator('main a[href="/nextgen"]').first().click();
  await page.waitForURL(url => url.pathname === '/nextgen');
  await page.locator('.ng-topic-button').first().waitFor();
  await checkSpecialNavigation(page, `${label} programme return`, loggedIn);
  results.push({label:`${label} special round trip`, routes:['/nextgen/workspace','/special','/nextgen']});
}

async function checkStories(page) {
  const section = page.locator('#ng-stories');
  assert.match(await section.locator('.ng-fiction-note').innerText(), /가상 사례/);
  const stories = section.locator('details');
  assert.equal(await stories.count(), 10);
  assert.equal(await section.locator('details[open]').count(), 1);
  assert.equal(await stories.first().getAttribute('open'), '');
  assert.equal(new Set(await section.locator('summary strong').allTextContents()).size, 10);
  assert.equal(new Set(await section.locator('.ng-story-topic').allTextContents()).size, 6);
  const sources = await section.locator('.ng-story-photo').evaluateAll(links => links.map(link => link.href));
  assert.equal(new Set(sources).size, 10);
  assert(sources.every(url => url.startsWith('https://unsplash.com/photos/')));
  assert.equal(new Set(await section.locator('.ng-story-photo img').evaluateAll(images => images.map(img => img.src))).size, 10);
  for (const story of await stories.all()) {
    const summary = story.locator('summary');
    if (!(await story.evaluate(el => el.open))) await summary.click();
    const body = story.locator('.ng-story-body');
    assert(await body.isVisible());
    const photo = body.locator('.ng-story-photo img');
    await photo.scrollIntoViewIfNeeded();
    assert(await photo.evaluate(async img => {
      await img.decode();
      return img.naturalWidth > 0 && img.alt && getComputedStyle(img).objectFit === 'cover';
    }));
    const parts = await body.locator('p').allTextContents();
    assert.equal(parts.length, 3);
    assert(parts.every(part => part.trim().length > 20));
    assert(await body.evaluate(el => el.scrollWidth <= el.clientWidth + 2 && document.documentElement.scrollWidth <= innerWidth + 2));
    await summary.press('Enter');
    assert(await body.isHidden());
  }
  await stories.first().locator('summary').press('Space');
  assert(await stories.first().locator('.ng-story-body').isVisible());
  results.push({label: 'fictional stories', ...page.viewportSize(), stories: 10, topics: 6});
}

async function checkPublicInteractions(page) {
  const topics = page.locator('.ng-topic-button');
  assert.equal(await topics.count(), 6);
  for (let i = 0; i < 6; i++) {
    const before = await page.locator('#ng-topic-detail h3').innerText();
    await topics.nth(i).click();
    assert.equal(await topics.nth(i).getAttribute('aria-pressed'), 'true');
    assert((await page.locator('#ng-topic-detail h3').innerText()).length > 5);
    if (i) assert.notEqual(await page.locator('#ng-topic-detail h3').innerText(), before);
  }
  const steps = page.locator('.ng-journey-button');
  assert.equal(await steps.count(), 6);
  for (let i = 0; i < 6; i++) {
    await steps.nth(i).click();
    assert.equal(await steps.nth(i).getAttribute('aria-pressed'), 'true');
    assert((await page.locator('#ng-journey-detail h3').innerText()).length > 2);
  }
  const tabs = page.getByRole('tab');
  await tabs.nth(0).click();
  await page.keyboard.press('ArrowRight');
  assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true');
  assert(await tabs.nth(1).evaluate(el => el === document.activeElement));
  await page.keyboard.press('End');
  assert.equal(await tabs.nth(2).getAttribute('aria-selected'), 'true');
  await page.keyboard.press('Home');
  assert.equal(await tabs.nth(0).getAttribute('aria-selected'), 'true');
  await page.locator('.ng-faq summary').first().click();
  assert.equal(await page.locator('.ng-faq details').first().getAttribute('open'), '');
  const anchors = await page.locator('main a[href^="#"]').evaluateAll(elements => elements.map(a => a.hash));
  for (const anchor of anchors) assert(await page.locator(anchor).count(), `Missing anchor ${anchor}`);
  if (process.env.NEXTGEN_QA_SKIP_NEW_ANCHORS !== '1') {
    assert.equal(await page.locator('#training').count(), 1, 'Workspace training anchor missing');
    assert.equal(await page.locator('#care').count(), 1, 'Workspace care anchor missing');
  }
  assert.equal(await page.locator('.ng-session-flow li').count(), 6);
  const duration = (await page.locator('.ng-flow-top strong').allTextContents()).reduce((sum, str) => sum + parseInt(str, 10), 0);
  assert.equal(duration, 60);
  assert((await page.locator('.ng-benchmark-card a').count()) >= 6);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://keepmentor.vercel.app/nextgen');
  assert((await page.locator('meta[property="og:image"]').getAttribute('content')).endsWith('/images/nextgen-share.png'));
  const images = await page.locator('main img').evaluateAll(elements => elements.map(img => ({loaded: img.complete && img.naturalWidth > 0, alt: img.alt})));
  assert(images.every(img => img.loaded && img.alt), 'Public image missing or no alternative text');
  const image = await page.request.get(`${base}/images/nextgen-share.png`);
  assert(image.ok(), 'Share image missing');
  results.push({label: 'public interactions', topics: 6, journeySteps: 6, duration, roleKeyboard: true, anchors: ['training','care', ...anchors], sourceLinks: await page.locator('.ng-benchmark-card a').count()});
  await topics.nth(0).click();
  await steps.nth(0).click();
}

async function run() {
  assert(['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname), 'Only a local server may be tested');
  fs.mkdirSync(output, {recursive: true});
  const options = process.env.NEXTGEN_QA_CHROME ? {executablePath: process.env.NEXTGEN_QA_CHROME} : {channel: 'chrome'};
  const browser = await chromium.launch(options);
  try {
    const context = await browser.newContext({serviceWorkers: 'block', colorScheme: 'light'});
    await context.route('**/*', async route => {
      const req = route.request(), url = new URL(req.url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname.startsWith('/api/')) {
        let payload;
        try { payload = req.postDataJSON(); } catch { payload = null; }
        intercepted.push({path: url.pathname, action: payload?.action || null});
        if (url.pathname === '/api/rpc' && payload?.action === 'me') return route.fulfill({json: {ok: !!mockUser, result: mockUser}});
        if (url.pathname === '/api/rpc' && payload?.action === 'nextgenHome') return route.fulfill({json: {ok: true, result: mockHome}});
        if (url.pathname === '/api/rpc' && payload?.action === 'home') return route.fulfill({json: {ok:true, result:{asMentor:[],asMentee:[],asAdmin:[]}}});
        return route.fulfill({json: {ok: true, result: null}});
      }
      return route.continue();
    });
    const page = await context.newPage();
    page.on('pageerror', error => exceptions.push(error.message));
    for (const [width,height] of widths) {
      await page.setViewportSize({width,height});
      const response = await page.goto(`${base}/special`, {waitUntil: 'networkidle'});
      assert(response?.ok());
      await page.getByRole('heading', {level:1,name:'특별 멘토링',exact:true}).waitFor();
      await checkLayout(page, `special hub ${width}x${height}`);
      await checkSpecialNavigation(page, `special hub ${width}x${height}`, false);
      await checkMenu(page, `special hub ${width}x${height}`);
      await page.screenshot({path:path.join(output, `special-hub-${width}x${height}.png`), fullPage:true});
      await page.locator('main a[href="/nextgen#ng-stories"]').click();
      await page.waitForURL(url => url.pathname === '/nextgen' && url.hash === '#ng-stories');
      await page.locator('#ng-stories-title').waitFor();
      await page.waitForFunction(() => {
        const title = document.querySelector('#ng-stories-title').getBoundingClientRect();
        return title.top >= 0 && title.bottom <= innerHeight;
      });
      await page.screenshot({path:path.join(output, `stories-${width}x${height}.png`)});
      await checkStories(page);
      await page.locator('.ng-topic-button').first().waitFor();
      await checkLayout(page, `public ${width}x${height}`);
      await checkSpecialNavigation(page, `public ${width}x${height}`, false);
      await checkMenu(page, `public ${width}x${height}`);
      if (width === 390 && height === 900) await checkPublicInteractions(page);
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({path: path.join(output, `public-hero-${width}x${height}.png`)});
      await page.screenshot({path: path.join(output, `public-${width}x${height}.png`), fullPage: true});
      const workspace = page.getByRole('link', {name: '내 멘토링 준비하기', exact: false});
      await workspace.click();
      await page.getByRole('heading', {name: '내 계정에서 동행을 시작하세요'}).waitFor();
      assert(new URL(page.url()).pathname === '/nextgen/workspace');
      await checkLayout(page, `guest workspace ${width}x${height}`);
      await checkSpecialNavigation(page, `guest workspace ${width}x${height}`, false);
      await checkMenu(page, `guest workspace ${width}x${height}`);
      await page.screenshot({path: path.join(output, `workspace-guest-${width}x${height}.png`), fullPage: true});
      await checkSpecialRoundTrip(page, `guest ${width}x${height}`, false);
      await page.getByRole('link', {name:'내 멘토링 준비하기',exact:false}).click();
      await page.getByRole('heading', {name:'내 계정에서 동행을 시작하세요'}).waitFor();
      await page.getByRole('link', {name: '로그인하고 계속하기'}).click();
      await page.waitForURL(url => url.pathname === '/login');
      assert.equal(new URL(page.url()).searchParams.get('next'), '/nextgen/workspace');
      await checkLayout(page, `login ${width}x${height}`);
      await checkSpecialNavigation(page, `ordinary public navigation ${width}x${height}`, false);
      await checkMenu(page, `login ${width}x${height}`);
    }
    // Existing demo accounts live only in this fresh browser context. In live
    // builds the same state is supplied through the mocked read-only responses.
    for (const [email,name,admin] of [['ceo@demo.keepmentor','이대표',false],['admin@demo.keepmentor','박매니저',true]]) {
      mockUser = {email,name,is_admin:admin};
      mockHome = {...emptyHome, is_operator: admin};
      await page.evaluate(email => localStorage.setItem('keepmentor-demo-user', email), email);
      for (const [width,height] of widths) {
        await page.setViewportSize({width,height});
        await page.goto(`${base}/home`, {waitUntil:'networkidle'});
        await page.getByRole('heading', {name:`${name}님의 멘토링`,exact:true}).waitFor();
        await checkSpecialNavigation(page, `${admin ? 'operator' : 'signed-in'} ordinary app navigation ${width}x${height}`, true);
        await checkMenu(page, `${admin ? 'operator' : 'signed-in'} ordinary app navigation ${width}x${height}`);
        await page.goto(`${base}/nextgen/workspace`, {waitUntil:'networkidle'});
        await page.locator('.ngw-tabs').first().waitFor();
        await checkLayout(page, `${admin ? 'operator' : 'signed-in'} workspace ${width}x${height}`);
        await checkSpecialNavigation(page, `${admin ? 'operator' : 'signed-in'} workspace ${width}x${height}`, true);
        await checkMenu(page, `${admin ? 'operator' : 'signed-in'} workspace ${width}x${height}`);
        if (admin) {
          await page.getByRole('button', {name: '운영 현황', exact:true}).click();
          await page.getByRole('heading', {name:'배정과 후속 지원'}).waitFor();
        } else {
          await page.getByRole('button', {name: '다음세대 멘토링 신청', exact:true}).click();
          await page.locator('#ng-goal').fill('가상 UI 검사: 관심 직무 두 가지를 비교하고 싶습니다.');
          await page.locator('#ng-availability').fill('가상 UI 검사: 토요일 오전');
          await page.locator('.ngw-disclosure summary').click();
          assert.equal(await page.locator('.ngw-topic-choices input[type="radio"]').count(), 6);
          // Do not submit: layout checks need no application write.
        }
        await checkLayout(page, `${admin ? 'operator dashboard' : 'application form'} ${width}x${height}`);
        await page.screenshot({path: path.join(output, `workspace-${admin ? 'operator' : 'form'}-${width}x${height}.png`), fullPage:true});
        await checkSpecialRoundTrip(page, `${admin ? 'operator' : 'signed-in'} ${width}x${height}`, true);
      }
    }
    assert.equal(exceptions.length, 0, `Browser errors: ${exceptions.join('; ')}`);
    assert.equal(layoutIssues.length, 0, `Layout issues: ${layoutIssues.join('; ')}`);
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({base, passed:true, results, exceptions, layoutIssues, intercepted}, null, 2));
    console.log(`Next-generation UI QA passed: ${results.length} checks, ${widths.length} viewports, special hub + separate menus + public + guest + signed-in + operator. Screenshots: ${output}`);
  } finally { await browser.close(); }
}
run().catch(error => {
  fs.mkdirSync(output, {recursive:true});
  fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({base,passed:false,error:error.message,results,exceptions,layoutIssues,intercepted},null,2));
  console.error(error);
  process.exitCode = 1;
});
