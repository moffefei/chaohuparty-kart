// One local player. All menu actions operate the same controls as touch
// and keyboard. Analogue steering stays separate from the keyboard set.
const padInput={index:null,id:'',family:'xbox',prev:null,nav:{},x:0,throttle:0,brake:false,used:false,neutral:true,heldLane:null}
const layoutKey='beiyoo.chaohu.2026.controller'
const padType=$('padType')
try{
 const pref=JSON.parse(localGet(layoutKey))
 if(['xbox','switch'].includes(pref))padType.value=pref
}catch{}
function padLabels(){
 const n=padInput.family==='switch'
 return n?{name:'Switch',start:'＋',aux:'−',left:'L',right:'R',lt:'ZL',rt:'ZR',fire:'Y',gear:'X'}:
  {name:'Xbox',start:'菜单',aux:'视图',left:'LB',right:'RB',lt:'LT',rt:'RT',fire:'X',gear:'Y'}
}
function describePad(){
 const {name,start,aux,left,right,lt,rt,fire,gear}=padLabels()
 const attached=padInput.index!==null
 $('padStatus').hidden=!attached
 if(padInput.id.startsWith('手机')){
  $('padStatus').textContent=padInput.id+' 已连接'
  $('padHelp').textContent='手机手柄已连接。方向键选车，冲刺键确认，暂停键发车或暂停，返回键退出。'
  return
 }
 $('padStatus').textContent=name+' · A 确认 · '+start+' 发车'
 $('padHelp').textContent=(attached?'已连接 '+name:'未连接 · '+name+' 布局')+'　'+start+' 发车或暂停，'+left+' 切视角，'+lt+' 刹车，标准档按住 '+rt+' 给油，A 起步和冲刺，'+fire+' 或 '+right+' 投弹，'+gear+' 释放技能。休闲骑行用 A 按铃，'+right+' 换速度，'+aux+' 看图鉴。'
}
function clearPad(){
 Object.assign(padInput,{x:0,throttle:0,brake:false,neutral:true,heldLane:null,prev:null,nav:{}})
}
padType.onchange=()=>{
 localSave(layoutKey,padType.value)
 padInput.family=padInput.id.startsWith('手机')?'xbox':padFamily(padInput.id,padType.value)
 clearPad();describePad()
}
function dropPad(index){
 if(padInput.index!==index)return
 const pauseNeeded=padInput.used
 clearPad()
 Object.assign(padInput,{index:null,id:'',used:false})
 describePad()
 if(pauseNeeded&&!splitActive)freeze()
}
function padFocus(target){
 if(!target)return
 document.querySelector('.padFocus')?.classList.remove('padFocus')
 target.classList.add('padFocus')
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
}
function cycleSelect(select,step){
 const next=Math.max(0,Math.min(select.options.length-1,select.selectedIndex+step))
 if(next===select.selectedIndex)return
 select.selectedIndex=next
 select.dispatchEvent(new Event('change',{bubbles:true}))
}
function padScrollArea(root){
 const scores=root.querySelector('.scoreSheet')
 return !scores?root:scores.scrollHeight>scores.clientHeight?scores:scores.parentElement
}
function padNavigate(root,dir){
 const el=document.activeElement
 const horizontal=dir==='right'||dir==='left',sign=dir==='right'||dir==='down'?1:-1
 if(el.tagName==='SELECT'&&horizontal){cycleSelect(el,sign);return}
 if(el===$('splitVolume')&&horizontal){
  el.value=Number(el.value)+5*sign
  el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'));return
 }
 const list=[...root.querySelectorAll('button:enabled,a[href],select:enabled,summary,#splitVolume')].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden')
 if(!list.includes(el)){padFocus(root.querySelector('button[aria-pressed=true]')||list[0]);return}
 // Use visual neighbours so the same code works on the stacked phone layout.
 // Treat the pinned actions as the row after the *whole* score sheet,
 // including the months still below the fold.
 const sheet=root.classList.contains('awards')?padScrollArea(root):null
 const remaining=sheet?Math.max(0,sheet.scrollHeight-sheet.clientHeight-sheet.scrollTop):0
 const pos=node=>{
  const r=node.getBoundingClientRect()
  return [r.x+r.width/2,r.y+r.height/2+(remaining&&node.closest('.awardActions')?remaining:0)]
 }
 const [x,y]=pos(el)
 let best,score=Infinity
 for(const b of list){
  const [u,v]=pos(b),along=sign*(horizontal?u-x:v-y),across=Math.abs(horizontal?v-y:u-x)
  if(along<5)continue
  const cost=along+across*2.35+across*across/along
  if(cost<score){best=b;score=cost}
 }
 if(best)padFocus(best)
 else if(!horizontal)padScrollArea(root).scrollBy({top:sign*112,behavior:'instant'})
}
function padMenu(dialog,p,hit,now,dt){
 const root=dialog||(onTrip?$('departure'):$('lobby'))
 if(hit('back')||hit('menu')){
  if(dialog){
   if(dialog===book){
    if(!$('longread').hidden)leaveDetails()
    else dismissCard()
   }else if(dialog===result)garage()
   else if(dialog===logbook)closeJournal()
   else dialog.close()
  }else if(onTrip)$(hit('menu')?'depart':'backRace').click()
  else if(hit('menu'))start()
  return
 }
 if(!dialog&&!onTrip){
  if(hit('view')){$('library').click();return}
  if(hit('fire')){$(familyMode?'assist':'editGrid').click();return}
  if(hit('gear')){$('guide').click();return}
  if(hit('camera')||hit('right')){
   const step=hit('right')?1:-1
   if(familyMode){playerCount=bound(playerCount+step,2,4);familySetup()}
   else setFieldCount(fieldCount+step)
  }
 }
 if(dialog===roster){
  if(hit('fire')){$('shuffleGrid').click();return}
  if(hit('right')){$('saveGrid').click();return}
 }
 if(dialog===book||dialog===logbook){
  if(hit('camera')||hit('right')){
   const k=dialog===book?['prev','next']:['older','newer']
   $(k[Number(hit('right'))]).click();return
  }
 }
 if(p.scroll)padScrollArea(root).scrollTop+=p.scroll*dt*620
 if(repeatDirection(padInput.nav,p.dir,now))padNavigate(root,p.dir)
 if(hit('ok')){
  const el=document.activeElement
  if(root.contains(el)&&el.tagName==='SELECT')cycleSelect(el,el.selectedIndex+1===el.options.length?-el.options.length:1)
  else if(root.contains(el)&&el.matches('button,a,summary'))el.click()
  else padFocus(root.querySelector('button[aria-pressed=true],button:enabled'))
 }
}
function padDrive(p,hit){
 const d=padInput
 if(hit('menu')||hit('back')){clearPad();openOptions();return}
 if(hit('camera'))chooseCamera()
 if(hit('fire')||hit('right'))throwToken()
 if(hit('gear'))buttonE.click()
 if(hit('gas')||hit('ok'))boost()
 if(hit('view')){$('sound').click();return}
 if(d.neutral){
  if(!p.x&&!p.brake&&!p.throttle)d.neutral=false
  else return
 }
 d.x=p.x;d.brake=p.brake;d.throttle=p.throttle
 if(d.heldLane&&p.dx!==d.heldLane.dir){
  const {dir,x,time}=d.heldLane
  if(!p.dx&&state.time>=time&&state.time-time<.19)state.nudge=lanes[bound(lane(x)+dir,0,2)]
  d.heldLane=null
 }
 if(p.dx&&!d.heldLane&&state.time>=0)d.heldLane={dir:p.dx,time:state.time,x:state.nudge??state.x}
}
function padCruise(hit){
 if(hit('menu'))$('rest').click()
 else if(hit('back'))$('backTrip').click()
 else if(hit('camera'))$('lookAround').click()
 else if(hit('right'))$('pace').click()
 else if(hit('view'))$('logButton').click()
 else if(hit('fire'))$('express').click()
 else if(hit('ok'))$(journey.paused||journey.finished?'rest':tripChoice.ride===3?'ring':'pace').click()
}
export let padBlocked=false
export function pollController(now,dt){
 if(document.hidden||!document.hasFocus())return
 const devices=raceDevices()
 const d=padInput
 const supported=o=>o?.connected&&o.mapping==='standard'
 let device=devices[d.index]
 if(d.index!==null&&(!supported(device)||device.id!==d.id)){dropPad(d.index);return}
 if(d.index===null){
  device=Array.from(devices).find(supported)
  if(!device){
   if(!d.unsupported&&Array.from(devices).some(o=>o?.connected)){
    d.unsupported=true
    $('padHelp').textContent='当前浏览器没有提供标准手柄布局。请换用支持标准映射的浏览器，或使用键盘和触控。'
   }
   return
  }
  d.unsupported=false
  d.index=device.index;d.id=device.id;d.family=device.phone?'xbox':padFamily(device.id,padType.value)
  describePad()
  if(!onTrip&&!state.running&&!document.querySelector('dialog[open]'))padFocus($('teams').children[chosen])
 }
 const p=readPad(device,d.family,driveManual()),prev=d.prev
 d.prev=p
 if(!prev)return // do not act on the button that made the controller visible
 const hit=k=>p[k]&&!prev[k]
 if(p.dir||p.x||p.brake||p.throttle||p.scroll||['ok','back','fire','gear','right','camera','view','menu','gas'].some(hit))d.used=true
 if(!d.used){if(!p.x&&!p.throttle&&!p.brake)d.neutral=false;return}
 const dialog=phoneLink.open?phoneLink:sprintDialog.open?sprintDialog:book.open?book:logbook.open?logbook:shelf.open?shelf:roster.open?roster:manual.open?manual:pitOptions.open?pitOptions:result.open?result:null
 if(!dialog&&onTrip&&journey)padCruise(hit)
 else if(!dialog&&!onTrip&&state.running&&!state.done)padDrive(p,hit)
 else{
  d.x=0;d.throttle=0;d.brake=false;d.heldLane=null;d.neutral=true
  padMenu(dialog,p,hit,now,dt)
 }
}
window.addEventListener('gamepaddisconnected',e=>dropPad(e.gamepad.index))
window.addEventListener('gamepadconnected',()=>{padBlocked=false})
window.addEventListener('blur',clearPad)
document.addEventListener('visibilitychange',clearPad)
document.addEventListener('pointerdown',()=>document.querySelector('.padFocus')?.classList.remove('padFocus'),true)
describePad()
