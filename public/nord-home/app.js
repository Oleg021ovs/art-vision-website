'use strict';
const $=s=>document.querySelector(s), dialog=$('dialog');
const paths={
 menu:'M2 5h20M2 12h20M2 19h20',bag:'M4 7h16l1 15H3L4 7ZM8 9V6a4 4 0 0 1 8 0v3',heart:'M12 21 3.5 12.5C-2 6 6 0 10.5 4.7L12 6.2l1.5-1.5C18 0 26 6 20.5 12.5Z',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2.2 5.3L22 22',x:'M5 5l14 14M19 5 5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',arrow:'M1 12h29M24 6l6 6-6 6'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 '+(k==='arrow'?32:24)+' 24"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const initial=[
 ['Диван Oslo',119900,'Диваны','Молочное букле','218 × 95 × 77'],
 ['Кресло Terra',54900,'Кресла','Терракотовый бархат','95 × 89 × 76'],
 ['Журнальный стол Rune',34900,'Столы','Шпон ореха','92 × 92 × 38'],
 ['Диван Moss',98900,'Диваны','Оливковая рогожка','214 × 90 × 84'],
 ['Кресло Finn',47900,'Кресла','Молочное букле, массив ореха','74 × 80 × 85'],
 ['Обеденный стол Arne',72900,'Столы','Массив дуба','180 × 90 × 76']
].map(([name,price,cat,material,size],i)=>({id:i+1,name,price,cat,material,size}));
let db={items:initial,cart:{},likes:[],orders:[]},persist=true;
try{db=JSON.parse(localStorage.getItem('nord-home-1'))||db}catch{persist=false}
const save=()=>{try{localStorage.setItem('nord-home-1',JSON.stringify(db))}catch{persist=false}render()};
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const money=n=>n.toLocaleString('ru-RU')+' ₽', get=id=>db.items.find(p=>p.id===id);
const img=p=>'<img alt="'+escapeText(p.name)+'" src="/nord-home/assets/'+p.id+'-italia.webp">';
const list=()=>db.items.filter(p=>db.cart[p.id]);
const total=()=>list().reduce((s,p)=>s+p.price*db.cart[p.id],0);
const btn=(a,t,c='',id='')=>`<button data-act="${a}" data-id="${id}" class="${c}">${t}</button>`;
const ib=(a,i,label,id='',c='')=>`<button data-act="${a}" data-id="${id}" aria-label="${label}" class="${c}">${icon(i)}</button>`;
const likeBtn=id=>ib('like','heart',db.likes.includes(id)?'Убрать из избранного':'В избранное',id,db.likes.includes(id)?'liked':'');
let category='Все',favorites=false;
function render(){
 $('#count').textContent=Object.values(db.cart).reduce((a,b)=>a+b,0);
 $('[data-act=likes]').classList.toggle('liked',!!db.likes.length);
 $('.hot').setAttribute('aria-label','Посмотреть '+get(1).name);
 $('#catalog h2').textContent=favorites?'Избранное':'Каталог';
 $('#filters').innerHTML=favorites?btn('browse','Весь каталог'):['Все','Диваны','Кресла','Столы'].map(c=>btn('filter',c,c===category?'active':'')).join('');
 const q=$('#query').value.trim().toLowerCase();
 const found=db.items.filter(p=>(!favorites||db.likes.includes(p.id))&&(category==='Все'||category===p.cat)&&[p.name,p.material,p.cat].join(' ').toLowerCase().includes(q));
 $('#products').innerHTML=found.map(p=>`<article>
 <button class="product" data-act="detail" data-id="${p.id}"><span class="photo">${img(p)}</span><strong>${escapeText(p.name)}</strong><span class="price">${money(p.price)}</span></button>
 <div class="heart">${likeBtn(p.id)}</div>${ib('add','plus','Добавить в корзину',p.id,'add')}</article>`).join('')||`<div class="empty">${favorites?'В избранном пока пусто':'Ничего не найдено'}${btn('browse','Показать весь каталог','link')}</div>`;
}
function show(title,html){
 dialog.innerHTML=`<div class="top"><h2 id="dialogTitle">${escapeText(title)}</h2>${ib('close','x','Закрыть')}</div><div class="panel">${html}</div>`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function detail(p){
 show(p.name,`${img(p)}<div class="row"><h3>${money(p.price)}</h3>${likeBtn(p.id)}</div>
 <div class="row line"><span>Материал</span><div>${escapeText(p.material)}</div></div>
 <div class="row line"><span>Ш × Г × В</span><div>${escapeText(p.size)} см</div></div>
 ${btn('add','В корзину','cta',p.id)}`);
}
function cart(){
 show('Корзина',list().length?list().map(p=>`<div class="row line">${img(p)}<div class="grow"><b>${escapeText(p.name)}</b><p>${money(p.price*db.cart[p.id])}</p><div class="qty">${ib('minus','minus','Уменьшить',p.id)}${db.cart[p.id]}${ib('more','plus','Увеличить',p.id)}</div></div>${ib('remove','x','Удалить',p.id)}</div>`).join('')+`
 <div class="row"><h3>Итого</h3><h3>${money(total())}</h3></div>${btn('checkout','Оформить тестовый заказ','cta')}${btn('close','Продолжить покупки','link')}`:
 '<div class="empty">Корзина пока пуста'+btn('browse','В каталог','cta')+'</div>');
}
const notice=()=>'<p class="note">Деморежим. Нет оплаты, отправки данных и реальной доставки. '+(persist?'Изменения сохраняются только в этом браузере.':'Хранилище браузера недоступно. После перезагрузки изменения исчезнут.')+'</p>';
function checkout(){
 show('Оформление',notice()+`<form id="checkout"><label>Вымышленное имя<input name="alias" maxlength="40" autocomplete="off" required pattern=".*\\S.*" value="Покупатель"></label><label>Получение<select name="method"><option>Самовывоз</option><option>Курьером</option></select></label>
 ${list().map(p=>`<div class="row"><div>${escapeText(p.name)} × ${db.cart[p.id]}</div><span>${money(p.price*db.cart[p.id])}</span></div>`).join('')}
 <div class="row"><b>Доставка</b>Бесплатно</div><div class="row"><h3>Итого</h3><h3>${money(total())}</h3></div>
 <button class="cta">Подтвердить тестовый заказ</button></form>${btn('cart','Вернуться в корзину','link')}`);
}
const statuses=['Новый','В работе','Завершён','Отменён'];
function admin(orders=false){
 const tabs='<div class="adminnav">'+btn('admin','Товары',orders?'':'active')+btn('orders','Заказы ('+db.orders.length+')',orders?'active':'')+'</div>';
 show('Демо-админка',notice()+tabs+(orders?db.orders.map(o=>`<div class="order line"><b>№ ${o.id} · ${money(o.sum)}</b><p>${escapeText(o.alias)} · ${escapeText(o.method)}</p>
 <small>${escapeText(o.items)}</small><label>Статус<select data-order="${o.id}">${statuses.map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></label></div>`).join('')||'<p>Пока нет тестовых заказов.</p>':
 db.items.map(p=>`<div class="row line">${img(p)}<div class="grow"><b>${escapeText(p.name)}</b><p>${money(p.price)}</p></div>${btn('edit','Изменить','link',p.id)}</div>`).join('')));
}
function edit(p){
 show('Товар № '+p.id,`<form id="edit" data-id="${p.id}">${[['name','Название'],['price','Цена, ₽'],['material','Материал'],['size','Размеры, см']].map(([key,title])=>`<label>${title}<input required name="${key}" value="${escapeText(p[key])}" ${key==='price'?'type="number" min="1" max="9999999"':'maxlength="48" pattern=".*\\S.*"'}></label>`).join('')}<button class="cta">Сохранить</button></form>${btn('admin','Отмена','link')}`);
}
dialog.addEventListener('change',e=>{
 if(e.target.dataset.order){
 db.orders.find(o=>o.id===Number(e.target.dataset.order)).status=e.target.value;save();
 }
});
dialog.addEventListener('submit',e=>{
 e.preventDefault();
 const form=e.target,fields=Object.fromEntries(new FormData(form));
 if(form.id==='edit'){
 Object.assign(get(Number(form.dataset.id)),fields,{price:Number(fields.price)});save();admin();
 }else if(form.id==='checkout'&&list().length){
 const id=1001+db.orders.length;
 db.orders.unshift({...fields,id,status:statuses[0],sum:total(),items:list().map(p=>p.name+' × '+db.cart[p.id]).join(', ')});
 db.cart={};save();
 show('Заказ № '+id,'<h3>Тестовый заказ создан</h3>'+notice()+btn('orders','Посмотреть заказы','cta')+btn('browse','Вернуться в каталог','link'));
 }
});
$('#query').oninput=render;
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-act]');
 if(!target){if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close();return}
 const a=target.dataset.act,id=Number(target.dataset.id);
 switch(a){
 case 'menu':show('Меню',btn('browse','Каталог','cta')+btn('about','О бренде')+btn('delivery','Доставка и оплата')+btn('admin','Демо-админка'));break;
 case 'about':show('О бренде','<h3>NORD HOME</h3><p>Коллекция вдохновлена современным итальянским дизайном: скульптурные формы, выразительные фактуры, благородное дерево и изысканная палитра.</p><p>Демонстрационный проект ART VISION STUDIO. Ассортимент, цены и характеристики приведены для примера.</p>'+btn('browse','В каталог','cta'));break;
 case 'delivery':show('Доставка и оплата',notice()+'<p>В тестовой корзине можно выбрать бесплатную курьерскую доставку или самовывоз. Платёжные реквизиты и адрес не требуются.</p><p>Проверить созданный заказ и изменить его статус можно в демо-админке внизу страницы.</p>'+btn('cart','В корзину','cta'));break;
 case 'close':dialog.close();break;
 case 'search':case 'likes':case 'all':case 'browse':case 'clear':
 dialog.close();favorites=a==='likes';category='Все';$('#query').value='';$('#find').hidden=a!=='search';render();
 if(a==='search')$('#query').focus({preventScroll:true});
 if(a!=='all')$('#catalog').scrollIntoView();break;
 case 'filter':category=target.textContent;render();break;
 case 'like':db.likes=db.likes.includes(id)?db.likes.filter(i=>i!==id):[...db.likes,id];save();if(dialog.open)detail(get(id));break;
 case 'detail':detail(get(id));break;
 case 'add':case 'more':case 'minus':case 'remove':
 db.cart[id]=(db.cart[id]||0)+(a==='minus'?-1:1);
 if(a==='remove'||!db.cart[id])delete db.cart[id];
 save();cart();break;
 case 'cart':cart();break;
 case 'checkout':checkout();break;
 case 'orders':case 'admin':admin(a==='orders');break;
 case 'edit':edit(get(id));break;
 }
});
render();
