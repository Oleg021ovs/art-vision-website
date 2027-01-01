/* ART VISION STUDIO: optional site analytics */
(function () {
  'use strict';
  var id = 115258892;
  var key = 'av_analytics_consent_v1';
  var choice;
  var started = false;
  try { choice = localStorage.getItem(key); } catch (_) {}
  function start() {
    if (started || choice !== 'yes') return;
    started = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(script);
    window.ym(id, 'init', { ssr: true, webvisor: false, clickmap: false,
      trackLinks: false, accurateTrackBounce: true, disableYtm: true });
    document.addEventListener('click', function (event) {
      var link = event.target.closest && event.target.closest('a[href]');
      if (!link || choice !== 'yes') return;
      var href = link.getAttribute('href') || '';
      // Only event identifiers; never send the link, message, phone or form contents.
      var channel = /^tel:/i.test(href) ? 'phone_click'
        : /^mailto:/i.test(href) ? 'email_click'
        : /^https:\/\/t\.me\//i.test(href) ? 'telegram_click'
        : '';
      if (channel) {
        window.ym(id, 'reachGoal', 'contact_click');
        window.ym(id, 'reachGoal', channel);
      } else if (/^\/(?:apex|forma|hotel|zhar|nord-home|apps\/booking|apps\/business)\/?$/.test(href)) {
        window.ym(id, 'reachGoal', 'demo_open');
      }
    });
  }
  function save(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
  }
  function mount() {
    var host = document.createElement('div');
    var shadow = host.attachShadow({ mode: 'open' });
    var style = document.createElement('style');
    style.textContent = ':host{position:fixed;right:12px;bottom:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483640;font:14px/1.45 system-ui,sans-serif;color:#f1f5f9;}*{box-sizing:border-box}section{width:min(360px,calc(100vw - 24px));padding:16px;background:#172033;border:1px solid #53627a;border-radius:14px;box-shadow:0 6px 25px #0005}h2{font-size:16px;line-height:1.3;margin:0 0 6px}p{margin:0 0 10px}a{color:#c6e4ff}button{font:inherit;cursor:pointer;border:1px solid #aeb9ca;border-radius:9px;padding:8px 10px;background:#26344c;color:#fff;min-height:40px}button:focus-visible,a:focus-visible{outline:2px solid #9de0ff;outline-offset:3px}.actions{display:flex;gap:8px;flex-wrap:wrap}.actions button{flex:1}.settings{font-size:12px;padding:6px 10px;min-height:32px;opacity:.94;box-shadow:0 2px 8px #0004}';
    shadow.appendChild(style);
    var panel = document.createElement('section');
    panel.setAttribute('aria-label', 'Настройки аналитики');
    panel.innerHTML = '<h2>Настройки аналитики</h2><p>С вашего разрешения Яндекс Метрика использует cookies для статистики посещений и источников переходов. Запись действий и содержимого форм отключена. Отказ не ограничивает работу сайта. <a href="/#privacy">Об обработке данных</a>.</p><div class="actions"><button type="button" class="yes">Разрешить аналитику</button><button type="button" class="no">Отказаться</button></div>';
    var settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'settings';
    settings.textContent = 'Настройки cookies';
    function show() { panel.hidden = false; settings.hidden = true; }
    function hide() { panel.hidden = true; settings.hidden = false; }
    settings.addEventListener('click', show);
    panel.querySelector('.yes').addEventListener('click', function () { save('yes'); start(); hide(); });
    panel.querySelector('.no').addEventListener('click', function () {
      save('no');
      hide();
      if (started) window.location.reload();
    });
    shadow.appendChild(panel);
    shadow.appendChild(settings);
    document.body.appendChild(host);
    if (choice === 'yes' || choice === 'no') hide(); else show();
  }
  start();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
}());
