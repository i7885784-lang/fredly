const $ = selector => document.querySelector(selector)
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

document.querySelectorAll('header .logo,.actions,.btn,.search,.pro').forEach(el=>el.classList.add('lens'))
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
if(matchMedia('(hover:hover)').matches) document.addEventListener('pointermove',event=>{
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
   entry.target.animate([{opacity:.45,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.2,.72,.24,1)'})
   observer.unobserve(entry.target)
  }
 })
 document.querySelectorAll('.hero ~ section h2,.hero ~ section p,.story,.example,footer .columns').forEach(el=>observer.observe(el))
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

const draft = $('#draft')
const favorite = $('#favorite')
const statusText = $('#status')
function report(message){statusText.textContent=message}
function readLocal(key){
 try{return localStorage.getItem('fredly.'+key)||''}catch{return ''}
}
function saveLocal(key,value){
 try{
  if(value)localStorage.setItem('fredly.'+key,value)
  else localStorage.removeItem('fredly.'+key)
  return true
 }catch{report('Браузер запретил сохранение. Проверьте настройки сайта.');return false}
}
if(draft){
 const key=draft.dataset.key
 const field=$('#message')
 field.value=readLocal(key)
 draft.onsubmit=e=>{
  e.preventDefault()
  if(saveLocal(key,field.value.trim()))report(field.value.trim()?'Черновик сохранён в этом браузере.':'Черновик очищен.')
 }
 $('#copy').onclick=async()=>{
  if(!field.value.trim())return report('Сначала заполните текст.')
  try{await navigator.clipboard.writeText(field.value);report('Текст скопирован.')}
  catch{field.select();report('Выделенный текст можно скопировать вручную.')}
 }
}
if(favorite){
 function update(){
  const marked=!!readLocal('founder')
  favorite.textContent=marked?'Убрать из избранного':'В избранное'
  favorite.setAttribute('aria-pressed',String(marked))
 }
 update()
 favorite.onclick=()=>{if(saveLocal('founder',readLocal('founder')?'':'1'))update()}
}
if($('#saved')){
 const exists=!!readLocal('founder')
 $('#saved').hidden=!exists
 $('#none').hidden=exists
}
if($('#query')){
 const q=(new URLSearchParams(location.search).get('q')||'').trim().slice(0,120)
 $('#query').value=q
 const match='основатель fredly фредли'.includes(q.toLowerCase())
 $('#person').hidden=!match
 $('#noMatch').hidden=match
}
if($('#clearData'))$('#clearData').onclick=()=>{
 if(confirm('Удалить оба черновика и избранное на этом устройстве?')){
  if(['task','offer','founder'].every(key=>saveLocal(key,'')))report('Данные Fredly удалены.')
 }
}
