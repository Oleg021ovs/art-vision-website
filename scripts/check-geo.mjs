import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve(process.argv[2] || 'dist');
const read = path => readFileSync(resolve(dist, path), 'utf8');
const home = read('index.html');
const services = read('services/index.html');
const robots = read('robots.txt');
const sitemap = read('sitemap.xml');
const llms = read('llms.txt');
const root = 'https://artvisionai.ru';

assert.match(home, /<link\s+rel="canonical"\s+href="https:\/\/artvisionai\.ru\/"\s*\/?\s*>/);
assert.match(services, /<link\s+rel="canonical"\s+href="https:\/\/artvisionai\.ru\/services\/"\s*\/?\s*>/);
assert.match(home, /<noscript>[\s\S]*href="\/services\/"[\s\S]*<\/noscript>/);
assert.match(services, /href="mailto:info@artvisionai\.ru/);

const structured = [...home.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .map(match => JSON.parse(match[1]));
assert(structured.flatMap(data => data['@graph'] || [data]).some(data => data['@type'] === 'Organization' && data.name === 'ART VISION STUDIO' && data.url === root + '/' && data.telephone === '+79236658021'), 'Organization JSON-LD missing');
assert.match(robots, /^User-agent: \*/m);
assert.ok(robots.includes('Sitemap: ' + root + '/sitemap.xml'));
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const paths = ['/', '/services/', '/services/websites/', '/services/telegram-bots/', '/services/marketplace-design/', '/services/automation/', '/about/', '/services/hotel-websites/', '/services/catalog-websites/', '/guides/website-brief/', '/services/telegram-mini-apps/', '/guides/telegram-bot-brief/', '/services/seo-geo/'];
assert.deepEqual([...urls].sort(), paths.map(path => root + path).sort());
for (const url of urls) {
  const relative = new URL(url).pathname.replace(/^\//, '');
  assert(existsSync(resolve(dist, relative, 'index.html')), 'Sitemap points to missing page: ' + url);
}
assert.ok(llms.includes(root + '/services/'));
assert.ok(llms.includes(root + '/services/seo-geo/'));
assert.ok(home.includes('href="/services/seo-geo/"'));
assert.ok(services.includes('href="/services/seo-geo/"'));
const scripts = [...services.matchAll(/<script\b([^>]*)>/gi)].map(match=>match[1]);
assert.ok(scripts.every(attrs => /type="application\/ld\+json"/.test(attrs) || (/\bdefer\b/.test(attrs) && /src="\/analytics\.js"/.test(attrs))), 'Catalogue has unexpected executable JavaScript');
// Actual no-JS visibility is exercised by browser_smoke.mjs.

const source = readFileSync(resolve('src/main.jsx'), 'utf8');
const offersBlock = source.match(/const offers = \[([\s\S]*?)\n\];/);
assert(offersBlock, 'React catalogue not found');
const offers = [...offersBlock[1].matchAll(/\['([^']+)','([^']+)',(\d+),'/g)];
const text = services.replace(/\s+/gu, ' ');
assert(offers.length > 0, 'No catalogue entries parsed');
for (const [, , name, amount] of offers) {
  const price = new Intl.NumberFormat('ru-RU').format(Number(amount)).replace(/\s+/gu, ' ');
  assert(text.includes(name + '</span><span class="price">' + (name === 'GEO-аудит' ? '' : 'от ') + price + ' ₽'), 'Static catalogue price mismatch: ' + name);
}
console.log('GEO build checks passed: ' + offers.length + ' prices, canonical, JSON-LD, sitemap, robots, llms and static page.');
