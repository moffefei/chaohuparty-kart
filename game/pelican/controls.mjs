const $=id=>document.getElementById(id)
const text=(el,str)=>{if(el.textContent!==str)el.textContent=str}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const memoryKey='beiyoo.chaohu.pelican.v1'
let canSave=true
const journal={won:0,stamps:0,mute:false}
try{
 const j=JSON.parse(localStorage.getItem(memoryKey))
 if(j&&Number.isInteger(j.won)&&j.won>=0&&j.won<=10){
  journal.won=j.won
  journal.stamps=(j.stamps|0)&1023
  journal.mute=!!j.mute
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
 const [from,to]=cues[kind]||[500,710]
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
let stickId=null,dx=0,dz=0
function sampleInput(){
 const key=(...codes)=>codes.some(k=>keys.has(k))
 input.x=dx+Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'))
 input.z=dz+Number(key('KeyS','ArrowDown'))-Number(key('KeyW','ArrowUp'))
 input.a=holds.has('act')||key('Space')
 input.b=holds.has('alt')||key('KeyE','ShiftLeft','ShiftRight')
}
function release(){
 stickId=null;dx=dz=0
 $('stick').firstElementChild.style.transform=''
}
function resetInput(){
 keys.clear();holds.clear();release()
 $('act').classList.remove('down')
 $('alt').classList.remove('down')
 input.tap=input.tapB=false;sampleInput()
}
function controls(){
 const stick=$('stick')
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
  if(e.button||stickId!==null||phase!=='run')return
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
 $('start').onclick=()=>begin(Math.min(journal.won,9))
 $('route').onclick=()=>mapMenu(cover)
 for(const type of ['gesturestart','gesturechange','gestureend']){
  $('playing').addEventListener(type,e=>e.preventDefault(),{passive:false})
 }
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
 $('buttons').firstElementChild.focus({preventScroll:true})
 sheet.scrollTop=0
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
  seal.onclick=()=>{album(back,i);$('album').children[i].focus({preventScroll:true})}
  stamps.append(seal)
 }
 $('copy').prepend(stamps)
}
function mapMenu(back){
 dialog('鹈鹕闯关  /  '+stampCount()+' 枚珍藏印章','十站旅程',
  ['通关后解锁下一站。收集红印，翻看地方故事。'],[['返回',back],['我的印册',()=>album(()=>mapMenu(back))]],back)
 const list=document.createElement('div')
 list.id='levels'
 for(const [i,ch] of chapters.entries()){
  const b=document.createElement('button'),n=document.createElement('b')
  n.textContent=number(i);b.append(n,ch.name)
  b.disabled=i>journal.won
  if(journal.stamps&(1<<i))b.classList.add('stamped')
  b.onclick=()=>{
   const stamp=journal.stamps&(1<<i)
   dialog('第 '+number(i)+' 站  /  '+ch.name,ch.title,
     [i<journal.won?ch.story:ch.intro,(stamp?'已珍藏 · '+ch.seal:'寻找隐藏印章 · '+ch.seal),ch.tip],
     [['前往这一站',()=>begin(i)],['返回选关',()=>mapMenu(back)]],()=>mapMenu(back))
  }
  list.append(b)
 }
 $('copy').append(list)
}
function pauseGame(){
 const c=chapters[index]
 dialog('第 '+number(index)+' 站  /  '+c.name,'歇一会儿',[
  c.intro,c.tip,'拿齐三枚金羽，跟着箭头前往终点。红印章藏在岔路上，能补满体力。'+(canSave?'':'当前浏览器无法保存进度。')],
  [['继续探索',resume],['重新挑战',()=>begin(index)],['选关',()=>mapMenu(pauseGame)],
   [journal.mute?'开启音效':'关闭音效',()=>{journal.mute=!journal.mute;save();pauseGame()}],['回到标题',cover]],resume)
}
function celebrate(){
 const c=chapters[index],end=index===9
 const seal=(journal.stamps&(1<<index))?'珍藏印章 · '+c.seal:'这里还藏着一枚「'+c.seal+'」印章'
 const line=end?'星际探险完成 · 30 枚金羽 · '+stampCount()+' 枚印章':seal
 const next=index===8?install:end?cover:()=>begin(index+1)
 dialog('第 '+number(index)+' 站  /  '+c.name+'  ✓',end?'阿鹕飞向了星海！':c.title,
   [c.story,line,canSave?(end?'十站旅程已完成，可以回到任意一站寻找印章。':chapters[index+1].intro):'浏览器禁止存档，本次旅程仍可继续。'],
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
