import React,{useState as state,useRef} from 'react'
import {createRoot} from 'react-dom/client'
const menu=[
['Рибай на углях','Розмарин, печёный чеснок, морская соль',3200,'350 г'],
['Лосось на гриле','Зелёная спаржа, лимон, сливочное масло',1890,'260 г'],
['Каре ягнёнка','Тимьян, чеснок, соус из пряных трав',2450,'310 г'],
['Буррата с томатами','Сладкие томаты, базилик, оливковое масло',890,'240 г'],
['Тартар из говядины','Желток, каперсы, тосты из свежего хлеба',980,'180 г'],
['Тигровые креветки','Лайм, петрушка, чесночное масло',1190,'200 г'],
['Шоколадный фондан','Тёмный шоколад, ванильное мороженое',590,'150 г'],
['Баскский чизкейк','Сливочный сыр, свежие ягоды',550,'160 г'],
['Цитрусовый лимонад','Лимон, лайм, мята и лёд',380,'400 мл']]
const cats=['Все блюда','На огне','Закуски','Десерты','Напитки']
const rub=x=>x.toLocaleString('ru')+' ₽'
function Logo(){return <a href="#top" className="logo"><svg width="32" height="42" viewBox="0 0 32 42" fill="#f78042"><path d="M14 1C19 14 2 14 3 28Q3 37 14 40C6 31 16 26 17 20Q27 34 19 40C35 36 33 21 26 14Q27 20 23 22Q25 9 14 1"/></svg>ЖАР</a>}
function App(){
 const [cat,C]=state(0),[cart,U]=state({}),[mode,M]=state(''),[zone,Z]=state('Основной зал'),[guests,G]=state(2),[seat,S]=state(1),[time,T]=state('19:00'),[mobile,B]=state(false)
 const now=()=>new Date(Date.now()+10800000).toISOString()
 const today=now().slice(0,10),[date,D]=state(new Date(Date.now()+97200000).toISOString().slice(0,10))
 const [delivery,F]=state(true),[address,L]=state('')
 const pop=useRef()
 const open=m=>{B(false);M(m);pop.current.showModal()}
 const close=()=>pop.current.close()
 const keys=Object.keys(cart).filter(i=>cart[i]),count=keys.reduce((s,i)=>s+cart[i],0),sum=keys.reduce((s,i)=>s+menu[i][2]*cart[i],0)
 const fee=delivery&&sum<3000?300:0, total=sum+fee
 const terms=delivery?'Доставка по Краснодару · 300 ₽, от 3 000 ₽ бесплатно':'Самовывоз из ресторана · бесплатно'
 function quantity(i){const change=n=>U({...cart,[i]:(cart[i]||0)+n});return cart[i]?<div className="qty"><button aria-label={'Убрать '+menu[i][0]} onClick={()=>change(-1)}>−</button>{cart[i]}<button aria-label={'Добавить '+menu[i][0]} onClick={()=>change(1)}>+</button></div>:<button className="plus" aria-label={'Добавить '+menu[i][0]} onClick={()=>change(1)}>+</button>}
 const book=()=>open('Столик')
 const late=date+'T'+time<=now().slice(0,16)
 return <><section id="top"><header><div className="wrap flex"><Logo/><nav className={mobile?'show':''} onClick={()=>B(false)}><a href="#menu">Меню</a><a href="#place">О ресторане</a><a href="#delivery" onClick={()=>F(true)}>Доставка</a><button onClick={book}>Бронь столика</button></nav>
 <button className="bag" onClick={()=>open('Корзина')}><svg width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 6H17L19 20H1ZM6 9V5a4 4 0 0 1 8 0v4"/></svg>Корзина <b>{count}</b></button><button className="toggle" aria-label="Навигация" onClick={()=>B(!mobile)}>{mobile?'×':'☰'}</button></div></header>
 <div className="wrap hero"><small>Ресторан открытого огня</small><h1>Вкус живого<br/><i>огня</i></h1><p>Мраморная говядина, свежая рыба и овощи.<br/>Готовим на углях в открытой кухне.</p><div className="actions"><button className="primary" onClick={book}>Забронировать столик</button><a href="#menu">Смотреть меню</a></div></div></section>
 <main className="wrap"><section id="delivery" className="flex"><div><strong>Доставка по Краснодару</strong><p>300 ₽ · Бесплатно при заказе от 3 000 ₽</p></div><a href="#menu" onClick={()=>F(true)}>Выбрать блюда</a></section><section id="menu"><div className="flex filters"><h2>Меню</h2><div>{cats.map((c,i)=><button key={c} aria-pressed={i===cat} onClick={()=>C(i)}>{c}</button>)}</div></div>
 <div className="grid">{menu.map(([n,d,p,w],i)=>(!cat||cat===[1,1,1,2,2,2,3,3,4][i])&&<article key={n}><img src={i+'.webp'} alt={n}/><div className="flex"><h3>{n}</h3><span>{w}</span></div><p>{d}</p><div className="flex"><strong>{rub(p)}</strong>{quantity(i)}</div></article>)}</div></section>
 <section id="place"><small>О ресторане</small><h2>Вечер в «Жаре»</h2><p>Из основного зала видно, как шеф готовит стейки на углях. Для долгого ужина под открытым небом выбирайте террасу.</p><p>Краснодар · Ежедневно с 12 до 23 часов</p><button className="primary" onClick={book}>Выбрать столик</button></section>
 <footer className="flex"><Logo/>Демонстрационный проект · Ресторан вымышленный</footer></main>
 {count>0&&<button className="floating primary" onClick={()=>open('Корзина')}>Корзина · {rub(total)}</button>}
 <dialog ref={pop} aria-label={mode}><button className="close" aria-label="Закрыть" onClick={close}>×</button><small>Деморежим</small><h2>{mode}</h2>
 {mode==='Корзина'&&(count?<>{keys.map(i=><div key={i} className="line flex"><img src={i+'.webp'} alt=""/><div>{menu[i][0]}<p>{rub(menu[i][2]*cart[i])}</p></div>{quantity(i)}</div>)}<form onSubmit={e=>{e.preventDefault();M('Заказ собран')}}>
<div className="seats methods">{['Доставка','Самовывоз'].map((m,i)=><button type="button" key={m} aria-pressed={delivery===!i} onClick={()=>F(!i)}>{m}</button>)}</div>
<p>{terms}</p>
{delivery&&<label>Улица и дом в Краснодаре<input placeholder="Например, ул. Примерная, 5" autoComplete="off" required maxLength={120} pattern=".*[А-Яа-яЁёA-Za-z].*" title="Укажите название улицы и номер дома" value={address} onChange={e=>{L(e.target.value);e.target.setCustomValidity(/[0-9]/.test(e.target.value)?'':'Укажите номер дома')}}/></label>}
<p className="flex">Блюда <span>{rub(sum)}</span></p>
<div className="flex">{delivery?'Доставка':'Самовывоз'}<span>{fee?rub(fee):'Бесплатно'}</span></div>
<h3 className="flex">Итого <span>{rub(total)}</span></h3>
<p>Пробный заказ. Используйте вымышленный адрес. Оплата и отправка отключены.</p><button className="primary">Оформить пробный заказ</button></form></>:<><p>В корзине пока нет блюд.</p><a className="primary" href="#menu" onClick={close}>К меню</a></>)}
 {mode==='Заказ собран'&&<><p>{delivery?'Доставка · Краснодар, '+address:'Самовывоз из ресторана'}</p><h3>Итого {rub(total)}</h3><p>Пробный заказ. Данные не отправлены, деньги не списаны.</p><button className="primary" onClick={()=>{U({});L("");close()}}>Готово</button></>}
 {mode==='Столик'&&<form onSubmit={e=>{e.preventDefault();if(!late)M('Столик выбран')}}><div className="fields"><label>Дата<input type="date" min={today} required value={date} onChange={e=>D(e.target.value)}/></label>
 <label>Время (МСК)<select value={time} onChange={e=>T(e.target.value)}>{Array.from({length:20},(_,i)=><option key={i}>{12+Math.floor(i/2)}:{i%2?'30':'00'}</option>)}</select></label>
 <label>Гости<select value={guests} onChange={e=>{G(+e.target.value);S(+e.target.value>4?5:+e.target.value>2?3:1)}}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
 <label>Зона<select value={zone} onChange={e=>Z(e.target.value)}><option>Основной зал</option><option>Терраса</option></select></label></div>
 <p>Столик в выбранной зоне</p><div className="seats">{[2,2,4,4,6,6].map((n,i)=><button key={i} type="button" disabled={guests>n} aria-pressed={seat===i+1} onClick={()=>S(i+1)}>№ {i+1}</button>)}</div>
 <p>{late?'Выберите будущую дату и время.':'Тестовый выбор без реальной брони.'}</p><button className="primary" disabled={late}>Подтвердить выбор</button></form>}
 {mode==='Столик выбран'&&<><p>{zone} · № {seat}<br/>{date.split('-').reverse().join('.')} в {time} · Гостей — {guests}</p><p>Это пример. Реальная бронь не создана.</p><button className="primary" onClick={close}>Готово</button></>}</dialog></>}
createRoot(document.getElementById('root')).render(<App/>)
