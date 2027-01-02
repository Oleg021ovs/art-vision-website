import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';

const out = 'geo-layout-artifacts';
await mkdir(out, { recursive: true });
const server = await preview({
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const base = 'http://127.0.0.1:4173';
  for (const [label, width, height] of [['mobile', 390, 844], ['small-mobile', 320, 800], ['desktop', 1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, javaScriptEnabled: false });
    const page = await context.newPage();
    const response = await page.goto(base + '/services/', { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    assert.equal(await page.locator('h1').innerText(), 'Услуги и стартовые цены');
    assert.equal(await page.locator('dl dt').count(), 15);
    assert.equal(await page.locator('dl dt').filter({hasText:'GEO-аудит'}).count(), 1);
    assert.equal(await page.locator('dl dt').filter({hasText:'SEO-оптимизация и GEO-продвижение'}).count(), 1);
    const layout = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflow: [...document.querySelectorAll('header,main,footer,dt,dd,.button')].map(e => ({
        text: e.textContent.trim().slice(0, 60), left: e.getBoundingClientRect().left, right: e.getBoundingClientRect().right
      })).filter(e => e.left < -1 || e.right > document.documentElement.clientWidth + 1),
      overlap: [...document.querySelectorAll('dt')].map(e => {
        const [name, price] = [...e.children].map(c => c.getBoundingClientRect());
        const x = Math.min(name.right, price.right) - Math.max(name.left, price.left);
        const y = Math.min(name.bottom, price.bottom) - Math.max(name.top, price.top);
        return x > 1 && y > 1;
      }).some(Boolean)
    }));
    assert(layout.scrollWidth <= layout.width + 1, label + ': horizontal overflow');
    assert.equal(layout.overflow.length, 0, label + ': elements out of bounds ' + JSON.stringify(layout.overflow));
    assert(!layout.overlap, label + ': overlapping service name and price');
    await page.screenshot({ path: out + '/' + label + '.png', fullPage: true });
    const serviceResponse = await page.goto(base + '/services/seo-geo/', {waitUntil:'networkidle'});
    assert.equal(serviceResponse.status(), 200);
    assert.ok(await page.locator('#geo-audit').isVisible());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1),label + ': SEO/GEO page horizontal overflow');
    await page.screenshot({path:out + '/seo-geo-' + label + '.png',fullPage:true});
    await context.close();
    console.log(label + ': static catalogue rendered without JavaScript; no horizontal overflow or overlapping prices.');
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const home = await page.goto(base + '/', { waitUntil: 'networkidle' });
  assert.equal(home.status(), 200);
  await page.locator('footer a[href="/services/"]').waitFor({ state: 'visible' });
  assert.deepEqual(errors, [], 'React runtime errors');
  console.log('React home rendered; text catalogue link present. No uncaught page errors.');
  await page.close();
} finally {
  if (browser) await browser.close();
  await new Promise(resolve => server.httpServer.close(resolve));
}
