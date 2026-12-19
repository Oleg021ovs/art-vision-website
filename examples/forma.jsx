import React,{useState as state,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
const goods=[
['Кресло Alba','Терракотовый бархат','84 × 80 × 72 см',38900,1],
['Столик Giro','Массив ореха','Ø 40 × 48 см',14900,2],
['Лампа Luna','Матовое стекло, хром','Ø 30 × 37 см',9800,3],
['Стул Nord','Дуб, плетёный шнур','50 × 53 × 76 см',18900,1],
['Журнальный стол Pietra','Светлый травертин','Ø 85 × 38 см',42900,2],
['Лампа Vino','Металл, глянцевая эмаль','Ø 29 × 36 см',11500,3]]
const cats=['Все','Кресла и стулья','Столы','Свет'],money=n=>n.toLocaleString('ru-RU')+' ₽'
const paths={heart:'M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z',bag:'M4 7H20L21 22H3ZM8 9V6a4 4 0 0 1 8 0v3',plus:'M4 12h16M12 4v16',close:'M5 5l14 14M5 19 19 5',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6'}
function I({n}){return <svg aria-hidden="true" viewBox="0 0 24 24"><path d={paths[n]}/></svg>}
function useStore(k,d){const [v,set]=state(()=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}});useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[v]);return [v,set]}
function App(){
 const [bag,B]=useStore('formaCart',{}),[fav,F]=useStore('formaLikes',[]),[tab,T]=state(0),[sort,S]=state(0),[q,Q]=state(''),[mode,M]=state(''),[ship,H]=state(0),[receipt,R]=state(''),dialog=useRef(),search=useRef()
 const ids=goods.map((_,i)=>i),items=ids.filter(i=>bag[i]),sum=items.reduce((s,i)=>s+bag[i]*goods[i][3],0),count=items.reduce((s,i)=>s+bag[i],0)
 function open(m){M(m);if(!dialog.current.open)dialog.current.showModal();dialog.current.scrollTop=0}
 function add(i,n=1){B({...bag,[i]:Math.max(0,(bag[i]||0)+n)})}
 function category(i){T(i);Q('');dialog.current.close();document.querySelector('main').scrollIntoView()}
 function like(i){return <button className="like" aria-label={'В избранное · '+goods[i][0]} aria-pressed={fav.includes(i)} onClick={()=>F(fav.includes(i)?fav.filter(x=>x!==i):[...fav,i])}><I n="heart"/></button>}
 function buy(i){return <button className="primary" onClick={()=>{add(i);open('bag')}}>В корзину · {money(goods[i][3])}</button>}
 const shown=ids.filter(i=>(!tab||goods[i][4]===tab)&&goods[i].slice(0,2).join(' ').toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>sort*(goods[a][3]-goods[b][3]))
 function row(i){return <div className="row" key={i}><button onClick={()=>open(i)}><img src={i+'.webp'} alt={goods[i][0]}/></button><div><b>{goods[i][0]}</b><p>{money(goods[i][3]*(mode==='fav'?1:bag[i]))}</p>{mode==='bag'&&<div className="qty"><button aria-label={'Уменьшить · '+goods[i][0]} onClick={()=>add(i,-1)}>−</button>{bag[i]}<button aria-label={'Увеличить · '+goods[i][0]} onClick={()=>add(i)}>+</button></div>}{mode==='fav'&&<button className="link" onClick={()=>{add(i);open('bag')}}>В корзину</button>}{mode==='order'&&<span>{bag[i]} шт.</span>}</div>{mode==='fav'?like(i):mode==='bag'?<button aria-label={'Удалить · '+goods[i][0]} onClick={()=>add(i,-bag[i])}><I n="close"/></button>:null}</div>}
 const titles={bag:'Корзина',fav:'Избранное',order:'Оформление',done:'Готово',info:'Доставка и оплата'}
 return <><header><a className="logo" href="#top">FORMA</a><nav><button onClick={()=>category(0)}>Каталог</button><button onClick={()=>open('info')}>Доставка и оплата</button><a href="#about">О бренде</a></nav><div className="tools"><button aria-label="Поиск" onClick={()=>{category(0);search.current.focus({preventScroll:true})}}><I n="search"/></button><button aria-label="Избранное" onClick={()=>open('fav')}><I n="heart"/>{fav.length||''}</button><button aria-label="Корзина" onClick={()=>open('bag')}><I n="bag"/><span>{count}</span></button></div></header>
<section className="hero"><small>Коллекция 01 / Мебель и свет</small><h1>Тепло<br/>простых форм</h1><button className="primary" onClick={()=>category(0)}>Смотреть каталог</button><button className="spot" aria-label="Посмотреть кресло Alba" onClick={()=>open(0)}><I n="plus"/></button></section>
<main><div className="heading"><h2>Каталог</h2><label><I n="search"/><input ref={search} type="search" aria-label="Найти товар" placeholder="Поиск по каталогу" value={q} onChange={e=>Q(e.target.value)}/></label></div>
<div className="filters">{cats.map((c,i)=><button key={c} aria-pressed={tab===i} onClick={()=>T(i)}>{c}</button>)}<select aria-label="Сортировка" value={sort} onChange={e=>S(+e.target.value)}><option value="0">По умолчанию</option><option value="1">Сначала дешевле</option><option value="-1">Сначала дороже</option></select></div>
<div className="grid">{shown.map(i=><article key={i}><button className="product" onClick={()=>open(i)}><img src={i+'.webp'} alt=""/><b>{goods[i][0]}</b><p>{goods[i][1]}</p>{money(goods[i][3])}</button>{like(i)}<button className="quick" aria-label={'В корзину · '+goods[i][0]} onClick={()=>{add(i);open('bag')}}><I n="plus"/></button></article>)}</div>
{!shown.length&&<p>Ничего не найдено. <button className="link" onClick={()=>category(0)}>Показать все товары</button></p>}</main>
<footer id="about"><div className="logo">FORMA</div><p>Собираем мебель и свет для дома, где приятно замедлиться. В первой коллекции соединили тёплое дерево, прохладный камень и мягкий бархат.</p><button className="link" onClick={()=>open('info')}>Доставка и оплата</button><small>Демо-магазин · Цены условные</small></footer>
<dialog ref={dialog} aria-label={titles[mode]||goods[mode]?.[0]}><button className="close" aria-label="Закрыть" onClick={()=>dialog.current.close()}><I n="close"/></button>
{typeof mode==='number'?<><img className="detail" src={mode+'.webp'} alt={goods[mode][0]}/><h2>{goods[mode][0]}</h2>{like(mode)}<p>{goods[mode][1]} · {goods[mode][2]}</p>{buy(mode)}</>:<h2>{titles[mode]}</h2>}
{mode==='info'&&<p>В демоверсии можно выбрать самовывоз или доставку по Краснодару за 900 ₽. Оплата отключена. Магазин вымышленный, товары не отправляются.</p>}
{mode==='fav'&&(fav.length?fav.map(row):<p>Здесь появятся товары, отмеченные сердечком.</p>)}
{['order','bag'].includes(mode)&&(count?<>{items.map(row)}{mode==='order'&&<><h3>Как получить заказ?</h3>{['Самовывоз · бесплатно','Доставка по Краснодару · 900 ₽'].map((s,i)=><label key={i}><input type="radio" checked={ship===i*900} onChange={()=>H(i*900)}/>{s}</label>)}<p>Тестовый заказ без оплаты и отправки данных.</p></>}<h3>Итого <span>{money(sum+(mode==='order'?ship:0))}</span></h3>{mode==='bag'?<button className="primary" onClick={()=>open('order')}>Оформить заказ</button>:<><button className="primary" onClick={()=>{R(count+' шт. · '+(ship?'Доставка':'Самовывоз')+' · '+money(sum+ship));B({});open('done')}}>Подтвердить тестовый заказ</button><button className="link back" onClick={()=>open('bag')}>Вернуться в корзину</button></>}</>:<p>Корзина пока пуста.</p>)}
{mode==='done'&&<><b>{receipt}</b><p>Тестовый заказ оформлен. Деньги не списаны, доставка не запланирована.</p></>}
{mode!=='order'&&<button className="link back" onClick={()=>category(0)}>К каталогу</button>}</dialog></>}
createRoot(document.getElementById('root')).render(<App/>)
