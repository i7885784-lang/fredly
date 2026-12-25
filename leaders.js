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
function drawRanks(metric){
 const list=$('.results')
 if(!list)return
 $('.ranking').classList.toggle('responses',metric==='responses')
 document.querySelectorAll('[data-metric]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.metric===metric))
 const subtitle=metric==='orders'?'По выполненным заказам':'По уникальным откликам'
 if (!activity.length && list.querySelector('.podium')) {
  list.querySelectorAll('.empty .who span').forEach(el=>el.textContent=subtitle)
  list.querySelectorAll('.scores span').forEach((el,i)=>el.classList.toggle('chosen',i===(metric==='orders'?0:1)))
  return
 }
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
  card.querySelector('span').textContent=item?(initial?'Основатель платформы':'Участник fredly'):subtitle
  if(item){
   const stats=document.createElement('div')
   stats.className='scores'
   stats.innerHTML=`<span class="${metric==='orders'?'chosen':''}">Заказы <b>${item[2]}</b></span><span class="${metric==='responses'?'chosen':''}">Отклики <b>${item[3]}</b></span>`
   card.append(stats)
   if(initial)card.insertAdjacentHTML('beforeend','<a class="btn" href="portfolio.html">Портфолио →</a>')
  }
  slots.append(card)
 }
 list.append(slots)
 slots.querySelectorAll('.placeCard,.btn').forEach(el=>el.classList.add('lens'))

 if(initial)list.insertAdjacentHTML('beforeend','<small>Пока рейтинг формируется, первое место занимает основатель.</small>')
}
drawRanks('orders')
$('.ranking').addEventListener('click',event=>{
 const choice=event.target.closest('[data-metric]')
 if(choice && choice.getAttribute('aria-pressed')!=='true')drawRanks(choice.dataset.metric)
})

