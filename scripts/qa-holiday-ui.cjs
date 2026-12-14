const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const service = 'mentor';
const base = process.env.HOLIDAY_QA_BASE || 'http://127.0.0.1:4173';
const output = process.env.HOLIDAY_QA_DIR || path.resolve('artifacts/holiday-ui');
const heroSelector = service === 'mentor' ? '.mentor-holiday' : '.trip-holiday';
const failures = [];
const reports = [];

async function context(browser, options = {}) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', ...options });
  await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
  return ctx;
}
async function landing(page, state = 'true') {
  const response = await page.goto(base, { waitUntil: 'domcontentloaded' });
  assert(response?.ok(), 'Landing page did not return HTTP 200');
  const scene = page.locator(`[data-holiday-scene="${service}"][data-holiday-ready]`);
  await scene.waitFor({ timeout: 30000 });
  const diagnostics = await scene.evaluate(element => ({ ...element.dataset }));
  assert.equal(diagnostics.holidayReady, state, "Scene initialization failed: " + JSON.stringify(diagnostics));
  assert.equal(await page.locator('h1').count(), 1, 'The service title must remain unique');
}
async function layout(page) {
  const result = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    contentWidth: document.documentElement.scrollWidth,
    font: getComputedStyle(document.body).fontFamily,
    title: document.querySelector('h1')?.textContent,
    scene: document.querySelector('.kh-scene')?.getBoundingClientRect().toJSON()
  }));
  assert(result.contentWidth <= result.width + 2, 'Horizontal overflow: ' + JSON.stringify(result));
  assert(result.font.includes('Malgun Gothic'), 'Keep Family system font is missing');
  assert(result.scene && result.scene.width > 180 && result.scene.height > 180, 'Scene must be visible without an empty column');
  return result;
}
async function motion(page, state) {
  await page.waitForFunction(state => document.querySelector('.kh-scene')?.dataset.holidayMotion === state, state);
}
async function navigation(page) {
  if (service === 'mentor') {
    await page.locator(heroSelector + ' a[href="/cases"]').click();
    await page.waitForURL('**/cases');
    await page.locator('.kh-scene').waitFor({ state: 'detached' });
    assert.equal(await page.locator('.kh-scene').count(), 0, 'Scene must unmount when leaving the landing');
    await page.locator('header a[href="/"]').first().click();
  } else {
    await page.getByRole('button', { name: /일정 보기$/ }).first().click();
    await page.waitForURL('**/#trip=*');
    await page.locator('.kh-scene').waitFor({ state: 'detached' });
    assert.equal(await page.locator('.kh-scene').count(), 0, 'Scene must unmount when opening an itinerary');
    await page.goBack();
    await page.getByRole('heading', { name: '나의 여행 일정' }).waitFor();
  }
  await page.locator('[data-holiday-ready="true"]').waitFor();
  assert.equal(await page.locator('.kh-scene canvas').count(), 1, 'Navigation must not duplicate WebGL canvases');
  assert.equal(await page.locator('.kh-controls').count(), 1, 'Navigation must not duplicate scene controls');
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({
    ...(process.env.HOLIDAY_QA_CHROME ? { executablePath: process.env.HOLIDAY_QA_CHROME } : { channel: 'chrome' }),
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']
  });
  try {
    const ctx = await context(browser);
    const page = await ctx.newPage();
    page.on('pageerror', error => failures.push(error.message));
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await landing(page);
      const metrics = await layout(page);
      const scene = page.locator('.kh-scene');
      await scene.scrollIntoViewIfNeeded();
      await motion(page, 'playing');
      const controls = await scene.locator('.kh-controls button').evaluateAll(buttons => buttons.map(button => ({
        name: button.textContent,
        width: button.getBoundingClientRect().width,
        height: button.getBoundingClientRect().height
      })));
      assert.equal(controls.length, 2);
      assert(controls.every(button => button.width >= 44 && button.height >= 44), 'Scene controls must meet touch target size');
      await scene.locator('.kh-motion').click();
      await motion(page, 'paused');
      assert.equal(await scene.locator('.kh-motion').getAttribute('aria-pressed'), 'true');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: path.join(output, `${service}-${width}.png`), animations: 'disabled' });
      await page.locator(heroSelector).screenshot({ path: path.join(output, `${service}-hero-${width}.png`), animations: 'disabled' });
      await scene.locator('.kh-light').click();
      assert.equal(await scene.getAttribute('data-holiday-light'), '1', 'Lighting button must change the scene');
      await scene.locator('canvas').focus();
      await page.keyboard.press('ArrowRight');
      await motion(page, 'paused');
      await scene.locator('.kh-motion').click();
      await motion(page, 'playing');

      if (service === 'mentor' && width < 901) {
        const toggle = page.getByLabel('사이트 메뉴 열기');
        await toggle.click();
        const panel = page.locator('.mobile-menu[open] nav');
        const menu = await panel.evaluate(element => ({ height: element.getBoundingClientRect().height, columns: getComputedStyle(element).gridTemplateColumns.split(' ').length }));
        assert(menu.height <= 300 + 2 && menu.height <= 900 * .45 + 2, 'Mobile navigation grew too tall');
        assert.equal(menu.columns, 2, 'Mobile menu must keep two columns');
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('.mobile-menu[open]').count(), 0, 'Escape must close the menu');
        assert(await toggle.evaluate(element => element === document.activeElement), 'Menu focus must return to its toggle');
      }
      await navigation(page);
      await layout(page);
      reports.push({ width, metrics, controls, navigation: 'passed' });
      console.log(`${service} ${width}px: WebGL, layout, motion, lights, keyboard and navigation passed`);
    }
    await ctx.close();

    const reduced = await context(browser, { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const reducedPage = await reduced.newPage();
    reducedPage.on('pageerror', error => failures.push(error.message));
    await landing(reducedPage);
    await motion(reducedPage, 'paused');
    assert(await reducedPage.locator('.kh-motion').isDisabled(), 'Reduced-motion preference must be respected');
    await layout(reducedPage);
    await reducedPage.locator(heroSelector).screenshot({ path: path.join(output, `${service}-reduced-motion.png`) });
    await reduced.close();

    const fallback = await context(browser, { viewport: { width: 390, height: 844 } });
    await fallback.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return /^(webgl2?|experimental-webgl)$/.test(type) ? null : getContext.call(this, type, ...args);
      };
    });
    const fallbackPage = await fallback.newPage();
    fallbackPage.on('pageerror', error => failures.push(error.message));
    await landing(fallbackPage, 'fallback');
    assert(await fallbackPage.locator('.kh-fallback').isVisible(), 'A visible illustration must replace unavailable WebGL');
    assert.equal(await fallbackPage.locator('.kh-controls').count(), 0, 'Fallback must not expose unusable controls');
    await layout(fallbackPage);
    await fallbackPage.locator(heroSelector).screenshot({ path: path.join(output, `${service}-fallback.png`) });
    assert(service === 'mentor' ? await fallbackPage.locator(heroSelector + ' a[href="/login"]').count() : await fallbackPage.getByRole('button', { name: /일정 보기$/ }).count(), 'Service actions must survive WebGL failure');
    await fallback.close();

    assert.deepEqual(failures, [], 'Browser runtime errors were detected');
    fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify({ service, reports, reducedMotion: 'passed', fallback: 'passed', runtimeErrors: failures }, null, 2));
    console.log(`${service}: reduced-motion preference, WebGL fallback, and no runtime errors passed`);
  } catch (error) {
    const pages = browser.contexts().flatMap(ctx => ctx.pages()).filter(page => !page.isClosed());
    const page = pages[pages.length - 1];
    let scene = null;
    if (page) {
      await page.screenshot({ path: path.join(output, `${service}-failure.png`) }).catch(() => {});
      scene = await page.locator('.kh-scene').evaluateAll(elements => elements.map(element => ({ ...element.dataset }))).catch(() => null);
    }
    fs.writeFileSync(path.join(output, 'failure.json'), JSON.stringify({ error: String(error), scene, runtimeErrors: failures }, null, 2));
    throw error;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
