import React,{useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
const rooms=[
 ['С видом на сад',24,2,5900,'Большая кровать, панорамное окно и тихий балкон в тени сосен.'],
 ['С видом на море',32,3,7900,'Двуспальная кровать, дополнительное спальное место и балкон с видом на бухту.'],
 ['Семейный люкс',48,4,11900,'Спальная зона, гостиная с раскладным диваном и просторная терраса.']]
const day=(d,n)=>new Date(+new Date(d)+86400000*n).toISOString().slice(0,10)
const today=day(Date.now()+10800000,0)
const money=n=>n.toLocaleString('ru-RU')+' ₽'
const num=(n,a,b,c)=>n+' '+(n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c)
const guests=n=>num(n,'гость','гостя','гостей')
const date=d=>new Date(d).toLocaleDateString('ru',{day:'numeric',month:'long',timeZone:'UTC'})
function Icon({type}){return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">{type?<><circle cx="12" cy="8" r="4"/><path d="M4 21q0-7 8-7t8 7"/></>:<><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/></>}</svg>}
function Brand(){return <a className="brand" href="#home"><svg width="46" height="42" viewBox="0 0 46 42" stroke="currentColor" strokeWidth="1.6" fill="none"><path d="M11 24a12 12 0 0 1 24 0M2 25q5-4 11 0t10 0 10 0 11 0M5 31q4-3 9 0t9 0 9 0 9 0M12 37q5 3 11 0t11 0M23 2v6m-14-2 4 5m20 0 4-5M2 15l5 2m32 0 5-2"/></svg>Тихая бухта</a>}
function App(){
 const [a,A]=useState(day(today,1)),[b,B]=useState(day(today,4)),[g,G]=useState(2),[selected,S]=useState(null),[done,D]=useState(false),[menu,M]=useState(false),dialog=useRef(),form=useRef()
 const nights=(Date.parse(b)-Date.parse(a))/86400000
 const stay=num(nights,'ночь','ночи','ночей')
 const valid=a>=today&&b>a&&nights>0
 function check(){if(!form.current.reportValidity()){form.current.scrollIntoView();return false}return valid}
 return <>
 <section id="home"><header><div className="wrap bar"><Brand/><nav className={menu?'open':''} onClick={()=>M(false)}><a href="#rooms">Номера</a><a href="#about">Об отеле</a><a href="#faq">Вопросы</a></nav><a className="border" href="#search">Забронировать</a><button aria-expanded={menu} className="burger" aria-label="Меню" onClick={()=>M(!menu)}>{menu?'×':'☰'}</button></div></header>
 <div className="wrap intro"><small>Бутик-отель · Геленджик</small><h1>Тихая бухта</h1><p>Просыпайтесь с видом на море, завтракайте<br className="wide"/> на террасе и встречайте закаты у бассейна.</p></div></section>
 <main className="wrap">
 <form id="search" ref={form} onSubmit={e=>{e.preventDefault();if(check())document.querySelector('#rooms').scrollIntoView()}}>
 {['Заезд','Выезд'].map((t,i)=><label key={t}><Icon/><span>{t}<input aria-label={t} type="date" required min={i&&a?day(a,1):today} value={i?b:a} onChange={e=>{const v=e.target.value;if(i)B(v);else{A(v);if(v&&v>=b)B(day(v,1))}}}/></span></label>)}
 <label><Icon type="guest"/><span>Гости<select aria-label="Гости" value={g} onChange={e=>G(+e.target.value)}>{[1,2,3,4].map(n=><option value={n} key={n}>{guests(n)}</option>)}</select></span></label><button>Найти номер</button></form>
 <section id="rooms"><small>Проживание</small><div className="row"><h2>Наши номера</h2><span>Завтрак включён в стоимость</span></div>
 <div className="cards">{rooms.map(([title,size,cap,price,desc],i)=>cap>=g&&<article key={i}><div className="pic"><img src={i+'.webp'} alt={title}/></div><div className="meta">{size} м²　 ·　 до {cap} гостей</div><h3>{title}</h3><p>{desc}</p><div className="row"><strong>{money(price)} <em>/ ночь</em></strong><button onClick={()=>{if(check()){S(i);D(false);dialog.current.showModal()}}}>Выбрать</button></div>{valid&&<p>{money(price*nights)} за {stay}</p>}</article>)}</div></section>
 <section id="about"><img src="3.webp" alt="Завтрак на террасе над морем"/><div><small>Об отеле</small><h2>Утро у моря</h2><p>С 8 до 11 на террасе подают свежую выпечку, сезонные фрукты и кофе. После завтрака можно спуститься к морю или провести день у открытого бассейна.</p><a href="#search">Выбрать даты</a></div></section>
 <section id="faq"><h2>Частые вопросы</h2>{[['Во сколько заезд и выезд?','Заезд с 14:00, выезд до 12:00.'],['Можно приехать с детьми?','Да, при подборе номера включите детей в общее число гостей. Для четверых подойдёт семейный люкс.'],['Что входит в стоимость?','Завтрак на террасе, Wi-Fi, парковка и доступ к бассейну.'],['Как проверить бронирование?','Это демонстрационный сайт. Выберите даты и номер, чтобы увидеть расчёт. Заявки не отправляются, оплата не взимается.']].map(([q,t])=><details key={q}><summary>{q}</summary><p>{t}</p></details>)}</section></main>
 <footer><div className="wrap row"><Brand/><span>Демо-проект · Отель вымышленный, цены условные</span></div></footer>
 <dialog ref={dialog} aria-label="Пробное бронирование"><button className="close" aria-label="Закрыть" onClick={()=>dialog.current.close()}>×</button><small>Демо-бронирование</small>{selected!=null&&<><h3>{done?'Расчёт готов':rooms[selected][0]}</h3>{done&&<p>{rooms[selected][0]}</p>}<p>{date(a)} — {date(b)} · {guests(g)}</p><p>{money(rooms[selected][3])} × {stay}</p><h3>Итого {money(rooms[selected][3]*nights)}</h3><p>Пробный режим. Номер не резервируется, деньги не списываются.</p><button onClick={()=>done?dialog.current.close():D(true)}>{done?'Вернуться к номерам':'Подтвердить выбор'}</button></>}</dialog></>}
createRoot(document.getElementById('root')).render(<App/>)
