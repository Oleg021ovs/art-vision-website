from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
base=os.getenv('TEST_SITE','http://127.0.0.1:4173')
out=Path(os.getenv('TEST_OUT','../qa'));out.mkdir(exist_ok=True,parents=True)
checks=[]
def verify(label,expr):
 assert expr,label
 checks.append(label);print('PASS',label,flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for name,viewport in [('desktop',{'width':1280,'height':800}),('iphone',{'width':390,'height':844})]:
  ctx=browser.new_context(viewport=viewport,is_mobile=name=='iphone',has_touch=name=='iphone',device_scale_factor=1)
  # Do not contact tracking or external assets in testing.
  page=ctx.new_page();errs=[];external=[];page.on('pageerror',lambda e:errs.append(str(e)))
  def route(r):
   if r.request.url.startswith(base+'/') or r.request.url.startswith('http://127.0.0.1:8092/'):r.continue_()
   else:external.append(r.request.url);r.abort()
  page.route('**/*',route);page.goto(base+'/',wait_until='domcontentloaded')
  host=page.locator('av-client-manager');host.wait_for()
  page.get_by_role('button',name='Отказаться',exact=True).click()
  host.get_by_role('button',name='Открыть виртуального менеджера ART VISION').click()
  host.get_by_text('Здравствуйте!',exact=False).wait_for()
  panel=host.get_by_role('dialog');box=panel.bounding_box();verify(name+' panel within viewport',box['x']>=0 and box['x']+box['width']<=viewport['width']+1 and box['y']>=-1 and box['y']+box['height']<=viewport['height']+1)
  host.get_by_role('button',name='Telegram-бот',exact=True).click()
  host.get_by_text('Telegram-бот под ключ —',exact=False).wait_for();verify(name+' exact starting price','10\xa0000 ₽' in panel.inner_text())
  page.screenshot(path=str(out/f'{name}-catalog.png'),full_page=False)
  host.get_by_role('button',name='Подготовить заявку').click()
  def send(t):
   f=host.get_by_role('textbox',name='Ваш вопрос');f.fill(t);host.get_by_role('button',name='Отправить вопрос').click()
  send('Салон красоты: запись клиентов и напоминания')
  host.get_by_text('Какой ориентир бюджета?',exact=False).wait_for();host.get_by_role('button',name='До 30 000 ₽').click()
  host.get_by_text('Есть желаемый срок запуска?',exact=False).wait_for();host.get_by_role('button',name='В течение месяца').click()
  host.get_by_text('Как с вами связаться?',exact=False).wait_for();send('test');host.get_by_text('Проверьте контакт',exact=False).wait_for()
  send('qa@example.invalid');host.get_by_text('Ваша заявка',exact=True).wait_for()
  href=host.get_by_role('link',name='Открыть черновик письма').get_attribute('href')
  verify(name+' review and explicit mail draft',href.startswith('mailto:info@artvisionai.ru?') and 'qa%40example.invalid' in href)
  verify(name+' not sent yet',host.get_by_text('Письмо не отправляется автоматически.',exact=False).is_visible())
  page.screenshot(path=str(out/f'{name}-review.png'),full_page=False)
  host.get_by_role('button',name='Отменить / очистить').click()
  verify(name+' cancellation removes draft',host.get_by_role('link',name='Открыть черновик письма').count()==0)
  host.get_by_role('button',name='Закрыть чат').click();verify(name+' close',host.get_by_role('button',name='Открыть виртуального менеджера ART VISION').is_visible())
  verify(name+' no page JS errors',not errs)
  verify(name+' no third-party calls',not external)
  ctx.close()
 # Real commercial subpage injection, never touches portfolio demos.
 ctx=browser.new_context(viewport={'width':390,'height':844});p=ctx.new_page();p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort());p.goto(base+'/services/telegram-bots/');p.get_by_role('button',name='Отказаться',exact=True).click();p.locator('av-client-manager').get_by_role('button',name='Открыть виртуального менеджера ART VISION').click();p.locator('av-client-manager').get_by_text('Здравствуйте!',exact=False).wait_for();verify('service page widget works',True)
 browser.close()
print('TOTAL',len(checks))
