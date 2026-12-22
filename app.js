const D=[["Анна Белова", "Дизайн", "Логотип и фирменный стиль", "название, аудиторию и примеры носителей", "Векторный знак, палитра и правила размещения на упаковке", "", "", "брендинг дизайнер айдентика"], ["Михаил Лисов", "Разработка", "Сайты и приложения", "макет, список экранов и сценарии пользователя", "Рабочая вёрстка, исходный код и инструкция по запуску", "", "", "сайт разработчик программист лендинг бот"], ["Ольга Соколова", "Маркетинг", "План продвижения", "описание продукта и результаты прошлых кампаний", "Календарь на месяц с каналами, темами и метриками", "", "", "реклама seo smm"], ["Лев Громов", "Тексты", "Статьи и интервью", "тему, аудиторию и материалы для проверки фактов", "Статья с заголовками, вычиткой и ссылками на источники", "", "", "редактор копирайтер текст"], ["Ева Ракова", "Видео", "Монтаж интервью", "запись, длительность выпуска и площадку", "Мастер в формате MP4 и отдельные субтитры", "", "", "монтаж видео ролик"], ["Егор Ланин", "Звук", "Сведение подкастов", "дорожки каждого участника и пример звучания", "Очищенная запись в WAV и версия для публикации", "", "", "музыка аудио озвучка"], ["Юлия Тихова", "Иллюстрация", "Книжная графика", "краткий сюжет, формат и требования типографии", "Эскиз и печатная версия обложки с учётом корешка", "", "", "книга рисунок иллюстратор"], ["Данил Ветров", "Переводы", "Английский язык", "оригинал и словарь терминов", "Перевод с сохранением разметки документа", "", "", "переводчик английский"], ["Ирина Озерова", "Фотография", "Предметная съёмка", "список объектов, ракурсы и размеры для публикации", "Серия из восьми кадров с цветокоррекцией и ретушью", "", "", "фото фотограф съёмка"], ["Антон Миронов", "Архитектура", "Визуализация фасадов", "обмерный план, материалы и положение солнца", "Два внешних ракурса в высоком разрешении", "", "", "дома интерьер архитектура чертежи"], ["Нина Горина", "Аналитика", "Отчёты и таблицы", "обезличенный пример данных и нужные показатели", "Отчёт с формулами и памятка по обновлению", "", "", "sql excel"], ["Илья Грачёв", "Обучение", "Разговорный английский", "уровень языка и цель занятий", "План занятий и материалы для самостоятельной практики", "", "", "репетитор уроки"], ["Полина Левина", "3D и анимация", "Предметная визуализация", "размеры, примеры материалов и схему света", "Сцена и три изображения для сайта", "", "", "3д 3d моделирование моушн рендер"], ["Максим Котов", "Бизнес", "Финансовая модель", "структуру расходов и допущения по выручке", "Таблица с тремя сценариями и расчётом точки безубыточности", "", "", "финансы консультации"], ["Вадим Лунёв", "Инженерия", "Чертежи деталей", "размеры, допуски и материал", "Рабочий чертёж в PDF и редактируемый файл", "", "", "сапр инженер"]];
const $=s=>document.querySelector(s), offline=!!window.bundle
const mem={}
function read(k,session=false){try{return (session?sessionStorage:localStorage).getItem('fd5'+k)??mem[k]}catch{return mem[k]}}
function write(k,v,session=false){mem[k]=v;try{(session?sessionStorage:localStorage).setItem('fd5'+k,v)}catch{}}
let fav=[]
function go(url){if(offline){if(location.hash.slice(1)===url)mount();else location.hash=url}else location.href=url}
function mount(){
 const [key,search]=offline?location.hash.slice(1).split('?'):[location.pathname.split('/').pop(),location.search]
 const id=key.replace('.html','')||'index'
 if(offline){const [title,html]=Object.hasOwn(bundle,id)?bundle[id]:bundle.index;document.title=title+' — fredly';$('#app').innerHTML=html;scrollTo(0,0)}
 if(id==='founder'&&new URLSearchParams(search||'').get('view')==='portfolio')$('#portfolio').scrollIntoView()
 const member=read('guest',true)==='member'
 const guest=member||read('guest',true)==='yes'
 if($('#member'))$('#member').onclick=()=>{write('guest','member',true);go('account.html')}
 if(member&&$('#mine')){
 $('h1').textContent='Кабинет исполнителя · демо'
 $('#mine').innerHTML='<h2>Мои места в рейтинге</h2>'+personal('orders')+personal('responses')+'<a class="under" href="leaders.html">Перейти к рейтингу →</a>'
 }
 if(guest){$('#login').href='account.html';$('#login').textContent='Кабинет'}
 if((id==='account'&&!guest)||(id==='login'&&guest)){go(guest?'account.html':'login.html');return}
 if($('#guest'))$('#guest').onclick=()=>{write('guest','yes',true);go('account.html')}
 if($('#exit'))$('#exit').onclick=()=>{write('guest','no',true);go('index.html')}
 if($('.search'))$('.search').onsubmit=e=>{e.preventDefault();go('people.html?q='+encodeURIComponent(e.target.elements.q.value.trim()))}
 try{fav=JSON.parse(read('saved')||'[]')}catch{fav=[]}
 if($('#q')){
 $('#q').value=new URLSearchParams(search||'').get('q')||''
 for(const s of ['#q','#cat','#sort'])$(s).oninput=render
 $('#reset').onclick=()=>{$('#q').value=$('#cat').value='';$('#sort').value='0';render()}
 }
 if($('#clear'))$('#clear').onclick=()=>{if(confirm('Удалить все сохранённые профили?')){fav=[];write('saved','[]');$('#status').textContent='Избранное очищено.'}}
if($('#brief'))$('#brief').onsubmit=e=>{
 e.preventDefault()
 const text=[...document.querySelectorAll('textarea')].map(t=>t.parentElement.textContent+'\n'+(t.value.trim()||'Не указано')).join('\n\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));a.download='fredly-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 if($('#offer')){
 $('#mode').onchange=()=>{const hide=$('#mode').selectedIndex===3;$('#money').hidden=hide;$('#money input').disabled=hide}
 $('#offer').onsubmit=e=>{
 e.preventDefault()
 const text=[...document.querySelectorAll('#offer input:not(:disabled),#offer textarea,#mode')].map(t=>t.parentElement.firstChild.textContent+'\n'+(t.value.trim()||'Обсудим отдельно')).join('\n\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));a.download='fredly-offer.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 }
 render()
}
function render(){
 drawRanks("orders")
 if($('#list')){
 const q=$('#q'),norm=x=>x.toLowerCase().replaceAll('ё','е')
 const alias={'сайта':'сайт','сайтов':'сайт','сделать':'','создание':'','создать':'','созданию':'','логотипа':'логотип','монтажа':'монтаж','ролик':'монтаж','подкаста':'подкаст','дизайнера':'дизайн','съёмка':'съемк','обложка':'облож','обложку':'облож','обложки':'облож','верстка':'вёрстк','фотографа':'фото','дизайнер':'дизайн'}
 const arr=D.map((d,i)=>i).filter(i=>q?(!$('#cat').value||D[i][1]===$('#cat').value)&&norm(q.value.trim()).split(/\s+/).every(w=>norm(D[i].join(' ')).includes(norm(Object.hasOwn(alias,w)?alias[w]:w))):fav.includes(i))
 if(q){let j=+$('#sort').value;arr.sort((a,b)=>D[a][j].localeCompare(D[b][j],'ru'));$('#count').textContent='Найдено профилей — '+arr.length}
 $('#list').innerHTML=arr.map(i=>{let [name,cat,skill,prep,result,cost,days]=D[i];return `<div class="line"><a href="person${i}.html"><strong>${name} →</strong><span>${skill}</span></a><span>${result}</span><button class="btn" data-save="${i}"></button></div>`}).join('')||(q?'Попробуйте другое слово или сбросьте фильтры.':'Вы пока никого не сохранили.')
 }
 document.querySelectorAll('[data-save]').forEach(b=>{let i=+b.dataset.save,yes=fav.includes(i);b.textContent=yes?'Убрать из избранного':'В избранное';b.classList.toggle('ghost',yes);b.setAttribute('aria-pressed',yes);b.onclick=()=>{fav=yes?fav.filter(x=>x!==i):fav.concat(i);write('saved',JSON.stringify(fav));render()}})
}
if(offline){addEventListener('hashchange',mount);document.addEventListener('click',e=>{let a=e.target.closest('a');if(!a||a.download)return;e.preventDefault();if(a.getAttribute('href')==='#top')scrollTo({top:0,behavior:'smooth'});else go(a.getAttribute('href'))})}
addEventListener('pageshow',e=>{if(e.persisted)mount()})

// One event per accepted order or submitted response. IDs must be stable across exports.
const activity=[]
function leaderboard(events,metric,limit){
 const users=new Map()
 for(const e of events){
  if(e.demo!==false||!e.personId||!e.orderId||!e.name||!['accepted','response'].includes(e.type))continue
  if(!users.has(e.personId))users.set(e.personId,{id:e.personId,name:e.name,orders:new Set(),responses:new Set()})
  users.get(e.personId)[e.type==='accepted'?'orders':'responses'].add(e.orderId)
 }
 const other=metric==='orders'?'responses':'orders'
 return [...users.values()].filter(u=>u[metric].size).sort((a,b)=>b[metric].size-a[metric].size||b[other].size-a[other].size||a.name.localeCompare(b.name,'ru')).slice(0,limit).map((u,i)=>{
  return [i+1,u.name,u.orders.size,u.responses.size,u.id]
 })
}
function personal(metric,events=activity,personId='local-demo'){
 const row=leaderboard(events,metric,Infinity).find(r=>r[4]===personId)
 const orders=metric==='orders'
 const status=row?'Место № '+row[0]:(orders?'После первого выполненного заказа':'После первого отклика')
 return '<div class="myrank"><b>Ваше место '+(orders?'по заказам':'по откликам')+'</b><span>'+status+'</span></div>'
}
function drawRanks(metric){
 const list=$('.results')
 if(!list)return
 document.querySelectorAll('[data-metric]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.metric===metric);b.onclick=()=>drawRanks(b.dataset.metric)})
 const rows=leaderboard(activity,metric,3)
 const initial=activity.length===0
 if(initial)rows.push([1,'Основатель fredly',0,0])
 list.replaceChildren()
 const slots=document.createElement('div')
 slots.className='podium'
 for(let i=0;i<3;i++){
  const card=document.createElement('div')
  const item=rows[i]
  card.className='placeCard'+(i===0?' first':'')+(item?'':' empty')
  card.innerHTML=`<div class="medal">${i+1}</div><div class="who"><h3></h3><span></span></div>`
  card.querySelector('h3').textContent=item?item[1]:'Место свободно'
  card.querySelector('span').textContent=item?(initial?'Основатель платформы':'Участник fredly'):(metric==='orders'?'По выполненным заказам':'По уникальным откликам')
  if(item){
   const stats=document.createElement('div')
   stats.className='scores'
   stats.innerHTML=`<span class="${metric==='orders'?'chosen':''}">Заказы <b>${item[2]}</b></span><span class="${metric==='responses'?'chosen':''}">Отклики <b>${item[3]}</b></span>`
   card.append(stats)
   if(initial)card.insertAdjacentHTML('beforeend','<a class="btn" href="founder.html?view=portfolio">Портфолио →</a>')
  }
  slots.append(card)
 }
 list.append(slots)
 if(read('guest',true)==='member')list.insertAdjacentHTML('beforeend',personal(metric))
 if(initial)list.insertAdjacentHTML('beforeend','<small>Пока рейтинг формируется, первое место занимает основатель.</small>')
}
document.addEventListener('pointermove',e=>{
 const pane=e.target.closest('.placeCard,header nav,.ranking,.btn,.search')
 if(pane&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const r=pane.getBoundingClientRect()
 pane.style.setProperty('--beam',100*(e.clientX-r.left)/r.width+'%')
 }
})
mount()
