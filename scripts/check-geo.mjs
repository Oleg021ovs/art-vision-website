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
assert(structured.some(data => data['@type'] === 'Organization' && data.name === 'ART VISION STUDIO' && data.url === root + '/'), 'Organization JSON-LD missing');
assert.match(robots, /^User-agent: \*/m);
assert.ok(robots.includes('Sitemap: ' + root + '/sitemap.xml'));
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(urls, [root + '/', root + '/services/']);
for (const url of urls) {
  const relative = new URL(url).pathname.replace(/^\//, '');
  assert(existsSync(resolve(dist, relative, 'index.html')), 'Sitemap points to missing page: ' + url);
}
assert.ok(llms.includes(root + '/services/'));
assert.ok(!/<script\b/i.test(services), 'Static catalogue must not depend on JavaScript');

const source = readFileSync(resolve('src/main.jsx'), 'utf8');
const offersBlock = source.match(/const offers = \[([\s\S]*?)\n\];/);
assert(offersBlock, 'React catalogue not found');
const offers = [...offersBlock[1].matchAll(/\['([^']+)','([^']+)',(\d+),'/g)];
const text = services.replace(/\s+/gu, ' ');
assert(offers.length > 0, 'No catalogue entries parsed');
for (const [, , name, amount] of offers) {
  const price = new Intl.NumberFormat('ru-RU').format(Number(amount)).replace(/\s+/gu, ' ');
  assert(text.includes(name + '</span><span class="price">от ' + price + ' ₽'), 'Static catalogue price mismatch: ' + name);
}
console.log('GEO build checks passed: ' + offers.length + ' prices, canonical, JSON-LD, sitemap, robots, llms and static page.');
