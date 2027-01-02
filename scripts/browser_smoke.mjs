// Run only against the local Vite preview. Never sends a contact request.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const origin = 'http://127.0.0.1:4173';
const paths = ['/', '/services/', '/services/websites/', '/services/telegram-bots/', '/services/marketplace-design/', '/services/automation/', '/about/', '/services/hotel-websites/', '/services/catalog-websites/', '/guides/website-brief/', '/services/telegram-mini-apps/', '/guides/telegram-bot-brief/', '/services/seo-geo/'];
const serviceBriefs=new Map([
['/services/websites/','Разработка сайта'],
['/services/automation/','Автоматизация заявок'],
['/services/telegram-bots/','Разработка Telegram-бота'],
['/services/marketplace-design/','Дизайн карточек товаров'],
['/services/hotel-websites/','Сайт для отеля или гостевого дома'],
['/services/catalog-websites/','Разработка сайта-каталога'],
['/services/telegram-mini-apps/','Разработка Telegram Mini App']
]);
const browser = await chromium.launch({ headless: true });
try {
  for (const viewport of [{width:390,height:844}, {width:1440,height:900}]) {
    const context = await browser.newContext({viewport});
    // Prevent any third-party request, including analytics; do not pretend to consent.
    await context.route('**/*', route =>
      route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
    await context.addInitScript(() => localStorage.setItem('av_analytics_consent_v1', 'no'));
    // Stub clipboard writes; do not touch the user's clipboard.
    await context.addInitScript(() => {
      window.__briefClipboard = [];
      window.__briefClipboardReject = false;
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{
        if(window.__briefClipboardReject) throw new Error('test denied');
        window.__briefClipboard.push(text);
      }}});
    });
    const page = await context.newPage();
    const errors = [];
    const idsByRoute = new Map();
    const fragmentLinks = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const path of paths) {
      const response = await page.goto(origin + path, {waitUntil:'load'});
      assert.equal(response.status(),200,path + ' HTTP status');
      if (path === '/') await page.locator('#studio').waitFor();
      const snapshot=await page.evaluate(()=>({
        ids:[...document.querySelectorAll('[id]')].map(e=>e.id),
        anchors:[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin+'/')&&new URL(h).hash)
      }));
      idsByRoute.set(path,new Set(snapshot.ids));
      for(const href of snapshot.anchors) {
        const url=new URL(href);
        if(paths.includes(url.pathname)) fragmentLinks.push({source:path,target:url.pathname,id:decodeURIComponent(url.hash.slice(1))});
      }
      const heading = page.locator('h1');
      assert.equal(await heading.count(),1,path + ' one H1');
      assert.equal(await heading.isVisible(),true,path + ' visible H1');
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://artvisionai.ru'+path,path+' canonical');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
      assert.equal(overflow,false,path+' horizontal overflow at '+viewport.width);
      assert.ok(await page.locator('a[href="tel:+79236658021"]').count(),path+' clickable studio phone');
      if(path !== '/guides/website-brief/') assert.equal(await page.locator('script[src="/analytics.js"]').count(),1,path+' consent controller present');
      assert.equal(await page.locator('script[src*="mc.yandex.ru"]').count(),0,path+' no remote analytics on refusal');
      if(path === '/') assert.ok(await page.locator('a[href="/services/"]').count(), 'rendered homepage link to service directory');
      if(path === '/services/') for(const target of ['/services/hotel-websites/','/services/catalog-websites/','/services/telegram-mini-apps/','/services/seo-geo/']) assert.ok(await page.locator(`a[href="${target}"]`).count(), 'directory link '+target);
      if(path === '/services/seo-geo/') {
        assert.ok(await page.locator('#geo-audit').isVisible(), 'GEO audit offer present');
        const link = page.getByRole('link',{name:'Заказать GEO-аудит',exact:true});
        const draft = new URL(await link.getAttribute('href'));
        assert.equal(draft.pathname,'info@artvisionai.ru');
        assert.equal(draft.searchParams.get('subject'),'GEO-аудит');
        assert.ok(draft.searchParams.get('body').includes('5 000 ₽'));
        assert.ok(await page.getByRole('link',{name:'Запросить оценку SEO'}).isVisible());
      }
      if(path === '/about/') {
        const demoPaths=['/apex/','/forma/','/nord-home/','/hotel/','/zhar/','/apps/booking/','/apps/business/'];
        for(const target of demoPaths) {
          const link=page.locator(`#demos a.worklink[href="${target}"]`);
          assert.equal(await link.count(),1,'one portfolio link '+target);
          const card=link.locator('xpath=ancestor::article');
          const inquiry=card.locator('a.estimate-demo');
          assert.ok(await inquiry.isVisible());
          const draft=new URL(await inquiry.getAttribute('href'));
          assert.equal(draft.protocol,'mailto:');
          assert.equal(draft.pathname,'info@artvisionai.ru');
          assert.ok(draft.searchParams.get('subject').includes(await card.locator('h3').innerText()));
          assert.ok(draft.searchParams.get('body').includes('https://artvisionai.ru'+target+'\r\n'));
          const demoResponse=await context.request.get(origin+target);
          assert.equal(demoResponse.status(),200,'portfolio demo route '+target);
          const html=await demoResponse.text();
          assert.match(html,/<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i,'demo must remain noindex');
        }
        const previews=page.locator('#demos details.preview');
        assert.equal(await previews.count(),5,'existing portfolio covers');
        for(let i=0;i<5;i++){
          const preview=previews.nth(i);
          const img=preview.locator('img');
          assert.equal(await img.getAttribute('loading'),'lazy');
          assert.equal(await preview.getAttribute('open'),null);
          await preview.locator('summary').click();
          await img.scrollIntoViewIfNeeded();
          await img.evaluate(el=>el.decode());
          assert.ok(await img.evaluate(el=>el.naturalWidth>0),'cover decoded');
          await preview.locator('summary').click();
        }
        console.log('PASS',viewport.width,'seven portfolio routes, five optional cover previews');
      }
      if(path === '/guides/telegram-bot-brief/') {
        const checks=page.locator('input[type=checkbox]');
        assert.equal(await checks.count(),6,'bot guide has six acceptance checks');
        await checks.first().check();
        assert.equal(await checks.first().isChecked(),true);
        await checks.first().uncheck();
        const download=page.locator('a[download="telegram-bot-brief.txt"]');
        assert.equal(await download.count(),1);
        const txt=await page.request.get(origin + '/guides/telegram-bot-brief/template.txt');
        assert.equal(txt.status(),200);
        assert.ok((await txt.text()).includes('Куда доставить заявку'));
        assert.ok(await page.locator('a[href="/services/telegram-bots/"]').count());
      }
      if(path === '/guides/website-brief/') {
        const checks=page.locator('input[type=checkbox]');
        assert.equal(await checks.count(),12,'guide has twelve items');
        await checks.first().check();
        assert.equal(await checks.first().isChecked(),true);
        await checks.first().uncheck();
      }
      if(serviceBriefs.has(path)) {
        const links=await page.locator('a[href^="mailto:info@artvisionai.ru"]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
        assert.ok(links.length,path+' direct project email');
        for(const href of links){
          const draft=new URL(href);
          assert.equal(draft.pathname,'info@artvisionai.ru');
          assert.equal(draft.searchParams.get('subject'),serviceBriefs.get(path));
          assert.ok(draft.searchParams.get('body')?.includes('Ориентир бюджета и срока:'),path+' editable brief');
          assert.ok(draft.searchParams.get('body')?.includes('\r\n'),path+' draft line breaks');
        }
        const panel = page.locator('.quick-brief');
        assert.equal(await panel.count(),1,path+' inquiry fallback');
        assert.ok(await page.locator('.quick-call a[href^="tel:"]').isVisible(),path+' quick phone');
        await panel.locator('summary').click();
        const draft = new URL(links[0]);
        const text = (await panel.locator('.brief-text').textContent()).trim();
        assert.equal(text,draft.searchParams.get('body').trim().replace(/\r\n/g,'\n'));
        assert.equal(await panel.locator('.brief-subject').textContent(),draft.searchParams.get('subject'));
        await panel.getByRole('button',{name:'Скопировать текст',exact:true}).click();
        await page.waitForFunction(()=>document.querySelector('.copy-status').textContent==='Текст скопирован.');
        await panel.getByRole('button',{name:'Скопировать email',exact:true}).click();
        await page.waitForFunction(()=>document.querySelector('.copy-status').textContent==='Email скопирован.');
        assert.deepEqual(await page.evaluate(()=>window.__briefClipboard),[text,'info@artvisionai.ru']);
        await page.evaluate(()=>window.__briefClipboardReject=true);
        await panel.getByRole('button',{name:'Скопировать текст',exact:true}).click();
        await page.waitForFunction(()=>document.querySelector('.copy-status').textContent==='Не удалось скопировать автоматически. Выделите текст вручную.');
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,'expanded brief fits viewport');
        await panel.locator('summary').click();
        console.log('PASS',viewport.width,path,'service email brief (not opened or sent)');
      }
      console.log('PASS',viewport.width,path);
      if (path === '/') {
        const firstService = page.locator('#studio .catalogue input[type=checkbox]').first();
        await firstService.check();
        const estimate = await page.locator('#estimate .amount').innerText();
        assert.match(estimate.replace(/[\u00a0\u202f]/g,' '),/15\s000 ₽/);
        const link = await page.locator('#estimate a.primary').getAttribute('href');
        assert.ok(link.startsWith('mailto:')&&decodeURIComponent(link).includes('Одностраничный сайт'));
        await page.locator('#estimate .pick button').first().click();
        assert.equal(await page.locator('#estimate .pick').count(),0);
        const geo = page.locator('#studio .catalogue label.service').filter({hasText:'GEO-аудит'});
        await page.locator('#studio .catalogue summary').filter({hasText:'Продвижение'}).click();
        await geo.locator('input').check();
        assert.equal((await page.locator('#estimate .amount').innerText()).replace(/[\u00a0\u202f]/g,' '),'5 000 ₽');
        assert.ok(decodeURIComponent(await page.locator('#estimate a.primary').getAttribute('href')).includes('GEO-аудит'));
        await page.locator('#estimate .pick button').first().click();
        console.log('PASS',viewport.width,'calculator selection, estimate, GEO audit, email draft links (not sent), reset');
      }
    }
    // Explicit file preview only: Vite fallback does not model GitHub Pages' real 404 status.
    await page.goto(origin+'/404.html',{waitUntil:'load'});
    assert.equal(await page.locator('h1').innerText(),'Страница не найдена');
    assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
    assert.equal(await page.locator('script').count(),0);
    assert.ok(await page.locator('a[href="/services/"]').isVisible());
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
    for(const target of paths) {
      assert.ok(await page.locator('a[href="'+target+'"]').first().isVisible(),'404 recovery '+target);
    }
    await page.locator('a[href="/services/"]').click();
    assert.equal(new URL(page.url()).pathname,'/services/');
    console.log('PASS',viewport.width,'404 recovery navigation (explicit file, not live HTTP status)');
    for(const link of fragmentLinks) assert.ok(idsByRoute.get(link.target)?.has(link.id),link.source+' missing anchor '+link.target+'#'+link.id);
    console.log('PASS',viewport.width,fragmentLinks.length,'internal fragment links');
    assert.deepEqual(errors, [], 'Browser runtime errors');
    await context.close();
  }
  // SEO landing content and contacts must be visible even when JS cannot run.
  const staticContext=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await staticContext.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  const staticPage=await staticContext.newPage();
  for(const path of paths){
    const response=await staticPage.goto(origin+path,{waitUntil:'load'});
    assert.equal(response.status(),200,path+' no-JS HTTP');
    assert.equal(await staticPage.locator('h1').count(),1,path+' no-JS H1');
    assert.equal(await staticPage.locator('h1').isVisible(),true,path+' no-JS visible H1');
    assert.ok(await staticPage.locator('a[href="tel:+79236658021"]').first().isVisible(),path+' no-JS visible phone');
    assert.equal(await staticPage.locator('link[rel=canonical]').getAttribute('href'),'https://artvisionai.ru'+path,path+' no-JS canonical');
    if(serviceBriefs.has(path)) {
      const panel=staticPage.locator('.quick-brief');
      await panel.locator('summary').click();
      assert.ok(await panel.locator('.brief-text').isVisible(),path+' manual fallback without JS');
      assert.equal(await panel.locator('button.copy-brief').first().isVisible(),false);
      assert.equal(await staticPage.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
    }
    console.log('PASS no-JS',path);
  }
  await staticContext.close();
  // Static pages: keyboard skip link and narrow reflow, independent of scripts.
  const narrow = await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:800}});
  await narrow.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  const narrowPage=await narrow.newPage();
  for(const path of [...paths.filter(p=>p!=='/'),'/404.html']){
    const response=await narrowPage.goto(origin+path,{waitUntil:'load'});
    assert.equal(response.status(),200,path+' 320px preview');
    assert.equal(await narrowPage.locator('main#main-content').count(),1,path+' main target');
    await narrowPage.keyboard.press('Tab');
    assert.equal(await narrowPage.evaluate(()=>document.activeElement.classList.contains('skip-link')),true,path+' first keyboard focus');
    const box=await narrowPage.locator('.skip-link').boundingBox();
    assert.ok(box && box.width>100 && box.height>=40 && box.x>=0 && box.x+box.width<=320,path+' visible skip link in viewport');
    await narrowPage.keyboard.press('Enter');
    assert.equal(await narrowPage.evaluate(()=>document.activeElement.id),'main-content',path+' skip moves focus');
    await narrowPage.keyboard.press('Tab');
    assert.equal(await narrowPage.evaluate(()=>document.querySelector('main').contains(document.activeElement)),true,path+' next focus in main');
    assert.equal(await narrowPage.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,path+' no horizontal page overflow at 320px');
    if(serviceBriefs.has(path)){
      const panel=narrowPage.locator('.quick-brief');
      await panel.locator('summary').click();
      assert.equal(await panel.locator('.brief-text').isVisible(),true,path+' 320px manual inquiry');
      assert.equal(await narrowPage.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false,path+' expanded inquiry fits 320px');
    }
    if(path==='/guides/website-brief/'){
      const region=narrowPage.getByRole('region',{name:'Таблица сравнения предложений'});
      await region.focus();
      assert.equal(await region.evaluate(e=>document.activeElement===e),true,'comparison table is keyboard focusable');
      assert.equal(await region.locator('th[scope="col"]').count(),3,'explicit table column headers');
    }
    console.log('PASS 320 keyboard and reflow',path);
  }
  await narrow.close();
  // Simulated opt-in only, with all third-party traffic intercepted. Never make a phone call or mail request.
  const consentContext = await browser.newContext({viewport:{width:390,height:844}});
  let tagRequests = 0;
  await consentContext.route('**/*', async route => {
    const url = route.request().url();
    if (url.startsWith(origin+'/')) return route.continue();
    if (url === 'https://mc.yandex.ru/metrika/tag.js') {
      tagRequests++;
      return route.fulfill({status:200,contentType:'application/javascript',body:'/* offline analytics stub */'});
    }
    return route.abort();
  });
  const consentPage = await consentContext.newPage();
  await consentPage.goto(origin+'/services/hotel-websites/');
  assert.equal(tagRequests,0,'no analytics before consent');
  const allow = consentPage.getByRole('button',{name:'Разрешить аналитику'});
  await allow.click();
  await consentPage.waitForFunction(()=>typeof window.ym==='function');
  assert.equal(await consentPage.evaluate(()=>localStorage.getItem('av_analytics_consent_v1')),'yes');
  const events = await consentPage.evaluate(()=>{
    const link=document.querySelector('a[href^="tel:"]');
    link.addEventListener('click',e=>e.preventDefault(),{once:true});
    link.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
    return (window.ym.a||[]).map(args=>Array.from(args)).filter(args=>args[1]==='reachGoal').map(args=>args.slice(2));
  });
  assert.deepEqual(events,[['contact_click'],['phone_click']],'only identifiers, no contact details');
  await consentPage.goto(origin+'/services/catalog-websites/');
  const emailEvents=await consentPage.evaluate(()=>{
    const link=document.querySelector('a[href^="mailto:"]');
    link.addEventListener('click',e=>e.preventDefault(),{once:true});
    link.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
    return (window.ym.a||[]).map(args=>Array.from(args)).filter(args=>args[1]==='reachGoal').map(args=>args.slice(2));
  });
  assert.deepEqual(emailEvents,[['contact_click'],['email_click']],'email goals send identifiers only, never draft content');
  assert.equal(await consentPage.evaluate(()=>localStorage.getItem('av_analytics_consent_v1')),'yes');
  await consentPage.getByRole('button',{name:'Настройки cookies'}).click();
  await Promise.all([consentPage.waitForNavigation(),consentPage.getByRole('button',{name:'Отказаться'}).click()]);
  assert.equal(await consentPage.evaluate(()=>localStorage.getItem('av_analytics_consent_v1')),'no');
  assert.equal(await consentPage.locator('script[src*="mc.yandex.ru"]').count(),0);
  await consentContext.close();
  console.log('PASS analytics consent, cross-page choice, phone goal (offline stub), withdrawal');
} finally {
  await browser.close();
}
