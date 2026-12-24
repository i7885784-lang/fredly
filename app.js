const $ = selector => document.querySelector(selector)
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
   if(initial)card.insertAdjacentHTML('beforeend','<a class="btn" href="#pending">Портфолио →</a>')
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

const notice = $('#pending')
let timer
function showNotice(event) {
  event.preventDefault()
  notice.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => { notice.hidden = true }, 2500)
}
document.addEventListener('click', event => {
  if (event.target.closest('a[href="#pending"]')) showNotice(event)
})
$('.search').addEventListener('submit', showNotice)

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const header = $('header'), back = $('#back')
back.hidden = false
function scrollState(){
 header.classList.toggle('scrolled',scrollY>12)
 back.classList.toggle('visible',scrollY>240)
}
scrollState()
addEventListener('scroll',scrollState,{passive:true})
let returnFrame
function stopReturn(){cancelAnimationFrame(returnFrame)}
for(const type of ['touchstart','pointerdown','wheel','keydown']){
 addEventListener(type,stopReturn,{passive:true})
}
back.onclick=()=>{
 stopReturn()
 const from=Math.max(0,scrollY)
 const start=performance.now()
 const duration=reduced.matches?0:Math.min(670,300+from*.1)
 if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
 function step(now){
  const progress=duration?Math.min(1,Math.max(0,(now-start)/duration)):1
  const eased=progress*progress*(3-2*progress)
  const top=Math.min(scrollY,Math.round(from*(1-eased)))
  scrollTo({top,behavior:'instant'})
  if(top>0)returnFrame=requestAnimationFrame(step)
  else header.querySelector('a').focus({preventScroll:true})
 }
 step(start)
}

document.querySelectorAll('header .logo,nav,.actions,.btn,.search,.pro').forEach(el=>el.classList.add('lens'))
// Track the light inside the nearest pane. Never resize or move the control.
let frame=0, pane, x=50, y=50, tx=50, ty=50
function light(){
 frame=0
 if(!pane||reduced.matches)return
 x+=(tx-x)*.18
 y+=(ty-y)*.18
 pane.style.setProperty('--x',x+'%')
 pane.style.setProperty('--y',y+'%')
 if(Math.abs(x-tx)+Math.abs(y-ty)>.25)frame=requestAnimationFrame(light)
}
document.addEventListener('pointermove',event=>{
 if(reduced.matches)return
 const next=event.target.closest('.lens')
 if(next!==pane){pane=next;x=50;y=50}
 if(!pane)return
 const r=pane.getBoundingClientRect()
 tx=100*(event.clientX-r.left)/r.width
 ty=100*(event.clientY-r.top)/r.height
 if(!frame)frame=requestAnimationFrame(light)
},{passive:true})
if(!reduced.matches){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.animate([{opacity:.32,clipPath:'inset(0 0 12% 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:680,easing:'cubic-bezier(.2,.72,.24,1)'})
   observer.unobserve(entry.target)
  }
 })
 document.querySelectorAll('section h2,section p,footer .columns').forEach(el=>observer.observe(el))
}

const menu = $('#menu')
const navigation = $('#navigation')
const compact = matchMedia('(max-width: 999px)')
function setMenu(open) {
 menu.setAttribute('aria-expanded', String(open))
 navigation.classList.toggle('open', open)
 if (open) navigation.querySelector('a').focus({preventScroll:true})
}
menu.onclick = () => setMenu(!navigation.classList.contains('open'))
document.addEventListener('click', event => {
 if (!menu.contains(event.target) && navigation.classList.contains('open')) {
  setMenu(false)
  const link = event.target.closest('nav a')
  if (link) {
   const target = document.querySelector(link.hash)
   if (target && !target.hidden && target !== notice) {
    target.tabIndex = -1
    target.focus({preventScroll:true})
   } else menu.focus({preventScroll:true})
  }
 }
})
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && navigation.classList.contains('open')) {
  setMenu(false)
  menu.focus({preventScroll:true})
 }
})
header.addEventListener('focusout', event => {
 if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false)
})
compact.addEventListener('change', () => setMenu(false))
