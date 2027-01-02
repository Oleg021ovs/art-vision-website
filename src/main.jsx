import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const courses = [
  ['01', 'Нейросети с нуля', 1490, 'Освойте ИИ для работы и жизни.', ['ChatGPT и другие инструменты', 'Эффективные промпты', 'Тексты и изображения', 'Проверка результатов и практика']],
  ['02', 'Фото, видео и дизайн', 2990, 'Создавайте визуальный контент для бизнеса.', ['Генерация изображений', 'Карточки маркетплейсов и логотипы', 'Монтаж Reels и анимация', 'Портфолио и поиск клиентов']],
  ['03', 'Создание Telegram-ботов', 7990, 'Разрабатывайте ботов для себя и клиентов.', ['BotFather, кнопки и меню', 'Переменные и условия', 'Проверка подписки и закрытые каналы', 'Автоматическая выдача материалов', 'Хостинг, тестирование и поиск клиентов']],
  ['04', 'Боты и автоматизация продаж', 12990, 'Автоматизируйте процессы бизнеса.', ['Автоворонки и сбор заявок', 'Закрытые сообщества и онлайн-школы', 'Платёжные интеграции', 'Базы данных и выдача продуктов']],
  ['PRO', 'ART VISION PRO', 16990, 'Все четыре курса в одном пакете.', ['Все программы академии', 'Практические задания и шаблоны', 'Цифровые продукты и портфолио', 'Поиск клиентов и монетизация']]
];

const money = n => n.toLocaleString('ru-RU') + ' ₽';
const bot = 'https://t.me/ArtVisionAI_bot';
const freeBot = bot + '?start=free';
const seller = {
  name: 'Самойленко Олег Владимирович',
  inn: '231295494052',
  email: 'info@artvisionai.ru'
};
const emailLink = 'mailto:' + seller.email;
const total = courses.slice(0, 4).reduce((sum, course) => sum + course[2], 0);
const saving = total - courses[4][2];

const offers = [
  ['Сайты','Одностраничный сайт',15000,'Лендинг с описанием предложения и формой связи.'],
  ['Сайты','Сайт на React',30000,'Многостраничный сайт компании с каталогом и навигацией.'],
  ['Сайты','Интернет-магазин',50000,'Каталог товаров, корзина и оформление заказов.'],
  ['Приложения','Веб-приложение',50000,'Личный кабинет, панель управления или сервис для команды.'],
  ['Приложения','Мобильное приложение (iOS / Android)',80000,'Разработка приложений для iPhone и Android. Функции, платформы, тестирование и условия публикации согласуем отдельно.'],
  ['Telegram','Telegram-бот под ключ',10000,'Меню, ответы на вопросы и приём заявок в чате.'],
  ['Telegram','Telegram Mini App',30000,'Интерфейс внутри Telegram для записи, заказов или выбора услуг.'],
  ['Автоматизация','Автоматизация продаж',25000,'Маршрут заявки от первого обращения до передачи менеджеру.'],
  ['Автоматизация','Онлайн-школа',35000,'Каталог курсов, проверка доступа и выдача уроков.'],
  ['Автоматизация','Интеграция ИИ',15000,'Помощник для ответов на вопросы по материалам компании.'],
  ['Дизайн','Логотип',3000,'Разработка знака и подготовка файлов для сайта и соцсетей.'],
  ['Дизайн','Карточка товара',500,'Обложка для маркетплейса с фото и характеристиками товара. Цена за одну карточку.'],
  ['Поддержка','Техническое обслуживание',3000,'Проверка работы проекта и исправление ошибок. Объём работ согласуем заранее.'],
  ['Продвижение','GEO-аудит',5000,'Проверка видимости бизнеса в ответах ИИ, анализ конкурентов и план улучшений.']
];
const groups = [...new Set(offers.map(o=>o[0]))];
const geoIndex = offers.findIndex(o=>o[1]==='GEO-аудит');
const studioCss = `
.studio-intro-link{display:inline-block;margin-top:18px;font-size:15px}
.studio-intro-link,.service-directory a{color:#d5beff;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#9379be}
.studio-intro-link:hover,.service-directory a:hover{color:white;text-decoration-color:currentColor}
.service-directory{margin-top:32px;padding:24px 0;border-block:1px solid #49385e}
.service-directory h3{margin:0 0 16px}
.service-directory .directory-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:10px 24px}
.service-directory a{display:flex;align-items:center;min-height:44px;line-height:1.55;overflow-wrap:anywhere}

.studio-hero{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);min-height:0;gap:clamp(22px,5vw,68px);padding:clamp(32px,5vw,70px) 0}
.studio-hero h1{font-size:clamp(43px,6.2vw,77px);margin:0 0 22px;letter-spacing:-.055em}
.studio-hero h1 em{display:block}
.studio-hero .lead{margin:0;max-width:620px}
.studio-hero .actions a{text-align:center}
.hero-prices{min-width:0;background:linear-gradient(145deg,#2c1f46,#181422 70%);border:1px solid #554370;border-radius:22px;padding:clamp(18px,2.7vw,32px);box-shadow:0 16px 70px #08061155}
.hero-prices h2{font-size:clamp(20px,2.4vw,27px);margin:0 0 12px}
.hero-price{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 0;border-bottom:1px solid #4f406c}
.hero-price span{font-size:15px;color:#ded6ef;min-width:0}
.hero-price strong{color:#d5beff;font-size:16px;white-space:nowrap}
.hero-catalogue-link{display:inline-block;margin-top:18px;font-size:14px;font-weight:bold;color:#d5beff}
.hero-catalogue-link:hover{text-decoration:underline}
#courses{border-top:1px solid #382d4c;scroll-margin-top:12px}
footer a{text-decoration:underline;text-underline-offset:3px}
@media(max-width:1000px){header{flex-wrap:wrap}header nav{display:flex;order:3;flex:1 0 100%;gap:8px 16px;flex-wrap:wrap}}
@media(max-width:850px){.hero.studio-hero{grid-template-columns:minmax(0,1fr);gap:22px}.studio-hero h1{font-size:clamp(38px,8.5vw,65px)}.hero-prices{max-width:none}.hero-price-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 18px}.hero-price{flex-direction:column;align-items:flex-start;gap:4px;padding:11px 0}}
@media(max-width:520px){header nav{justify-content:flex-start!important;row-gap:8px;column-gap:13px}.studio-hero{padding:30px 0 16px}.studio-hero h1{font-size:clamp(34px,10vw,49px);line-height:1.04}.studio-hero .lead{font-size:16px}.studio-hero .actions{margin-top:22px;gap:8px}.studio-hero .actions a{padding:12px 14px;flex:auto}.hero-prices{padding:16px}.hero-price{min-width:0}.hero-price span{font-size:13px}.hero-price strong{font-size:15px}.hero-catalogue-link{margin-top:12px}#studio{padding-top:25px}}
#portfolio{scroll-margin-top:24px}
.mobile-work{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,390px),1fr));gap:22px;margin:18px 0 26px}
.mobile-example{padding:0;overflow:hidden;background:#1a1626;border:1px solid #423653;border-radius:20px;min-width:0}
.mobile-example .app-preview{padding:24px;min-width:0}
.av-preview{background:#12141d;color:#eef0f8}.care-preview{background:#f3f1e7;color:#264437}
.mock-top{font-weight:800;font-size:15px;letter-spacing:1.2px;display:flex;justify-content:space-between;margin-bottom:12px}.mock-top span{font-size:10px;font-weight:600;opacity:.8}
.mock-card{border:1px solid #5b4b8a;border-radius:15px;background:#30234e;padding:15px;color:#eee8ff;min-width:0}
.mock-card small,.mock-card strong{display:block}.mock-card strong{font-size:25px;margin-top:3px;letter-spacing:-.7px}
.mock-bars{display:flex;height:53px;align-items:flex-end;gap:8px;margin-top:12px}.mock-bars i{flex:1;background:#b1a2ff;border-radius:4px 4px 1px 1px}
.mock-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 0;border-bottom:1px solid #4f406c;font-size:13px}.mock-row strong{white-space:nowrap}
.care-preview .mock-card{background:#244c3c;color:#fff;border-color:#244c3c}.care-preview .mock-row{border-color:#d5dcce}
.mock-dates{display:grid;grid-template-columns:repeat(6,1fr);gap:5px;margin-top:12px}.mock-dates span{background:#ffffff17;color:#e5eedc;border-radius:6px;padding:4px 0;text-align:center;font-size:9px}.mock-dates b{display:block;font-size:14px}.mock-dates span:nth-child(3){background:#d7e6be;color:#1c3426}
@media(max-width:520px){.mobile-example .app-preview{padding:16px}.mock-card strong{font-size:22px}.mock-row{font-size:12px}}

.worklist{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,390px),1fr));gap:22px;margin:26px 0}
.example{display:flex;flex-direction:column;background:#1a1626;border-radius:20px;overflow:hidden;border:1px solid #423653}
.example img{width:100%;display:block;aspect-ratio:2/1;object-fit:cover;transition:filter .25s}
.example img:hover{filter:brightness(1.13)}
.workbody{padding:clamp(16px,2vw,26px);display:flex;flex-direction:column;flex:1}
.workbody .eyebrow{margin:0 0 7px;text-transform:uppercase}
#studio .workbody h3{margin:0;font-size:30px}
.workbody .muted{margin:8px 0 22px}
.worklinks{margin-top:auto;display:flex;flex-wrap:wrap;gap:12px}
.worklinks a{flex:auto;text-align:center;padding:11px 12px;border:1px solid #836ead;border-radius:12px;font-size:15px;font-weight:bold}
.worklinks a:first-child{background:#c1a8ff;color:#160f22}
.worklinks a:hover{background:#eee5ff;color:#160f22}
@media(max-width:500px){header nav{justify-content:flex-start;gap:8px 14px}}

#studio{scroll-margin-top:12px}
#studio .catalogue{display:grid;grid-template-columns: minmax(0,1.65fr) minmax(290px,1fr);gap:32px;align-items:start}
#studio summary{font-size:clamp(19px,2vw,24px)}
#studio summary::marker{color:#b79aff}
#studio .service{display:flex;gap:12px;align-items:flex-start;padding:18px 0 6px;cursor:pointer}
#studio input[type=checkbox]{accent-color:#b79aff;width:22px;height:22px;margin:2px 0;flex-shrink:0}
#studio .info{display:flex;flex-direction:column;gap:5px;flex:1}
#studio .info small{font-size:15px;color:#c6bed4}
#studio .rate{color:#d5beff;font-weight:700}
#studio aside{background:linear-gradient(140deg,#2c1f46,#181422);border:1px solid #6b5396;border-radius:20px;padding:24px;min-width:0}
#studio h3{margin:0 0 14px}
#studio .amount{font-size:24px;display:block}
#studio .pick{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px}
#studio .pick button{background:transparent;font-size:22px;padding:5px 10px;color:#dac6ff}
#studio aside a:not(.primary),#studio details a,#seller a{text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
#studio aside label{display:block;font-size:14px;margin:14px 0}
#studio textarea,#studio input:not([type=checkbox]){width:100%;display:block;padding:11px;background:#110d1c;border:1px solid #786594;color:white;font:16px/1.4 Arial;border-radius:8px;margin-top:5px;resize:vertical}
#studio .primary{text-align:center;width:100%}
#studio .muted{font-size:15px}
#studio .samples{display:flex;flex-wrap:wrap;gap:12px}
#studio .samples a{flex:1;min-width:min(100%,240px);padding:20px;border:1px solid #4f406c;border-radius:14px}
#studio .samples a:hover{border-color:#b79aff}
#studio .samples small{display:block;color:#c6bed4;font-size:15px;margin-top:6px}
#studio .flow{margin:32px 0}
@media(max-width:850px){header{flex-wrap:wrap;gap:14px}header nav{display:flex;order:3;flex:1 0 100%;gap:8px 16px;flex-wrap:wrap}#studio .catalogue{grid-template-columns:1fr;gap:18px}#studio aside{padding:18px}.hero{grid-template-columns:minmax(0,1fr)}.orb{width:min(100%,280px);margin:auto}.bottom{flex-wrap:wrap}h1{font-size:clamp(31px,10.6vw,62px);letter-spacing:-.05em}}
@media(max-width:520px){header nav{justify-content:space-between;font-size:13px;column-gap:8px}.brand small{letter-spacing:1px}#studio .service{flex-wrap:wrap}#studio .rate{width:100%;padding-left:34px}}
`;
function Studio(){
  const [picked,setPicked]=useState([]);
  const [brief,setBrief]=useState({task:'',budget:'',date:'',contact:''});
  const fields=[['task','Что нужно сделать?','Например, записывать клиентов на занятия'],['budget','Бюджет','Можно оставить пустым'],['date','Желаемый срок','Например, к 1 марта'],['contact','Как с вами связаться?','По почте или @username']];
  const toggle=i=>setPicked(prev=>prev.includes(i)?prev.filter(n=>n!==i):[...prev,i]);
  const once=picked.reduce((n,i)=>n+(i===12?0:offers[i][2]),0);
  const estimate=[once && (picked.every(i=>i===geoIndex||i===12)?'':'от ')+money(once),picked.includes(12)&&'от '+money(offers[12][2])+' в месяц'].filter(Boolean).join(' + ');
  const body=['Здравствуйте! Хочу обсудить проект.',...picked.map(i=>'• '+offers[i][1]),estimate && 'Ориентир: '+estimate,...fields.map(([id,label])=>brief[id].trim() && label+' — '+brief[id].trim())].filter(Boolean).join('\n');
  const mail=emailLink+'?subject='+encodeURIComponent('ART VISION STUDIO — '+(offers[picked[0]]?.[1]||'Обсудить проект'))+'&body='+encodeURIComponent(body);
  return <section id="studio">
    <style>{studioCss}</style>
    <p className="eyebrow">ART VISION STUDIO</p>
    <h2>Разработка, дизайн и продвижение</h2>
    <div className="service-directory" style={{marginTop:16,paddingTop:16,paddingBottom:16}}><h3>SEO и GEO — продвижение бизнеса в поиске и ИИ</h3><p className="muted">Помогаем повысить видимость компании в Яндексе, Google и ответах ИИ-сервисов. GEO-аудит — 5 000 ₽. SEO-оптимизация и внедрение GEO-рекомендаций — по индивидуальной смете.</p><a href="/services/seo-geo/">Подробнее об SEO и GEO, состав аудита и заказ →</a></div>
    <p className="lead">Выберите услуги, чтобы рассчитать начальную стоимость проекта. Итоговую цену и сроки согласуем после обсуждения задачи.</p>
    <div className="catalogue">
      <div>{groups.map(group=><details key={group} open={group==='Сайты'}>
        <summary>{group}</summary>
        {offers.map(([category,name,price,description],i)=>category===group&&<label key={name} className="service">
          <input type="checkbox" checked={picked.includes(i)} onChange={()=>toggle(i)}/>
          <span className="info"><strong>{name}</strong><small>{description}</small></span>
          <span className="rate">{i===geoIndex?'':'от '}{money(price)}{i===12?' / мес.':''}</span>
        </label>)}
      </details>)}</div>
      <aside id="estimate">
        <h3>Ваш проект</h3>
        {picked.map(i=><div className="pick" key={i}>{offers[i][1]}<button aria-label={'Убрать: '+offers[i][1]} onClick={()=>toggle(i)}>×</button></div>)}
        <div aria-live="polite">{estimate?<strong className="amount">{estimate}</strong>:<p className="muted">Можно описать идею, даже если вы пока не выбрали услугу.</p>}</div>
        {fields.map(([id,label,placeholder])=>{
          const props={value:brief[id],placeholder,onChange:e=>setBrief({...brief,[id]:e.target.value})};
          return <label key={id}>{label}{id==='task'?<textarea {...props} rows={3} maxLength={500}/>:<input {...props} maxLength={75}/>}</label>;
        })}
        <a className="primary" href={mail}>Обсудить проект по почте ↗</a>
        <p className="muted">Откроется черновик письма. Проверьте его и нажмите «Отправить» в почтовом приложении. Сайт не сохраняет ответы.</p>
        <details><summary>Письмо не открылось?</summary><p>Скопируйте текст и отправьте на <a href={emailLink}>{seller.email}</a>.</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',userSelect:'all'}}>{body}</p></details>
      </aside>
    </div>
    <div className="service-directory" role="navigation" aria-labelledby="directory-title">
      <h3 id="directory-title">Услуги, цены и подготовка к заказу</h3>
      <div className="directory-grid">
        <a href="/services/websites/">Сайты для малого бизнеса</a>
        <a href="/services/hotel-websites/">Сайты для отелей и гостевых домов</a>
        <a href="/services/catalog-websites/">Сайты-каталоги</a>
        <a href="/guides/website-brief/">Как подготовить бриф на сайт</a>
        <a href="/services/telegram-bots/">Telegram-боты</a>
        <a href="/guides/telegram-bot-brief/">Шаблон ТЗ на Telegram-бота</a>
        <a href="/services/telegram-mini-apps/">Приложения Telegram Mini Apps</a>
        <a href="/services/automation/">Автоматизация заявок</a>
        <a href="/services/marketplace-design/">Дизайн карточек товаров</a>
        <a href="/services/seo-geo/">SEO и GEO — продвижение бизнеса</a>
      </div>
    </div>
    <div id="portfolio" className="flow">
      <p className="eyebrow">ПОРТФОЛИО</p>
      <h2>Наши работы</h2>
      <p className="muted">Пять демосайтов и два интерактивных мобильных веб-демо. Попробуйте основные сценарии; реальные заявки и платежи отключены.</p>
      <div className="worklist">
        {[
          ['apex','APEX','Автосервис','Выберите работы, посмотрите смету и попробуйте записаться на сервис.'],
          ['forma','FORMA','Интернет-магазин мебели','Подберите мебель, соберите корзину и выберите способ получения.'],
          ['nord-home','NORD HOME','Интернет-магазин мебели','Каталог, избранное, корзина, оформление заказа и демо-админка.'],
          ['hotel','Тихая бухта','Бутик-отель','Укажите даты и число гостей, чтобы узнать стоимость проживания.'],
          ['zhar','ЖАР','Ресторан','Забронируйте столик в деморежиме или соберите заказ с доставкой.']
        ].map(([slug,name,kind,desc])=><div className="example" key={slug}>
          <a href={'/'+slug+'/'} aria-label={'Открыть '+name}><img loading="lazy" src={'/'+slug+(slug==='nord-home'?'/cover-italia.webp':'/cover.webp')} alt={kind}/></a>
          <div className="workbody"><p className="eyebrow">{kind}</p><h3>{name}</h3><p className="muted">{desc}</p>
          <div className="worklinks"><a href={'/'+slug+'/'}>Посмотреть сайт</a>
          <a href="#estimate" onClick={()=>setBrief(prev=>{const t='Хочу похожий сайт — '+name+'.';return {...prev,task:prev.task.replace(/^Хочу похожий сайт — [^\n]+\.\s*/,'').trim()?t+'\n'+prev.task.replace(/^Хочу похожий сайт — [^\n]+\.\s*/,''):t}})}>Заказать похожий</a></div></div>
        </div>)}
      </div>

      <h3 id="mobile-apps">Мобильные приложения для iOS и Android</h3>
      <p className="muted">Интерактивные веб-демо мобильных интерфейсов. Установка из App Store и Google Play пока не предусмотрена.</p>
      <div className="mobile-work">
        <article className="mobile-example"><div className="app-preview av-preview" aria-hidden="true"><div className="mock-top">ART VISION <span>BUSINESS</span></div><div className="mock-card"><small>Получено по заказам</small><strong>27 000 ₽</strong><div className="mock-bars">{[38,52,32,68,46,87,72].map((h,i)=><i key={i} style={{height:h+'%'}}/>)}</div></div><div className="mock-row"><span>Сайт для кафе</span><strong>30 000 ₽</strong></div><div className="mock-row"><span>Telegram-бот</span><strong>18 000 ₽</strong></div></div><div className="workbody"><p className="eyebrow">CRM для бизнеса</p><h3>ART VISION Business</h3><p className="muted">Управление заказами и клиентами, статусы оплаты и расчёт стоимости.</p><div className="worklinks"><a href="/apps/business/">Открыть демо</a><a href="#estimate" onClick={()=>setBrief(prev=>({...prev,task:'Хочу приложение для учёта заказов и клиентов.'}))}>Заказать похожее</a></div></div></article>
        <article className="mobile-example"><div className="app-preview care-preview" aria-hidden="true"><div className="mock-top">FORMA <span>CARE</span></div><div className="mock-card"><small>Онлайн-запись</small><strong>Время для себя.</strong><div className="mock-dates">{['ПН','ВТ','СР','ЧТ','ПТ','СБ'].map((d,i)=><span key={d}>{d}<b>{i+21}</b></span>)}</div></div><div className="mock-row"><span>Стрижка и укладка</span><strong>2 500 ₽</strong></div><div className="mock-row"><span>Маникюр</span><strong>2 200 ₽</strong></div></div><div className="workbody"><p className="eyebrow">Онлайн-запись</p><h3>FORMA Care</h3><p className="muted">Выбор услуг, даты и свободного времени, подтверждение и отмена записи.</p><div className="worklinks"><a href="/apps/booking/">Открыть демо</a><a href="#estimate" onClick={()=>setBrief(prev=>({...prev,task:'Хочу мобильное приложение для онлайн-записи.'}))}>Заказать похожее</a></div></div></article>
      </div>
      <div className="samples">
        <a href="#courses"><strong>Сайт академии на React ↗</strong><small>Посмотрите каталог и откройте программу любого курса.</small></a>
        <a href={freeBot}><strong>Telegram-бот академии ↗</strong><small>Пройдите проверку подписки и получите бесплатный урок.</small></a>
      </div>
    </div>
    <details><summary>Как проходит работа над проектом?</summary><p>Уточняем задачу, согласуем состав работ, цену и сроки. Показываем промежуточный результат, вносим согласованные правки, проверяем проект и передаём его вам.</p></details>
    <details><summary>Что входит в предварительный расчёт?</summary><p>Расчёт складывает стартовые цены выбранных позиций. Если задачи пересекаются, уточним смету. Расходы на домен, хостинг и платные сервисы обсуждаются отдельно. Обслуживание указано за месяц.</p></details>
    <details><summary>К чему обязывает заявка?</summary><p>Письмо начинает обсуждение. Условия разработки согласуем отдельно. Условия покупки курсов к заявке на услуги студии не относятся.</p></details>
  </section>;
}

function LegalSection() {
  return (
    <section id="details">
      <p className="eyebrow">ИНФОРМАЦИЯ</p>
      <h2>Условия и контакты</h2>
      <div className="notice">Продажи курсов пока не открыты. Оплата на сайте отключена. Ниже опубликованы сведения об исполнителе, предварительные условия приобретения курсов и информация об обработке данных.</div>
      <div id="seller">
        <h3>Контакты и реквизиты</h3>
        <p>Исполнитель: {seller.name}.</p>
        <p>Статус: самозанятый (плательщик налога на профессиональный доход).</p>
        <p>ИНН: {seller.inn}</p>
        <p>Электронная почта для вопросов и обращений: <a href={emailLink}>{seller.email}</a></p>
        <p>Телефон студии: <a href="tel:+79236658021">8 (923) 665-80-21</a></p>
        <p>Telegram: <a href={bot}>@ArtVisionAI_bot</a></p>
      </div>
      <details id="access">
        <summary>Получение доступа и оплата</summary>
        <p>Курсы представляют собой цифровые материалы для самостоятельного изучения и практики. После открытия продаж покупатель сможет выбрать программу, ознакомиться с её составом, ценой и окончательными условиями, затем оплатить её.</p>
        <p>Планируется разовая оплата в рублях через ЮKassa и автоматическая выдача доступа через Telegram-бота академии после подтверждения платежа. Подписка с регулярными списаниями не предусмотрена. Конкретный срок выдачи и формат доступа будут указаны до оплаты.</p>
        <p>Планируемый срок доступа к приобретённым материалам — бессрочный. При проблемах с получением материалов необходимо обратиться на электронную почту исполнителя. Бесплатный урок и 10 промптов доступны отдельно после проверки подписки на канал.</p>
      </details>
      <details id="offer">
        <summary>Публичная оферта — проект</summary>
        <p>Настоящий текст является проектом условий договора и не вступает в силу до открытия продаж. Оплатить курсы сейчас нельзя. Окончательная редакция будет доступна до оформления заказа.</p>
        <h3>1. Стороны и предмет договора</h3>
        <p>Исполнитель — {seller.name}, ИНН {seller.inn}, самозанятый. Покупатель — лицо, приобретающее доступ к выбранной программе ART VISION. Предмет договора — предоставление цифровых учебно-практических материалов для самостоятельного изучения в объёме выбранной программы.</p>
        <h3>2. Стоимость и заключение договора</h3>
        <p>Стоимость каждой программы указана в каталоге в российских рублях. После запуска договор предполагается заключать посредством оплаты заказа после ознакомления с окончательной офертой. Изменение цены не распространяется на ранее оплаченный заказ.</p>
        <h3>3. Передача материалов и доступ</h3>
        <p>Доступ предоставляется после подтверждения оплаты через Telegram-бота. Предусмотрен бессрочный доступ к приобретённым материалам без периодических платежей. Точный срок и способ выдачи, состав материалов и порядок восстановления доступа будут определены до начала продаж.</p>
        <h3>4. Использование материалов</h3>
        <p>Материалы предназначены для самостоятельного освоения навыков и выполнения практических заданий. Правила использования шаблонов, кода и иных материалов будут указаны в окончательных условиях с учётом прав их авторов. Конкретный заработок, трудоустройство и иные финансовые результаты не гарантируются.</p>
        <h3>5. Отказ от договора и возврат</h3>
        <p>Покупатель вправе направить заявление об отказе от договора или претензию по качеству и объёму материалов на электронную почту исполнителя. Порядок и размер возврата определяются обстоятельствами заказа и применимым законодательством. Права потребителя не ограничиваются условиями договора.</p>
        <h3>6. Обратная связь</h3>
        <p>Обращения по заказам и договору: <a href={emailLink}>{seller.email}</a>. Окончательные условия будут опубликованы до запуска оплаты.</p>
      </details>
      <details id="refunds">
        <summary>Отказ от покупки, возвраты и претензии</summary>
        <p>До открытия продаж платежи не принимаются. После запуска для обращения по возврату необходимо написать на <a href={emailLink}>{seller.email}</a> и указать данные, позволяющие найти заказ: номер заказа (при наличии), дату оплаты, курс и причину обращения. Не отправляйте пароли, коды подтверждения или полные реквизиты банковской карты.</p>
        <p>Если договор относится к оказанию услуг, потребитель вправе отказаться от него в любое время с оплатой фактически понесённых исполнителем расходов, связанных с исполнением этого договора. Требования при ненадлежащем качестве рассматриваются в соответствии с применимым законодательством. Сам факт предоставления доступа не означает автоматического отказа в возврате.</p>
        <p>Обоснованность и размер возврата определяются с учётом вида договора, фактического исполнения и закона. Возврат и ответы на претензии осуществляются в установленные законодательством сроки.</p>
      </details>
      <details id="privacy">
        <summary>Обработка персональных данных — информация и проект политики</summary>
        <p>Ответственное лицо: {seller.name}. Для обращений по персональным данным: <a href={emailLink}>{seller.email}</a>.</p>
        <h3>1. Какие данные обрабатываются</h3>
        <p>Калькулятор студии формирует черновик письма на вашем устройстве. При открытии черновика данные передаются почтовому приложению. Исполнитель получит заявку, только если вы отправите письмо. Не указывайте пароли или данные карт. Хостинг GitHub Pages может обрабатывать технические данные соединения в соответствии со своими правилами.</p>
        <p>При взаимодействии с Telegram-ботом академии используется идентификатор пользователя Telegram, сведения о прохождении проверки и статус подписки на канал. При обращении по электронной почте обработке могут подлежать адрес отправителя, имя, содержание сообщения и данные, которые он самостоятельно указывает.</p>
        <p>При добровольном согласии на аналитику сайт подключает Яндекс Метрику (счётчик 115258892) для статистики посещений, источников переходов и нажатий на ссылки связи и демо. Могут использоваться cookie и технические данные браузера. Вебвизор и карты кликов отключены в коде; текст заявок и контакты не передаются в пользовательских целях аналитики. Изменить выбор можно кнопкой «Настройки cookies». Подробнее: <a href="https://yandex.ru/legal/confidential/">политика конфиденциальности Яндекса</a>.</p>
        <h3>2. Цели обработки</h3>
        <p>Проверка доступа к бесплатным материалам, предоставление запрошенной информации, работа бота, обсуждение проекта, подготовка сметы и ответы на обращения. После подключения оплаты планируется обработка данных о заказе, его сумме, идентификаторе и статусе платежа для предоставления доступа, поддержки и исполнения предусмотренных законом обязанностей.</p>
        <h3>3. Основания и сроки</h3>
        <p>Обработка осуществляется при наличии соответствующего правового основания: для исполнения договора или действий по запросу пользователя до заключения договора, выполнения обязанности, установленной законом, либо на основании согласия, когда оно необходимо. Данные не должны храниться дольше, чем требуют цели обработки и предусмотренные законом сроки. Конкретные сроки, перечни операций и порядок удаления будут уточнены в окончательной политике.</p>
        <h3>4. Внешние сервисы и безопасность</h3>
        <p>В работе проекта используются GitHub Pages, Telegram и хостинг бота. Сервисы могут обрабатывать данные согласно собственным правилам. Платёжные данные планируется принимать на защищённой стороне платёжного сервиса ЮKassa, без передачи полных реквизитов карт нашему сайту или боту. Платежи сейчас не принимаются.</p>
        <p>До запуска продаж необходимо подтвердить местонахождение баз данных, условия работы внешних сервисов, меры защиты, основания передачи данных и выполнить применимые требования законодательства о персональных данных. Этот текст не является подтверждением выполнения этих требований.</p>
        <h3>5. Права пользователя</h3>
        <p>Пользователь вправе обратиться за информацией об обработке своих данных, потребовать уточнения, блокирования или удаления в предусмотренных законом случаях, отозвать согласие, если обработка на нём основана, и обжаловать действия оператора. Для обращения используйте <a href={emailLink}>{seller.email}</a>.</p>
        <p>Окончательная редакция политики будет опубликована после проверки фактической схемы обработки данных. С правилами внешних сервисов можно ознакомиться на сайтах <a href="https://docs.github.com/ru/site-policy/privacy-policies/github-general-privacy-statement">GitHub</a> и <a href="https://telegram.org/privacy">Telegram</a>.</p>
      </details>
    </section>
  );
}

function App() {
  const [selected, setSelected] = useState(null);
  return (
    <>
      <header>
        <a className="brand" href="#home">ART<span>VISION</span><small>STUDIO</small></a>
        <nav aria-label="Основная навигация"><a href="#studio">Услуги</a><a href="#portfolio">Портфолио</a><a href="#estimate">Расчёт стоимости</a><a href="#courses">Академия</a><a href="#details">Контакты</a></nav>
        <a href="tel:+79236658021" className="outline">8 (923) 665-80-21</a>
        <a className="outline" href="#estimate">Обсудить проект</a>
      </header>
      <main id="home">
        <section className="hero studio-hero">
          <div>
            <h1>Сайты и Telegram-боты <em>для бизнеса.</em></h1>
            <p className="lead">Создаём сайты, интернет-магазины, Telegram-ботов и приложения для iPhone и Android. Автоматизируем продажи, разрабатываем дизайн и занимаемся SEO и GEO-продвижением.</p>
            <div className="actions"><a className="primary" href="#studio">Рассчитать проект</a><a className="outline" href="#portfolio">Смотреть портфолио</a></div>
            <a className="studio-intro-link" href="/about/">ART VISION STUDIO — о студии и проектах →</a>
          </div>
          <div className="hero-prices" aria-label="Стартовые цены популярных услуг">
            <h2>Популярные услуги</h2>
            <div className="hero-price-list">
              {[0,2,5,4,geoIndex].map(i=><div key={i} className="hero-price"><span>{i===geoIndex?<a href="/services/seo-geo/">{offers[i][1]}</a>:offers[i][1]}</span><strong>{i===geoIndex?'':'от '}{money(offers[i][2])}</strong></div>)}
            </div>
            <a className="hero-catalogue-link" href="#studio">Все услуги и цены →</a>
          </div>
        </section>
        <Studio />
        <section id="courses">
          <p className="eyebrow">ART VISION | АКАДЕМИЯ НЕЙРОСЕТЕЙ</p><h2>Обучение и курсы</h2><p className="lead">Практические программы по нейросетям, дизайну, Telegram-ботам и автоматизации.</p><p className="muted">Курсы готовятся к запуску; оплата пока недоступна.</p>
          <div className="grid">
            {courses.map((c, i) => <article key={c[0]} className={i === 4 ? 'pro' : ''}>
              <div className="number">{c[0]} / {i === 4 ? 'ПОЛНЫЙ ПАКЕТ' : 'КУРС'}</div><h3>{c[1]}</h3><p>{c[3]}</p>
              <ul>{c[4].map(x => <li key={x}>{x}</li>)}</ul>
              {i === 4 && <p className="saving">Вместо {money(total)} · экономия {money(saving)}</p>}
              <div className="bottom"><strong>{money(c[2])}</strong><button onClick={() => setSelected(c)}>Подробнее</button></div>
            </article>)}
          </div>
        </section>
        <section id="about" className="about">
          <div><h2>Первый шаг — без оплаты</h2><p>Бесплатный урок и 10 готовых промптов доступны через бота академии после проверки подписки на канал.</p><a className="primary" href={freeBot}>Открыть Telegram ↗</a></div>
          <div className="big">10<span>готовых промптов</span></div>
        </section>
        <LegalSection />
      </main>
      <footer>© 2026 ART VISION STUDIO · <a href={emailLink}>{seller.email}</a> · <a href="tel:+79236658021">8 (923) 665-80-21</a> · <a href="/services/">Услуги и цены — текстовая версия</a></footer>
      {selected && <div className="overlay" onClick={() => setSelected(null)}>
        <section role="dialog" aria-modal="true" aria-label={selected[1]} className="modal" onClick={e => e.stopPropagation()}>
          <button className="close" aria-label="Закрыть" onClick={() => setSelected(null)}>×</button>
          <p className="eyebrow">ПРОГРАММА / {selected[0]}</p><h2>{selected[1]}</h2><p>{selected[3]}</p>
          <ul>{selected[4].map(x => <li key={x}>{x}</li>)}</ul><h3>{money(selected[2])}</h3>
          <p>Продажи пока не открыты. Следите за запуском в Telegram.</p><a className="primary" href={bot}>Перейти в бот</a>
        </section>
      </div>}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
