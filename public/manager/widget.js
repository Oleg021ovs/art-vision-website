import {settings} from './config.js';
import {blank,greeting,answer,briefBody,mailDraft,norm,classify,isSensitive,validContact} from './engine.js';
const moduleURL=new URL('.',import.meta.url);
const $=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const icon=(name)=>{const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('viewBox','0 0 24 24');n.setAttribute('fill','none');n.setAttribute('stroke','currentColor');n.setAttribute('stroke-width','1.8');n.setAttribute('stroke-linecap','round');n.setAttribute('stroke-linejoin','round');const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d',name==='send'?'M22 2 7 17m15-15-6.5 20-4.1-9.4L2 8.5 22 2Z':'M20.5 11.5a8.6 8.6 0 0 1-8.8 8.4c-1.6 0-3-.3-4.4-1l-4.4 1.4 1.6-4.3a8 8 0 0 1-1.6-4.5 8.6 8.6 0 0 1 8.8-8.4 8.6 8.6 0 0 1 8.8 8.4ZM7.5 11.6h.1m4.2 0h.1m4.2 0h.1');n.append(p);return n};
function button(txt,cls='chip'){const b=$('button',cls,txt);b.type='button';return b}
function validLink(href){if(typeof href!=='string')return false;if(href.startsWith('/')&&!href.startsWith('//')&&!href.includes('\\'))return true;return /^tel:\+79236658021$|^mailto:info@artvisionai\.ru$|^https:\/\/t\.me\/ArtVisionAI_bot(?:\?start=free)?$/.test(href);}
function configuredBase(){try{if(!settings.apiBase)return '';let url=new URL(settings.apiBase);if(url.protocol==='https:'||(['localhost','127.0.0.1'].includes(url.hostname)&&location.hostname===url.hostname&&url.protocol==='http:'))return url.origin;}catch{}return '';}
const API=configuredBase();
async function request(path,data,ms=16500){const c=new AbortController();const timeout=setTimeout(()=>c.abort(),ms);try{const r=await fetch(API+path,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:c.signal});if(!r.ok)throw Error('http '+r.status);return await r.json();}finally{clearTimeout(timeout)}}
const initialCatalog=fetch(new URL('catalog.json',moduleURL),{credentials:'same-origin',cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).catch(()=>null);
function lowerRiskQuestion(t){return !isSensitive(t)&&!/@|\b\+?\d[\d ()-]{6,}|https?:\/\/|паспорт|снилс/i.test(t);}
function mount(){
 if(document.querySelector('av-client-manager'))return;
 const host=document.createElement('av-client-manager');
 const shadow=host.attachShadow({mode:'open'});
 const css=$('link');css.rel='stylesheet';css.href=new URL('widget.css',moduleURL).href;shadow.append(css);
 const launch=button('','launcher');launch.setAttribute('aria-label','Открыть виртуального менеджера ART VISION');launch.setAttribute('aria-expanded','false');
 const lOrb=$('span','orb');lOrb.append(icon('chat'));const lbl=$('span','','Менеджер студии');lbl.append($('small','','Ответы и расчёт заявки'));launch.append(lOrb,lbl);
 const panel=$('section','panel');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Виртуальный менеджер ART VISION STUDIO');
 const head=$('div','head');const headOrb=$('span','orb');headOrb.append(icon('chat'));
 const headTitle=$('div','head-title');headTitle.append($('strong','','ART VISION · Менеджер'));
 const status=$('small');status.append($('span','dot'),document.createTextNode('Помощник по каталогу'));headTitle.append(status);
 const close=button('×','icon');close.setAttribute('aria-label','Закрыть чат');head.append(headOrb,headTitle,close);
 const feed=$('div','feed');feed.setAttribute('role','log');feed.setAttribute('aria-live','polite');feed.setAttribute('aria-relevant','additions');
 const tools=$('div','tools');const reset=button('Очистить чат','');const modeLabel=$('label');const opt=$('input');opt.type='checkbox';opt.setAttribute('aria-label','Разрешить отправку неперсонального вопроса на сервер классификации');modeLabel.append(opt,document.createTextNode('ИИ: разрешить обработку вопроса на сервере'));modeLabel.hidden=!API;tools.append(reset,modeLabel);
 const form=$('form','composer'),input=$('input');input.type='text';input.placeholder='Напишите вопрос…';input.maxLength=600;input.setAttribute('aria-label','Ваш вопрос');input.autocomplete='off';const send=$('button');send.type='submit';send.setAttribute('aria-label','Отправить вопрос');send.append(icon('send'));form.append(input,send);
 const foot=$('div','foot','Чат не хранит данные в браузере после перезагрузки. ');const policy=$('a','','Политика данных');policy.href=settings.policyUrl;foot.append(policy);
 panel.append(head,feed,tools,form,foot);shadow.append(launch,panel);document.body.append(host);
 // Preserve the existing analytics consent controls on mobile, without changing their state.
 function fit(){if(innerWidth>600){host.style.removeProperty('bottom');return;}let offset=60;for(const child of document.body.children){if(child===host||!child.shadowRoot)continue;const section=child.shadowRoot.querySelector('section[aria-label="Настройки аналитики"]');if(section&&!section.hidden){const r=section.getBoundingClientRect();offset=Math.max(offset,Math.ceil(innerHeight-r.top)+8);}}if(!panel.hidden&&offset>60){host.style.bottom=offset+'px';panel.style.maxHeight='max(240px,calc(100dvh - '+(offset+12)+'px))';}else{host.style.bottom=offset+'px';panel.style.removeProperty('max-height');}}
 let lastFit=0;const ticker=()=>{if(Date.now()-lastFit>50){lastFit=Date.now();fit()}};window.addEventListener('resize',ticker,{passive:true});document.addEventListener('click',()=>setTimeout(ticker,60),{passive:true});setTimeout(fit,150);
 let catalog=null,state=blank(),busy=false,started=false,requestId=null,activeControls=null;
 function scroll(){requestAnimationFrame(()=>feed.scrollTop=feed.scrollHeight)}
 function bubble(txt,kind='bot'){const el=$('div','bubble '+kind,txt);feed.append(el);scroll();return el;}
 function controls(reply){if(activeControls)activeControls.remove();activeControls=$('div','control-wrap');if(reply.links?.length){const cont=$('div','links');for(const l of reply.links){if(!validLink(l.href))continue;const a=$('a','',l.label);a.href=l.href;cont.append(a);}activeControls.append(cont);}
  if(reply.choices?.length){const ch=$('div','choices');for(const [title,msg] of reply.choices){const b=button(title);b.addEventListener('click',()=>submit(msg,title));ch.append(b);}activeControls.append(ch);}
  if(reply.review)activeControls.append(review());
  feed.append(activeControls);scroll();
 }
 function review(){
  const box=$('div','review'),heading=$('strong','','Ваша заявка');box.append(heading);const dl=$('dl');
  const service=catalog.services.filter(x=>state.selected.includes(x.id)).map(x=>x.name).join(', ')||'Подбор услуги';
  for(const [key,label,value] of [['service','Услуга',service],['task','Задача',state.fields.task],['budget','Бюджет',state.fields.budget||'На обсуждении'],['deadline','Срок',state.fields.deadline||'На обсуждении'],['contact','Контакт',state.fields.contact]]){
   const dt=$('dt','',label),eb=button('Изменить','edit');eb.addEventListener('click',()=>submit('/edit:'+key,'Изменить: '+label));dt.append(eb);const dd=$('dd','',value||'Не указано');dl.append(dt,dd);
  }box.append(dl);
  if(API&&settings.allowLeadSubmit===true){
    const c=$('input');c.type='checkbox';const cl=$('label');cl.append(c,document.createTextNode('Согласен передать эти данные ART VISION STUDIO для ответа на заявку.'));box.append(cl);
    const sb=button('Передать заявку менеджеру','primary');sb.disabled=true;c.addEventListener('change',()=>sb.disabled=!c.checked);sb.addEventListener('click',async()=>{if(!c.checked||busy)return;busy=true;sb.disabled=true;const snapshot=structuredClone(state);if(!requestId)requestId=crypto.randomUUID();try{const v=await request('/api/lead',{request_id:requestId,services:snapshot.selected,fields:snapshot.fields,consent:true},10000);if(!v.ok||typeof v.id!=='string')throw Error('invalid receipt');bubble('Заявка зарегистрирована: '+v.id+'. Специалист сможет её обработать. Это не подтверждённая запись или смета.','notice');activeControls?.remove();state=blank();requestId=null;controls({choices:[['Новый вопрос','/reset']]});}catch{bubble('Не удалось подтвердить регистрацию. Повторите той же кнопкой: заявка с тем же идентификатором не дублируется.','notice');sb.disabled=false;}finally{busy=false}});box.append(sb);
  }
  const link=$('a','primary','Открыть черновик письма');link.href=mailDraft(state,catalog);box.append(link);
  const copy=button('Скопировать заявку','secondary');copy.addEventListener('click',async()=>{const text=briefBody(state,catalog);try{await navigator.clipboard.writeText(text);bubble('Заявка скопирована. Отправьте её самостоятельно на '+catalog.email+'.','notice');}catch{const area=$('textarea');area.value=text;area.readOnly=true;area.style.width='100%';area.setAttribute('aria-label','Текст заявки для копирования');box.append(area);area.focus();area.select();}});box.append(copy);
  box.append($('p','','Письмо не отправляется автоматически. До получения заявки студией возможен только черновик.'));const cancel=button('Отменить / очистить','secondary');cancel.addEventListener('click',()=>submit('/cancel','Отменить'));box.append(cancel);return box;
 }
 async function submit(raw,display){if(busy)return;const t=String(raw||'').trim();if(!t)return;if(!catalog){bubble('Не удалось загрузить каталог. Напишите на info@artvisionai.ru.','notice');return;}
  if(activeControls){activeControls.remove();activeControls=null;}input.value='';bubble(display||(isSensitive(t)?'Сообщение скрыто: возможные секретные данные':t),'user');
  const local=classify(t,catalog);let ids=[];busy=true;input.disabled=send.disabled=true;
  try{if(API&&opt.checked&&state.phase==='chat'&&local.confidence==='none'&&lowerRiskQuestion(t)&&!t.startsWith('/')){try{const pending=bubble('Уточняю подходящую услугу…','notice');let res;try{res=await request('/api/classify',{question:t,consent:true});}finally{pending.remove();}if(res.mode==='llm'){ids=Array.isArray(res.ids)?res.ids:[];status.replaceChildren($('span','dot'),document.createTextNode('ИИ-классификация подключена'));}}catch{status.replaceChildren($('span','dot'),document.createTextNode('Каталог · резервный режим'));}}
   if(/^\/edit:/.test(t))requestId=null;
   const result=answer(state,t,catalog,ids);state=result.state;if(state.phase==='chat')requestId=null;
   if(result.reply.text)bubble(result.reply.text);controls(result.reply);
  }finally{busy=false;input.disabled=send.disabled=false;input.focus();}
 }
 form.addEventListener('submit',e=>{e.preventDefault();submit(input.value)});
 reset.addEventListener('click',()=>{if(busy)return;state=blank();requestId=null;opt.checked=false;feed.replaceChildren();activeControls=null;const g=greeting();bubble(g.text);controls(g)});
 async function open(){panel.hidden=false;launch.hidden=true;launch.setAttribute('aria-expanded','true');fit();if(!started){started=true;bubble('Загружаю каталог услуг…','notice');try{catalog=await initialCatalog;if(!catalog)throw Error('catalog');feed.replaceChildren();const g=greeting();bubble(g.text);controls(g);}catch{feed.replaceChildren();bubble('Каталог временно недоступен. Связаться со студией можно по телефону 8 (923) 665-80-21 или email info@artvisionai.ru.','notice');}}input.focus();}
 function hide(){panel.hidden=true;launch.hidden=false;launch.setAttribute('aria-expanded','false');fit();launch.focus();}
 launch.addEventListener('click',open);close.addEventListener('click',hide);shadow.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();hide()}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
