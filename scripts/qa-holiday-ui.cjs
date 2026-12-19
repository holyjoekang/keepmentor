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
  assert(result.scene && result.scene.width > 180 && result.scene.height >= 140, 'Scene must be visible without an empty column');
  return result;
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

  await page.locator('.kh-scene img').waitFor();
  assert.equal(await page.locator('.kh-scene').count(), 1);
}

(async () => {
  fs.mkdirSync(output, {recursive:true});
  const browser = await chromium.launch(process.env.HOLIDAY_QA_CHROME ? {executablePath:process.env.HOLIDAY_QA_CHROME} : {channel:'chrome'});
  try {
    for (const width of [390, 768, 1440, 320]) {
      const ctx = await context(browser, {viewport:{width,height:900}, reducedMotion:width===320?'reduce':'no-preference'});
      const page = await ctx.newPage();
      page.on('pageerror', error => failures.push(error.message));
      page.setDefaultTimeout(12000);
      // Test the KST boundaries even on CI runners outside Korea.
      await page.clock.setFixedTime(new Date('2026-12-31T14:59:59Z'));
      assert((await page.goto(base,{waitUntil:'domcontentloaded'})).ok());
      await page.locator('[data-edition^="GOODBYE"] img').waitFor();
      assert.equal(await page.locator('h1').count(),1);
      await page.locator('.kh-scene img').evaluate(img => img.decode());
      assert(await page.locator('.kh-scene img').evaluate(img => img.naturalWidth >= 640 && !!img.alt));
      assert.equal(await page.locator('.kh-scene a[href^="https://commons.wikimedia.org/"]').count(),1);
      assert.equal(await page.locator('.kh-scene img').evaluate(img => getComputedStyle(img).animationName !== 'none'),width!==320);
      reports.push(await layout(page));
      await page.screenshot({path:path.join(output,service+'-'+width+'.png'),animations:'disabled'});
      await navigation(page);
      for (const [date,edition] of [['2026-12-31T15:00:00Z','HAPPY'],['2027-01-15T15:00:00Z','']]) {
        await page.clock.setFixedTime(new Date(date));
        await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
        if(edition) await page.locator('[data-edition^="HAPPY"] img').waitFor();
        else await page.locator('.kh-scene').waitFor({state:'detached'});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
      }
      console.log(service,width,'photo, layout, navigation and KST transitions passed');
      await ctx.close();
    }
    assert.deepEqual(failures,[]);
  } finally {
    fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({reports,failures},null,2));
    await browser.close();
  }
})().catch(error=>{ console.error(error); process.exitCode=1; });
