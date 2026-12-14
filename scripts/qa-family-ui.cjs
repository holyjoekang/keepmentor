const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = 'http://127.0.0.1:4173';
async function checkLayout(page) {
  const metrics = await page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollWidth, getComputedStyle(document.body).fontFamily]);
  assert(metrics[1] <= metrics[0] + 2, page.url() + ' overflow ' + metrics);
  assert(metrics[2].includes('Malgun Gothic'), 'Keep family UI font is missing');
}
async function run() {
  const browser = await chromium.launch(process.env.NEXTGEN_QA_CHROME ? {executablePath:process.env.NEXTGEN_QA_CHROME} : {channel:'chrome'});
  try {
    const page = await browser.newPage({serviceWorkers:'block'});
    await page.route('**/*',route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
    for (const width of [390,768,1440]) {
      await page.setViewportSize({width,height:900});
      const response = await page.goto(base,{waitUntil:'domcontentloaded'});
      assert(response.ok());
      const logo = page.getByRole('img',{name:'KeepMentor',exact:true}).first();
      await logo.waitFor();
      assert(await logo.locator('path[d="M12 40V22a12 12 0 0 1 24 0v18"]').count());
      await checkLayout(page);
      const menu = page.getByLabel('사이트 메뉴 열기');
      if (await menu.isVisible()) await menu.click();
      const links = await page.locator('header nav a:visible').evaluateAll(links => links.map(a => a.href));
      assert(links.length >= 3);
      for (const href of new Set(links)) {
        if (new URL(href).origin !== base) continue;
        const result = await page.goto(href,{waitUntil:'domcontentloaded'});
        assert(result && result.ok(),href);
        await checkLayout(page);
        const hash = new URL(href).hash;
        if(hash)assert(await page.locator(hash).count(),href);
      }
      console.log(width + 'px: logo, font, layout and navigation passed');
    }
  } finally { await browser.close(); }
}
run().catch(error => {console.error(error);process.exitCode=1});
