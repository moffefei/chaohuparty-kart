// Local simultaneous racing owns the controller loop only during setup,
// racing, pause and results. The original one-driver garage remains intact.
const splitSetup=$('splitSetup'),splitBreak=$('splitBreak'),splitResult=$('splitResult')
const seatColors=['#ffd14c','#63f6eb','#ff9c8d','#abaaff']
const localSeats=seatColors.map((_,i)=>({id:null,index:null,team:i,keyboard:false,online:false,keys:{},prev:null,nav:{}}))
let localCount=2,splitReady=false,setupFresh=true,setupReason='',padProblem=''
let splitCard=0
const viewKey='beiyoo.chaohu.2026.shared'
let sharedView=localGet(viewKey)==='true',temporarySplit=false
function restoreShared(){
 if(!temporarySplit)return
 temporarySplit=false;sharedView=true
}
export function splitPedal(i){
 const s=localSeats[i]
 return s.keyboard?'按住 W 给油':s.id?.startsWith('手机')?'按住油门':s.family==='switch'?'按住 ZR':'按住 RT'
}
function followPack(){
 if(!sharedView&&!temporarySplit)return
 const spread=Math.max(...cars.map(c=>c.s))-Math.min(...cars.map(c=>c.s))
 if(sharedView&&driveManual()&&spread>40){temporarySplit=true;sharedView=false}
 else if(temporarySplit&&spread<=20)restoreShared()
 else return
 for(const c of cars){c.cockpit=false;splitNotice(c,temporarySplit?'车距过远 · 暂时分屏':'已回到一屏')}
 mountSplitHud()
}
function viewButtons(){
 $('viewShared').setAttribute('aria-pressed',String(sharedView))
 $('viewMulti').setAttribute('aria-pressed',String(!sharedView))
}
function selectView(shared){
 sharedView=shared;temporarySplit=false
 if(splitBreak.open)updateSwitch()
 localSave(viewKey,shared)
 viewButtons()
 setupReason=''
 pollSeats()
}
$('viewShared').onclick=()=>selectView(true)
$('viewMulti').onclick=()=>selectView(false)
$('cancelSplit').onclick=()=>splitSetup.close()
const activeSeats=()=>localSeats.slice(0,localCount)
export const splitRects=()=>splitLayout(localCount,innerWidth,innerHeight).slice(0,localCount)
const seatViews=localSeats.map((seat,i)=>{
 const row=document.createElement('div'),tag=document.createElement('b'),logo=new Image(),pick=document.createElement('select'),device=document.createElement('span')
 row.style.setProperty('--seat',seatColors[i])
 tag.textContent='P'+(i+1)
 logo.alt='';logo.onerror=()=>{logo.hidden=true}
 for(const [n,t] of teams.entries())pick.add(new Option(teamTitle(t),n))
 pick.setAttribute('aria-label','P'+(i+1)+' 选择赛车')
 pick.onchange=()=>setSplitTeam(i,Number(pick.value))
 row.append(tag,logo,pick,device);$('splitDrivers').append(row)
 return {row,logo,pick,device}
})
function setSplitTeam(i,id){
 const other=localSeats.find(s=>s.team===id)
 if(other)other.team=localSeats[i].team
 localSeats[i].team=id
 showSplitTeams()
}
function showSplitTeams(){
 for(const [i,seat] of localSeats.entries()){
  const {row,logo,pick}=seatViews[i]
  row.hidden=i>=localCount;pick.value=String(seat.team)
  logo.hidden=false;logo.src=assets.icons[teamKey(seat.team)]
 }
 Array.from($('splitSize').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i+2===localCount)))
 $('keyboardSeat').setAttribute('aria-pressed',String(localSeats[0].keyboard))
}
function clearSeats(){
 for(const seat of localSeats){seat.keys={};seat.prev=null;seat.nav={};seat.neutral=true}
 if(splitActive)for(const c of cars){c.nudge=undefined;c.heldLane=null;cancelDrift(c)}
 held.clear();clearPad()
}
function connectedPads(){
 padProblem=''
 const pads=raceDevices()
 if(!navigator.getGamepads||padBlocked)padProblem='浏览器未开放实体手柄权限。'
 else if(pads.some(d=>d?.connected&&d.mapping!=='standard'))padProblem='有手柄未被识别为标准布局。'
 return pads
}
function pollSeats(){
 const seats=activeSeats(),devices=seatDevices(seats,connectedPads())
 let lost=false
 for(const [i,s] of seats.entries()){
  const d=devices[i],was=s.online
  if(s.keyboard){s.online=true;continue}
  if(!d||d.id!==s.id||d.index!==s.index||!was){
   if(was)lost=true
   s.keys={};s.prev=null;s.nav={};s.neutral=true
  }
  s.online=!!d
  if(d){s.index=d.index;s.id=d.id;s.family=d.phone?'xbox':padFamily(d.id,padType.value)}
 }
 const missing=seats.filter(s=>!s.online)
 splitReady=missing.length===0
 if(lost&&splitActive&&!state.done&&!splitBreak.open)pauseSplit()
 const reason=seats.map(s=>s.keyboard?'键盘':s.online?s.id.startsWith('手机')?s.id:(s.family==='switch'?'Switch':'手柄')+' '+(s.index+1):'未连接')
 const signature=JSON.stringify([reason,padProblem,splitBreak.open,splitResult.open,ready])
 if(signature!==setupReason){
  setupReason=signature
  const absent=reason.flatMap((r,i)=>r==='未连接'?['P'+(i+1)]:[]).join('、')
  for(const [i,text] of reason.entries()){
   const {device,row}=seatViews[i]
   device.textContent=text;row.classList.toggle('online',seats[i].online)
  }
  $('splitCount').textContent='就绪 '+(seats.length-missing.length)+' / '+seats.length
  $('splitHelp').textContent=(!splitReady?padProblem+(mobilePlay&&!roomHost?'同屏需外接手柄，请按一下手柄按键。':'扫码连手机或按一下实体手柄。'):'')+
   (sharedView&&splitReady?difficulty==='standard'?'车距超过 40 米暂时分屏。':'一屏自动追赶。':'')+
   (!splitReady?'':difficulty==='standard'?'长按 W / ↑、RT / ZR 或手机油门给油。':'自动巡航，按 A 或空格冲刺。')
  $('splitStart').disabled=!splitReady||!ready
  $('splitStart').textContent=!ready?'正在装配赛车':splitReady?seats.length+' 人同时发车':'还需 '+missing.length+' 个手柄'
  $('splitRestart').disabled=$('splitResume').disabled=!splitReady
  if(splitBreak.open){
   const status=$('breakInfo')
   if(!splitReady)status.textContent=absent+' 手柄已断开。'+padProblem+'重新连接并按一下按键，或返回设置。'
   else if(temporarySplit)status.textContent='临时分屏，车距缩至 20 米自动回到一屏。'
   else if($('switchView').disabled)status.textContent='相距 40 米内可切到一屏，也可重新设置。'
   else status.textContent=(sharedView?'一屏同场。':'分屏竞速。')+(driveManual()?'按住 W / ↑、RT / ZR 或手机油门行驶。':'自动给油。按菜单键或「继续」恢复比赛。')
  }
  $('splitAgain').textContent=splitReady?'再赛一场':'连接手柄'
 }
 return devices
}
function configureSplit(){
 setupReason='';clearSeats();showSplitTeams();pollSeats()
}
$('openSplit').onclick=()=>{
 if(setupFresh){
  const ids=[chosen,...opponentOrder(chosen,[1,2,4,3])]
  localSeats.forEach((s,i)=>s.team=ids[i]);setupFresh=false
 }
 viewButtons();configureSplit()
 splitSetup.showModal()
 splitSetup.scrollTop=0
 $('splitSize').children[localCount-2].focus({preventScroll:true})
}
splitSetup.onclose=()=>{clearPad();if(!splitActive&&ready)draw()}
Array.from($('splitSize').children).forEach((b,i)=>b.onclick=()=>{
 localCount=i+2;configureSplit()
})
$('keyboardSeat').onclick=()=>{
 const first=localSeats[0]
 first.keyboard=!first.keyboard
 for(const s of localSeats){s.id=null;s.index=null;s.online=false}
 configureSplit()
}
function splitMenu(dialog,p,hit,now,dt,s){
 if(hit('back')){
  if(dialog===splitBreak){resumeSplit();return}
  if(dialog===splitResult){garage();return}
  dialog.close();return
 }
 if(hit('menu')){
  if(dialog===splitSetup)$('splitStart').click()
  else if(dialog===splitBreak)resumeSplit()
  else if(dialog===splitResult)$('splitAgain').click()
  else dialog.close()
  return
 }
 if(p.scroll)padScrollArea(dialog).scrollTop+=p.scroll*dt*620
 if(repeatDirection(s.nav,p.dir,now))padNavigate(dialog,p.dir)
 if(hit('ok')){
  const el=document.activeElement
  if(dialog.contains(el)&&el.matches('button:enabled'))el.click()
  else if(el===$('splitVolume'))$('splitSound').click()
  else if(dialog.contains(el)&&el.tagName==='SELECT')cycleSelect(el,el.selectedIndex+1===el.options.length?-el.options.length:1)
  else padFocus(dialog.querySelector('button:enabled'))
 }
}
export function pollSplit(now,dt){
 if(book.open||shelf.open){
  // A held Back button that dismisses the album must not exit the results.
  for(const seat of localSeats)seat.prev=null
  pollController(now,dt)
  return
 }
 const devices=pollSeats()
 if(document.hidden||!document.hasFocus())return
 const dialog=phoneLink.open?phoneLink:sprintDialog.open?sprintDialog:splitSetup.open?splitSetup:splitBreak.open?splitBreak:splitResult.open?splitResult:null
 let menuHandled=false
 for(const [i,s] of activeSeats().entries()){
  const device=devices[i]
  if(!device)continue
  const p=readPad(device,s.family,driveManual()),prev=s.prev
  s.prev=p
  if(!prev)continue
  const hit=k=>p[k]&&!prev[k]
  if(dialog){
   if(dialog===splitSetup&&Object.keys(p).some(k=>p[k]&&!prev[k])){
    const row=seatViews[i].row
    row.classList.add('identify')
    clearTimeout(s.flash)
    s.flash=setTimeout(()=>row.classList.remove('identify'),800)
   }
   if(dialog===splitSetup&&(hit('camera')||hit('right'))){
    setSplitTeam(i,(s.team+(hit('right')?1:-1)+teams.length)%teams.length)
    continue
   }
   if(!menuHandled&&(p.dir||p.scroll||hit('back')||hit('ok')||hit('menu'))){
    splitMenu(dialog,p,hit,now,dt,s)
    if(!dialog.open)return
    menuHandled=true
   }else if(!p.dir)s.nav.dir=''
   continue
  }
  if(hit('menu')||hit('back')){pauseSplit();return}
  if(s.neutral){
   if(p.x||p.brake||p.throttle||p.gas||p.ok||p.fire||p.right)continue
   s.neutral=false
  }
  if(!sharedView&&hit('camera'))cars[i].cockpit=!cars[i].cockpit
  Object.assign(s.keys,{x:p.x,dx:p.dx,brake:p.brake,throttle:p.throttle})
  if(hit('ok')||hit('gas'))s.keys.gas=true
  if(hit('fire')||hit('right'))s.keys.fire=true
 }
}
window.addEventListener('gamepaddisconnected',e=>{
 if(!splitActive||state.done)return
 const seat=activeSeats().find(s=>!s.keyboard&&s.index===e.gamepad.index)
 if(seat){seat.online=false;pauseSplit();pollSeats()}
})
export function splitKey(e){
 if(e.altKey||e.metaKey||e.ctrlKey||splitResult.open||state.done)return
 if(splitBreak.open){
  if(e.code==='KeyP'&&!e.repeat)resumeSplit()
  return
 }
 if(e.code==='Escape'||e.code==='KeyP'){
  e.preventDefault();if(!e.repeat)pauseSplit();return
 }
 const seat=localSeats[0]
 if(!seat.keyboard)return
 if(controls[e.code]){held.add(controls[e.code]);e.preventDefault()}
 if(e.repeat)return
 if(!sharedView&&e.code==='KeyC')state.cockpit=!state.cockpit
 if(e.code==='KeyF')seat.keys.fire=true
 if(e.code==='Space'){e.preventDefault();seat.keys.gas=true}
}

function claimSplitCard(){
 if(splitCard)return false
 splitCard=collectStation(startAt+1)
 return true
}
function launchSplit(){
 pollSeats()
 if(!ready||!splitReady){if(splitResult.open)editSplit();return}
 restoreShared()
 for(const d of [splitSetup,splitBreak,splitResult])if(d.open)d.close()
 clearSeats()
 resetSeason(null);resetFair(false);blockade=null;blockadeArt(null)
 startAt=sprintStage;goal=stops[startAt+1];finishCount=0
 resetStopRun();splitCard=0
 shots=[];bursts.length=0
 cars=splitGrid(activeSeats().map(s=>s.team),stops[startAt],startAt)
 raceDistance=courseKm.section(startAt,startAt+1,cars[0].s)
 Object.assign(state,cars[0],{running:true,done:false})
 cars[0]=state
 splitActive=true
 if(grid){world.remove(grid);grid.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
 grid=gridMarks(cars,state);locate(finishLine,goal)
 $('game').classList.remove('garage','relaying')
 $('game').classList.add('running','splitting')
 $('splitHud').hidden=false
 document.activeElement.blur()
 prepare();mountSplitHud()
 silenceEffects();armAudio();fx('tick')
 playRadio(0)
 draw();last=performance.now()
}
function showSplitMusic(){
 $('splitMusic').setAttribute('aria-pressed',String(musicEnabled))
 $('splitMusic').textContent=musicEnabled?'音乐开':'音乐关'
}
$('splitMusic').onclick=()=>{
 toggleMusic();showSplitMusic()
}
function updateSwitch(){
 const spread=Math.max(...cars.map(c=>c.s))-Math.min(...cars.map(c=>c.s))
 const blocked=!sharedView&&spread>40
 $('switchView').disabled=blocked
 $('switchView').textContent=sharedView?'切到分屏':blocked?'车距过远':'切到一屏'
 $('switchView').title=blocked?'车距缩至 40 米以内可切换，也可重新设置':''
}
$('switchView').onclick=()=>{
 if(!splitBreak.open||$('switchView').disabled)return
 selectView(!sharedView)
 for(const car of cars)car.cockpit=false
 mountSplitHud();draw();updateSplitHud()
}
function pauseSplit(){
 if(!splitActive||state.done||splitBreak.open)return
 clearSeats();silenceEffects();stopRadio();showSplitMusic();updateSwitch()
 splitBreak.showModal();setupReason='';pollSeats()
}
function resumeSplit(){
 pollSeats()
 if(!splitReady||!splitBreak.open)return
 splitBreak.close();clearSeats();playRadio(0,true);last=performance.now()
}
export function exitSplit(){
 const wasActive=splitActive
 splitActive=false;restoreShared()
 for(const dialog of [sprintDialog,splitSetup,splitBreak,splitResult])if(dialog.open)dialog.close()
 if(!wasActive)return
 clearSeats();silenceEffects();stopRadio()
 $('splitHud').hidden=true
 $('splitHud').classList.remove('shared')
 $('splitCells').replaceChildren()
 sharedSeats.length=panels.length=0
 $('game').classList.remove('splitting')
 $('game').classList.toggle('relaying',familyMode)
 state.picked=null
 leaveSplitView()
}
function editSplit(){garage();$('openSplit').click()}
$('splitStart').onclick=$('splitRestart').onclick=$('splitAgain').onclick=launchSplit
$('splitExit').onclick=garage
$('splitCards').onclick=openShelf
$('splitChange').onclick=$('backToSetup').onclick=editSplit
$('splitPause').onclick=pauseSplit
$('splitResume').onclick=resumeSplit
splitBreak.oncancel=e=>{e.preventDefault();resumeSplit()}
splitResult.oncancel=e=>{e.preventDefault();garage()}

export function splitTick(dt){
 if(state.done||splitBreak.open||!splitReady)return
 const inputs=activeSeats().map(s=>s.keys)
 if(localSeats[0].keyboard){
  inputs[0].dx=Number(held.has('1'))-Number(held.has('-1'))
  inputs[0].brake=held.has('0')
  inputs[0].throttle=Number(keyboardPedal())
 }
 for(const input of inputs)input.throttle=driveManual()?(input.throttle??0):undefined
 const old=state.time
 while(dt>0&&!state.done){
  const slice=Math.min(dt,1/60)
  state.done=splitStep(slice,inputs,sharedView,claimSplitCard,seatCue)
  dt-=slice
  for(const k of inputs){k.gas=false;k.fire=false}
 }
 if(old<0&&Math.ceil(-old)!==Math.ceil(-state.time))fx(state.time>=0?'go':'tick')
 motor(!state.done,inputs)
 followPack();draw();updateSplitHud()
 if(state.done)finishSplit()
}
function finishSplit(){
 stopRadio();silenceEffects();clearSeats()
 const order=orderNow()
 $('splitField').textContent=order.length+' 人完赛'
 $('splitCards').textContent=splitCard?'卡牌 '+cardLabel(splitCard):'本局未收卡 · 看卡册'
 $('splitScore').textContent='第 '+num(startAt)+' 段 · '+sprintRoute(startAt)+' · '+sprintLength(startAt)
 $('splitOrder').replaceChildren(...order.map(c=>{
  const row=document.createElement('li')
  const place=document.createElement('b'),who=document.createElement('strong'),clock=document.createElement('em'),stats=document.createElement('small')
  place.textContent=['冠军','亚军','季军'][c.finish-1]||'第 '+c.finish+' 名'
  const seat=document.createElement('span')
  seat.style.backgroundColor=seatColors[c.grid-1]
  seat.textContent='P'+c.grid
  who.append(seat,teams[c.id][1])
  clock.textContent=c.clock.toFixed(2)+' 秒'
  stats.textContent='命中 '+c.kills+' 次 · 包裹 '+c.total+' 件 · 金环 '+c.goldRings+' 枚'
  row.append(place,who,clock,stats);return row
 }))
 fairSound('finish')
 showAwards(splitResult,awardsFor(order,state,'local'))
}
