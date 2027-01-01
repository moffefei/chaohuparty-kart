const $=id=>document.getElementById(id)
const text=(el,str)=>{if(el.textContent!==str)el.textContent=str}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const memoryKey='beiyoo.chaohu.pelican.v1'
let canSave=true
const journal={won:0,stamps:0,gold:0,best:0,mute:false,rides:Array(10).fill(0)}
const goldCount=()=>journal.gold.toString(2).split('1').length-1
const goldGoal=i=>(journal.gold&(1<<i)?'已获金羽':'金羽挑战')+' · '+chapters[i].gold
const seconds=time=>time.toFixed(2)+' 秒'
try{
 const j=JSON.parse(localStorage.getItem(memoryKey))
 if(j&&Number.isInteger(j.won)&&j.won>=0&&j.won<=10){
  journal.won=j.won
  journal.stamps=(j.stamps|0)&1023
  journal.gold=(j.gold|0)&1023
  if(Number.isFinite(j.best)&&j.best>0)journal.best=j.best
  journal.mute=!!j.mute
  if(Array.isArray(j.rides))for(const [i,v] of j.rides.slice(0,10).entries()){
   if(Number.isInteger(v)&&v>=100&&v<=318&&v%100<=18)journal.rides[i]=v
  }
 }
}catch{canSave=false}
function save(){
 try{localStorage.setItem(memoryKey,JSON.stringify(journal))}catch{canSave=false}
}
let audio
function unlock(){
 if(journal.mute)return
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function fx(kind){
 if(!audio||journal.mute||audio.state!=='running')return
 const cues={get:[850,1410],bonus:[620,1700],win:[850,1880],wave:[440,85],hit:[160,80],jump:[290,625],flap:[390,750],hurt:[190,60],air:[430,920],paddle:[128,267],launch:[45,530]}
 const [from,to]=cues[kind]||({bubble:[390,1300],rumble:[120,47],turn:[570,750],miss:[330,220],gravity:[195,810]})[kind]||[500,710]
 const time=audio.currentTime,d=kind==='launch'?1.45:kind==='win'?.52:.19
 const voice=audio.createOscillator(),gain=audio.createGain()
 voice.type=['wave','paddle','launch'].includes(kind)?'triangle':'sine'
 voice.frequency.setValueAtTime(from,time)
 voice.frequency.exponentialRampToValueAtTime(to,time+d)
 gain.gain.setValueAtTime(.0001,time)
 gain.gain.exponentialRampToValueAtTime(.068,time+.018)
 gain.gain.exponentialRampToValueAtTime(.0001,time+d)
 voice.connect(gain).connect(audio.destination)
 voice.start(time);voice.stop(time+d+.02)
}
const input={x:0,z:0,a:false,b:false,tap:false,tapB:false}
const keys=new Set(),holds=new Map()
let stickId=null,dx=0,dz=0,drag=null
function sampleInput(){
 const key=(...codes)=>codes.some(k=>keys.has(k))
 input.x=dx+Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'))
 input.z=dz+Number(key('KeyS','ArrowDown'))-Number(key('KeyW','ArrowUp'))
 input.a=holds.has('act')||key('Space')
 input.b=holds.has('alt')||key('KeyE','ShiftLeft','ShiftRight')
 mixPad(input)
 if(drag&&sprint){
  const p=simulation
  input.x+=clamp((drag.x-p.x-p.vx*.105)*.66,-1,1)
  if(p.c.air&&!input.a&&!input.b)input.z+=clamp((p.y+p.vy*.12-drag.y)*.6,-1,1)
 }
}
function release(){
 stickId=null;dx=dz=0
 $('stick').firstElementChild.style.transform=''
}
function resetInput(){
 keys.clear();holds.clear();drag=null;release()
 $('act').classList.remove('down')
 $('alt').classList.remove('down')
 input.tap=input.tapB=false;sampleInput()
}
function controls(){
 const stick=$('stick')
 const play=$('playing')
 // A relative drag keeps the player's finger away from the craft, and
 // lifting off leaves the craft where the player steered it.
 play.onpointerdown=e=>{
  if(!sprint||phase!=='run'||stickId!==null||drag||e.button||e.target.closest('button'))return
  e.preventDefault()
  play.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:simulation.x,y:simulation.y,u:e.clientX,v:e.clientY}
 }
 play.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const scale=16/Math.min(innerWidth,innerHeight)
  drag.x=clamp(drag.x+(e.clientX-drag.u)*scale,-5.72,5.72)
  drag.y=clamp(drag.y-(e.clientY-drag.v)*scale,1.08,11.6)
  drag.u=e.clientX;drag.v=e.clientY
 }
 play.onlostpointercapture=play.onpointercancel=play.onpointerup=e=>{
  if(drag?.id===e.pointerId)drag=null
 }
 function move(evt){
  if(stickId!==evt.pointerId)return
  const rect=stick.getBoundingClientRect(),r=rect.width*.33
  dx=(evt.clientX-rect.left-rect.width/2)/r
  dz=(evt.clientY-rect.top-rect.height/2)/r
  const mag=Math.max(1,Math.hypot(dx,dz))
  dx/=mag;dz/=mag
  if(Math.hypot(dx,dz)<.12)dx=dz=0
  stick.firstElementChild.style.transform='translate('+dx*r+'px,'+dz*r+'px)'
 }
 stick.onpointerdown=e=>{
  if(e.button||drag||stickId!==null||phase!=='run')return
  e.preventDefault()
  stickId=e.pointerId;stick.setPointerCapture(stickId);move(e)
 }
 stick.onpointermove=move
 stick.onpointercancel=stick.onpointerup=stick.onlostpointercapture=e=>{if(stickId===e.pointerId)release()}
 for(const id of ['act','alt']){
  const button=$(id)
  button.onpointerdown=e=>{
   if(e.button||holds.has(id)||phase!=='run')return
   e.preventDefault();button.setPointerCapture(e.pointerId)
   holds.set(id,e.pointerId)
   button.classList.add('down')
   if(id==='act')input.tap=true
   else input.tapB=true
  }
  button.onpointercancel=button.onpointerup=button.onlostpointercapture=e=>{
   if(holds.get(id)===e.pointerId){holds.delete(id);button.classList.remove('down')}
  }
 }
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
  if(e.code==='Escape'&&phase==='run'){e.preventDefault();pauseGame();return}
  if(phase!=='run')return
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','KeyE','ShiftLeft','ShiftRight'].includes(e.code))return
  e.preventDefault()
  if(!e.repeat&&e.code==='Space')input.tap=true
  if(!e.repeat&&['KeyE','ShiftLeft','ShiftRight'].includes(e.code))input.tapB=true
  keys.add(e.code)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{resetInput();if(phase==='run')pauseGame()})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   resetInput()
   if(phase==='run')pauseGame()
   audio?.suspend().catch(()=>{})
  }
 })
 $('pause').onclick=pauseGame
 $('start').onclick=()=>startRun(Math.min(journal.won,9))
 $('trial').onclick=()=>trialMenu()
 $('route').onclick=()=>mapMenu(cover)
 for(const type of ['gesturestart','gesturechange','gestureend']){
  $('playing').addEventListener(type,e=>e.preventDefault(),{passive:false})
 }
}

function focusMenu(el){
 el.focus({preventScroll:true})
 if(document.body.classList.contains('using-pad'))el.scrollIntoView({block:'nearest'})
}
function dialog(tag,title,paragraphs,actions,back){
 resetInput()
 phase='dialog'
 const sheet=$('sheet')
 text($('chapter'),tag);text($('sheetTitle'),title)
 $('copy').replaceChildren(...paragraphs.map((paragraph,i)=>{
  const el=document.createElement('p')
  el.textContent=paragraph
  if(i===1)el.className='glint'
  return el
 }))
 $('buttons').replaceChildren(...actions.map(([label,action],i)=>{
  const b=document.createElement('button')
  b.textContent=label;b.onclick=action
  if(!i)b.className='gold'
  return b
 }))
 sheet.oncancel=e=>{e.preventDefault();back?.()}
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 focusMenu($('buttons').firstElementChild)
}
function album(back,selected=-1){
 const total=stampCount()
 if(selected<0)selected=chapters.findIndex((_,i)=>journal.stamps&(1<<i))
 const c=chapters[selected]
 dialog('合肥 · 巢湖  /  '+total+' 枚珍藏印章',c?c.seal:'我的印册',
  c?[c.note]:['每站有一枚朱红色印章。找到它就能读到一段地方故事。'],[['返回',back]],back)
 const stamps=document.createElement('div')
 stamps.id='album'
 for(const [i,station] of chapters.entries()){
  const seal=document.createElement('button')
  seal.disabled=!(journal.stamps&(1<<i))
  seal.setAttribute('aria-pressed',String(i===selected))
  seal.setAttribute('aria-label',seal.disabled?station.name+'未收集':station.seal)
  seal.append(seal.disabled?number(i):station.seal)
  seal.onclick=()=>album(back,i)
  stamps.append(seal)
 }
 $('copy').prepend(stamps)
 if(selected>=0){
  $('sheet').scrollTop=0
  focusMenu(stamps.children[selected])
 }
}
function mapMenu(back){
 dialog('金羽 '+goldCount()+' / 10　·　印章 '+stampCount()+' / 10','十站旅程',
  ['每站先穿环，再进箱庭。也可以直接探索箱庭。'],[['返回',back],['我的印册',()=>album(()=>mapMenu(back))]],back)
 const list=document.createElement('div')
 list.id='levels'
 for(const [i,ch] of chapters.entries()){
  const b=document.createElement('button'),n=document.createElement('b')
  const caption=document.createElement('span'),label=document.createElement('small')
  label.textContent=ch.activity
  n.textContent=number(i);caption.append(ch.name,label);b.append(n,caption)
  b.disabled=i>journal.won
  if(journal.stamps&(1<<i))b.classList.add('stamped')
  if(journal.gold&(1<<i))b.classList.add('gilded')
  b.onclick=()=>{
   const stamp=journal.stamps&(1<<i)
   dialog('第 '+number(i)+' 站  /  '+ch.name,ch.title,
     [runs[i][0]+' · '+runs[i][1]+(journal.rides[i]?'。最佳 '+rideScore(journal.rides[i]):''),goldGoal(i)+(i===4&&journal.best?'　最佳 '+seconds(journal.best):''),ch.intro,
       (stamp?'已珍藏 · ':'寻找隐藏印章 · ')+ch.seal],
     [['出发 · '+runs[i][0],()=>startRun(i)],['直达箱庭',()=>begin(i)],['返回选关',()=>mapMenu(back)]],()=>mapMenu(back))
  }
  list.append(b)
 }
 $('copy').append(list)
 $('sheet').scrollTop=0
 focusMenu(list.firstElementChild)
}
function pauseGame(){
 if(sprint){pauseSprint();return}
 const c=chapters[index]
 dialog('第 '+number(index)+' 站  /  '+c.name,'歇一会儿',[
  c.intro,goldGoal(index),c.tip,'任务完成后去终点。红印章能补满体力。'+(canSave?'':'当前浏览器无法保存进度。')],
  [['继续探索',resume],['重新挑战',()=>begin(index,practice)],practice?['更换练习',()=>trialMenu(true,index)]:['选关',()=>mapMenu(pauseGame)],
   [journal.mute?'开启音效':'关闭音效',()=>{journal.mute=!journal.mute;save();pauseGame()}],['回到标题',cover]],resume)
}
function celebrate(){
 const c=chapters[index],end=index===9
 const seal=(journal.stamps&(1<<index))?'珍藏印章 · '+c.seal:'这里还藏着一枚「'+c.seal+'」印章'
 const line=(simulation.gold?'获得金羽 · ':'再试可赢金羽 · ')+c.gold
 if(practice){
  const again=()=>trialMenu(true,index)
  dialog('箱庭练习  /  '+c.name,c.title,[c.story,line,'本次练习不修改冒险进度。'],
    [['更换练习',again],['再玩一次',()=>begin(index,true)],['回到标题',cover]],again)
  return
 }
 const record=index===4?'用时 '+seconds(simulation.elapsed)+'　最佳 '+seconds(journal.best):''
 const next=index===8?install:end?cover:()=>startRun(index+1)
 dialog('第 '+number(index)+' 站  /  '+c.name+'  ✓',end?'阿鹕飞向了星海！':c.title,
   [c.story,line,record,seal,canSave?(end?'十站旅程完成 · '+goldCount()+' 枚金羽 · '+stampCount()+' 枚印章':chapters[index+1].intro):'浏览器禁止存档，本次旅程仍可继续。'].filter(Boolean),
   [[end?'回到标题':index===8?'领取太空飞船':'下一站 · '+chapters[index+1].name,next],
    ['我的印册',()=>album(celebrate,journal.stamps&(1<<index)?index:-1)],['选关',()=>mapMenu(celebrate)],['再玩一次',()=>begin(index)]],cover)
}
function install(){
 dialog('未来大科学城  /  科幻想象','飞船已就位',
  ['把阿鹕的小太阳装入飞船能源舱，然后点火升空。','小型核聚变能源  ×  1'],
  [['安装能源并升空',()=>{
    unlock();fx('launch')
    $('sheet').close();$('takeoff').hidden=false
    phase='launch';launch=0
  }],['返回',celebrate]],celebrate)
}
