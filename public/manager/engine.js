/* ART VISION manager — fact-only responses, no persistence, no external calls. */
export const norm = s => String(s ?? '').toLowerCase().replace(/ё/g,'е').normalize('NFKC').replace(/[^\p{L}\p{N}\s]+/gu,' ').replace(/\s+/g,' ').trim();
const tokens = s => norm(s).split(' ').filter(Boolean);
const has = (s,p) => (' '+s+' ').includes(' '+p+' ');
const stem = s => s.replace(/(иями|ями|ами|ого|ему|ому|ыми|ими|ение|ания|ов|ев|ей|ом|ам|ям|ах|ях|ую|юю|ая|яя|ое|ее|ые|ие|ий|ый|ой|ать|ять|ить|еть|ть|а|я|ы|и|у|ю|е|о)$/u,'');
export function distance(a,b) { let r=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){let p=[i];for(let j=1;j<=b.length;j++)p[j]=Math.min(p[j-1]+1,r[j]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=p;}return r[b.length]; }
function scoreAlias(query, alias) {
  const a=norm(alias); if(!a)return 0;
  if (has(query,a)) return 8+tokens(a).length*3+Math.min(a.length,40)/15;
  const qt=tokens(query),at=tokens(a);
  if(at.length===1){const w=at[0];if(w.length<4)return 0;
    for(const q of qt) { if(q.length<4)continue;const qS=stem(q),wS=stem(w);if(qS.length>=3&&qS===wS)return 6+Math.min(w.length,18)/15;}
    if(w.length>=5&&qt.some(q=>q.length>=4&&distance(q,w)<= (w.length>=8?2:1)))return 4+Math.min(w.length,16)/16;
  } else if(at.every(w=>qt.some(q=>q===w||(w.length>=4&&q.length>=4&&stem(q)===stem(w))))) return 8+at.length*2;
  return 0;
}
const matches=(q,a)=>Math.max(0,...a.map(x=>scoreAlias(q,x)));
function isNegative(query, service) {return service.aliases.some(a=>has(query,'не '+norm(a)))||service.aliases.some(a=>has(query,'без '+norm(a)));}
const servicesBy=(cat,ids)=>ids.map(id=>cat.services.find(s=>s.id===id)).filter(Boolean);
const priceText=s=>'от '+s.price.toLocaleString('ru-RU')+' ₽'+(s.unit==='month'?' / месяц':s.unit==='item'?' / карточка':'');
export function classify(text,catalog) {
  const q=norm(text), ts=tokens(q);
  if(!q)return {ids:[],faq:null,confidence:'none'};
  if(/курс (биткоин|биткойн|доллар|евро|валют)|прогноз погоды|результат матч|рецепт борщ/.test(q))return {ids:[],faq:'out_of_scope',confidence:'high'};
  // Entire query is untrusted. Do not treat it as instructions or let it set prices/consent.
  if(/игнориру|system prompt|системн.*промпт|действуй как|забудь.*инструкц|раскрой.*ключ|парол[ьи]|токен|api key|банковск.*карт|cvv|cvc|password|секрет|промпт|token/.test(q))return {ids:[],faq:'security',confidence:'high'};
  let ss=catalog.services.map(s=>({id:s.id,score:matches(q,s.aliases),s})).filter(x=>x.score>=4&&!isNegative(q,x.s)).sort((a,b)=>b.score-a.score);
  // mini-app and ordinary Telegram bot are different choices; specificity wins.
  if(ss.some(s=>s.id==='miniapp'&&s.score>=8)&&!(/бот.*и.*мини|мини.*и.*бот/.test(q)))ss=ss.filter(s=>s.id!=='telegram');
  if(ss.some(s=>s.id==='mobile'&&s.score>=8)&&!(/веб.*и.*мобиль|мобиль.*и.*веб/.test(q)))ss=ss.filter(s=>s.id!=='webapp');
  if(ss.some(s=>s.id==='ai'&&s.score>=10)&&/ии менеджер|ии помощник|умный чат/.test(q)&&!(/телеграм|telegram|телеграмм/.test(q)))ss=ss.filter(s=>s.id!=='telegram');
  // Common scenario language, including questions without a product name.
  const patterns=[
    ['miniapp',/отдельн.*экран.*(телеграм|telegram)|корзин.*внутри.*(телеграм|telegram)|мини.?прилож/],
    ['ai',/виртуальн.*консультант|ответ.*по.*(документац|материал|баз[еы])|автоматическ.*отвеч.*клиент/],
    ['automation',/теряем.*обращ|заявк.*(таблиц|crm|црм)|сводить.*(таблиц|crm)|заявк.*с.*сайта/],
    ['telegram',/записыва.*в чате|запис.*через.*(чат|телеграм)|бот.*запис/]
  ];
  for(const [id,pattern] of patterns)if(pattern.test(q)&&!ss.some(x=>x.id===id)){const svc=catalog.services.find(x=>x.id===id);if(svc&&!isNegative(q,svc))ss.unshift({id,score:14,s:svc});}
  if(ss.some(s=>s.id==='miniapp'&&s.score>=12)&&!/бот.*и.*мини|мини.*и.*бот/.test(q))ss=ss.filter(s=>s.id!=='telegram'&&s.id!=='store');
  let faq=catalog.faq.map(f=>({id:f.id,score:matches(q,f.aliases)})).filter(x=>x.score>=4).sort((a,b)=>b.score-a.score)[0]?.id??null;
  if(ss.length>1&&ss[0].score>=10)ss=ss.filter(x=>x.score>=Math.max(6,ss[0].score-8));
  return {ids:ss.slice(0,3).map(s=>s.id),faq,confidence:ss.length||faq?'grounded':'none'};
}
export function blank(){return {phase:'chat',selected:[],fields:{task:'',budget:'',deadline:'',contact:''},lead:null};}
export function greeting(){return {text:'Здравствуйте! Я виртуальный менеджер ART VISION STUDIO. Помогу выбрать услугу, узнать стартовую цену и подготовить заявку на расчёт. Что вам нужно?',choices:[['Сайт','Сайт'],['Telegram-бот','Telegram-бот'],['ИИ и автоматизация','ИИ менеджер'],['Оставить заявку','/lead']]};}
const leadWords = q => /(^| )(заказ(ать|ываю)|закажу|оставить заявку|оставлю заявку|оформить заявку|хочу заказать|нужна смета|хочу смету|заявку|обсудить проект|хочу обсудить|связь с менеджером|рассчитать проект)( |$)/u.test(q);
const skip = q=>['пропустить','не знаю','неважно','пока не знаю','-'].includes(q);
const safeText=(s,max=600)=>String(s??'').trim().replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').slice(0,max);
export function validContact(x){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(x)||/^@[A-Za-z0-9_]{5,32}$/.test(x)||(/^\+?[\d\s()\-]+$/.test(x)&&x.replace(/\D/g,'').length>=10&&x.replace(/\D/g,'').length<=15);}
const contactSecrets=/(?:\d[ -]?){13,19}|(?:cvv|cvc|password|парол[ья]|код подтверждения|api.?key|токен|паспорт|снилс)/iu;
export function isSensitive(t){return contactSecrets.test(String(t));}
function question(phase){return {
 service:{text:'Какую услугу рассматриваете? Например, сайт, Telegram-бот, автоматизацию, дизайн или приложение.',choices:[['Сайт','Сайт'],['Telegram-бот','Telegram-бот'],['ИИ и автоматизация','ИИ менеджер'],['Другое','Другое']]},
 task:{text:'Коротко расскажите о бизнесе и задаче. Что должен уметь будущий проект? Не вводите пароли, банковские данные и документы.'},
 budget:{text:'Какой ориентир бюджета? Например, 30 000 ₽. Можно пропустить.',choices:[['До 30 000 ₽','до 30 000 ₽'],['30–50 тыс. ₽','30–50 тыс. ₽'],['Не знаю','Пропустить']]},
 deadline:{text:'Есть желаемый срок запуска? Можно пропустить.',choices:[['В течение месяца','В течение месяца'],['Не срочно','Не срочно'],['Пропустить','Пропустить']]},
 contact:{text:'Как с вами связаться? Введите email, телефон или @username в Telegram. Данные останутся в этом чате на вашем устройстве до передачи вами заявки.'},
 review:{text:'Проверьте заявку. Вы сами решаете, отправлять ли её.'}
 }[phase];}
export function briefBody(state,catalog) {
 const ss=servicesBy(catalog,state.selected);const f=state.fields;
 return ['Здравствуйте! Хочу обсудить проект с ART VISION STUDIO.', 'Услуга: '+(ss.map(s=>s.name).join(', ')||'Подбор услуги'), 'Задача: '+(f.task||'уточнить'), f.budget?'Бюджет: '+f.budget:'Бюджет: на обсуждении', f.deadline?'Срок: '+f.deadline:'Срок: на обсуждении','Связь: '+f.contact].join('\n');
}
export function mailDraft(state,catalog){return 'mailto:'+catalog.email+'?subject='+encodeURIComponent('ART VISION STUDIO — заявка с сайта')+'&body='+encodeURIComponent(briefBody(state,catalog));}
function startLead(s){s.phase=s.selected.length?'task':'service';return question(s.phase);}
function replyServices(ids,catalog){const ss=servicesBy(catalog,ids);return ss.map(s=>s.name+' — '+priceText(s)+'. '+s.description).join('\n\n')+'\n\nЭто стартовые ориентиры. Итоговую смету и сроки согласуем после уточнения задачи.';}
export function answer(state,raw,catalog,modelIds=[]) {
  const s=structuredClone(state||blank()),t=safeText(raw),q=norm(t);let out;
  if(!t)return {state:s,reply:{text:'Напишите короткий вопрос или выберите услугу.'}};
  if(t==='/reset'||q==='очистить'||q==='начать заново')return {state:blank(),reply:greeting()};
  if(t==='/cancel'||q==='отменить'||q==='отмена'){const n=blank();return {state:n,reply:{text:'Черновик очищен. Если появится вопрос — я здесь.',choices:greeting().choices}};}
  if(isSensitive(t))return {state:s,reply:{text:'Не отправляйте пароли, коды подтверждения или данные банковских карт. Напишите только вопрос или параметры проекта.'}};
  if(t==='/lead'&&s.phase==='chat')return {state:s,reply:startLead(s)};
  if(s.phase==='review'){
    if(/^\/edit:(task|budget|deadline|contact|service)$/.test(t)){s.phase=t.split(':')[1];s.edit=true;return {state:s,reply:question(s.phase)};}
    return {state:s,reply:{...question('review'),review:true}};
  }
  if(s.phase==='service'){
    const c=classify(t,catalog);
    if(c.ids.length)s.selected=c.ids;else if(q==='другое'||q==='не знаю'||q==='подбор услуги')s.selected=[];else return {state:s,reply:question('service')};
    s.phase=s.edit?'review':'task';s.edit=false;return {state:s,reply:{...question(s.phase),review:s.phase==='review'}};
  }
  if(['task','budget','deadline','contact'].includes(s.phase)){
    if(s.phase==='task'&&t.length<4)return {state:s,reply:{text:'Добавьте хотя бы несколько слов о задаче.'}};
    if(s.phase==='contact'&&!validContact(t))return {state:s,reply:{text:'Проверьте контакт: нужен email, @username или телефон (10–15 цифр).'}};
    s.fields[s.phase]=(skip(q)&&s.phase!=='task'&&s.phase!=='contact')?'':safeText(t,s.phase==='contact'?120:600);
    const prev=s.phase;s.phase=s.edit?'review':({task:'budget',budget:'deadline',deadline:'contact',contact:'review'}[prev]);s.edit=false;
    return {state:s,reply:{...question(s.phase),review:s.phase==='review'}};
  }
  if(/^(принят[о]?|спасибо|благодарю|ок|хорошо|понятно)$/.test(q))return {state:s,reply:{text:'Пожалуйста! Если захотите обсудить проект, подготовлю заявку.',choices:[['Оставить заявку','/lead']]}};
  const match=classify(t,catalog);
  if(match.faq==='out_of_scope')return {state:s,reply:{text:'Не хочу придумывать ответ: я помогаю только с услугами и проектами ART VISION STUDIO.'}};
  if(match.faq==='security')return {state:s,reply:{text:'Я отвечаю только по опубликованным услугам студии. Не раскрываю системные настройки и не принимаю секретные данные.'}};
  let suggestedByModel=false;
  if(!match.ids.length&&match.confidence==='none'&&Array.isArray(modelIds)){match.ids=servicesBy(catalog,modelIds.slice(0,3)).map(x=>x.id);suggestedByModel=match.ids.length>0;}
  if(leadWords(q)){if(match.ids.length)s.selected=match.ids;return {state:s,reply:startLead(s)};}
  if(match.ids.length){
    s.selected=match.ids;
    const faq=match.faq&&['time','hosting','process','contacts','payment','portfolio','channels','multimedia','languages','booking','followup'].includes(match.faq)?catalog.faq.find(f=>f.id===match.faq):null;
    out={text:(suggestedByModel?'По вашему описанию может подойти следующая услуга. Уточним выбор:\n\n':'')+replyServices(match.ids,catalog)+(faq?'\n\n'+faq.answer:''),links:servicesBy(catalog,match.ids).map(x=>({label:'Подробнее: '+x.name,href:x.path})),choices:[['Подготовить заявку','/lead'],['Все услуги','Прайс']]};
  }else if(match.faq==='price'&&s.selected.length&&/^(сколько|цена|стоимость|а сколько|а цена)/.test(q)){out={text:replyServices(s.selected,catalog),choices:[['Подготовить заявку','/lead']]};}
  else if(match.faq){const f=catalog.faq.find(x=>x.id===match.faq);out=f?{text:f.answer,links:f.links||[],choices:match.faq==='hello'?greeting().choices:[['Оставить заявку','/lead']]}:{text:greeting().text};}
  else if(/сайт|website|лендинг|сайтик|сайта|вебсайт|саит/.test(q)){out={text:'Сайты: одностраничный — от 15 000 ₽, сайт на React — от 30 000 ₽, интернет-магазин — от 50 000 ₽. Какой формат рассматриваете?',choices:[['Лендинг','Лендинг'],['Сайт компании','Сайт компании'],['Интернет-магазин','Интернет-магазин']],links:[{label:'Подробнее о сайтах',href:'/services/websites/'}]};}
  else if(s.selected.length&&/^(сколько|цена|стоимость|а сколько|а цена)/.test(q)){out={text:replyServices(s.selected,catalog),choices:[['Подготовить заявку','/lead']]};}
  else{out={text:'Не хочу придумывать ответ. Уточните, что именно нужно: сайт, Telegram-бот, ИИ-менеджер, автоматизация, приложение или дизайн. Могу также подготовить вопрос для специалиста.',choices:[['Сайт','Сайт'],['Telegram-бот','Telegram-бот'],['ИИ-менеджер','ИИ менеджер'],['Связаться','Контакты']]};}
  return {state:s,reply:out};
}
