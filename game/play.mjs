const book=$('book'),held=new Set()
const manual=$('manual'),result=$('result')
let splitActive=false,annual=false,evo=null,onTrip=false
const num=i=>String(i+1).padStart(2,'0')
const gate=i=>map.gates[i], cost=()=>evo?.coupon||(state.stage===9&&state.power)?3:5
const state={...raceGrid(0,0,1)[0],stage:0,time:0,s:0,x:0,parcels:0,total:0,power:false,cockpit:false,done:false,running:false}
let chosen=0,tour=false,grid,goal=0,startAt=0,finishCount=0,ready=false,last=0
let current=0,toastEnd=0,toastText,ctx,muted=false,cars=[],shots=[],aiRand=1
let engine,engineGain,blockade=null
function motor(on){
 if(!ctx)return
 if(!engine){
  engine=ctx.createOscillator()
  engine.type='triangle'
  engineGain=ctx.createGain();engineGain.gain.value=0
  engine.connect(engineGain).connect(ctx.destination);engine.start()
 }
 const now=ctx.currentTime
 engine.frequency.setTargetAtTime(46+state.speed*2.6+Math.sin(state.time*25)*2.2,now,.036)
 engineGain.gain.setTargetAtTime(on&&!muted&&state.time>=0?.026:0,now,.032)
}
const say=t=>{toastText=t;$('msg').textContent=t;toastEnd=state.time+1.85}
const pos=x=>x>1?'右侧':x< -1?'左侧':'中间'
const chance=()=>((aiRand=(Math.imul(aiRand,1664525)+1013904223)>>>0)/4294967296)
$('outline').setAttribute('d','M'+map.centerline.map(p=>p.join(',')).join('L')+'Z')
for(const g of map.gates){
 const c=document.createElementNS('http://www.w3.org/2000/svg','circle')
 c.setAttribute('cx',g.xz[0]);c.setAttribute('cy',g.xz[1]);c.setAttribute('r',36);c.setAttribute('fill','#fff');$('dots').insertBefore(c,$('mapRivals'))
}
function fx(note,pan=0){
 if(!ctx||muted||book.open)return
 const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner(),t=ctx.currentTime
 p.pan.value=pan;o.frequency.value=note;o.frequency.exponentialRampToValueAtTime(note*1.32,t+.09)
 g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22)
 o.connect(g).connect(p).connect(ctx.destination);o.start(t);o.stop(t+.23)
}
function selectTeam(id){
 if(id!==chosen){
  // If the new player was an opponent, put the former driver in that slot.
  bench=bench.map(i=>i===id?chosen:i)
  chosen=id;storeLineup();updateLineup()
 }
 const [key,,color,...stats]=teams[id]
 $('teamName').textContent=teamTitle(teams[id])
 $('teamIcon').src=assets.icons[key]
 $('serial').textContent='#'+num(id)
 $('spec').style.setProperty('--livery',cssColor(color))
 $('stats').innerHTML=stats.map((n,i)=>'<div>'+['极速','加速','操控'][i]+Array.from({length:5},(_,j)=>j<n?'<i class="on"></i>':'<i></i>').join('')+'</div>').join('')
 $('stats').setAttribute('aria-label','极速 '+stats[0]+' 加速 '+stats[1]+' 操控 '+stats[2]+'，满分五')
 Array.from($('teams').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===id))
 if(ready&&!state.running){chooseLivery();draw();fx(500+id*20)}
}
function mode(v){
 familyMode=v==='family';annual=v==='season';tour=v===true;showDifficulty()
 $('game').classList.toggle('relaying',familyMode)
 for(const id of ['season','dash','tour','family'])$(id).setAttribute('aria-pressed',id===(familyMode?'family':annual?'season':tour?'tour':'dash'))
 updateLineup()
 if(ready&&!state.running&&!onTrip)draw()
}
$('family').onclick=()=>mode('family')
$('season').onclick=()=>mode('season')
$('dash').onclick=()=>mode(false);$('tour').onclick=()=>mode(true)
$('guide').onclick=()=>manual.showModal();$('dismiss').onclick=()=>manual.close()
function stageInfo(){
 const i=state.stage
 $('stage').textContent=num(i)+' / 10　'+gate(i).name+' ›'
 $('name').textContent=places[i]
 $('intro').hidden=true
 $('loot').textContent=stageNotes[i].chip+(state.power?' · 已装备':'')
 $('read').textContent='查看本站卡牌 ›'
}
function orderNow(){
 return cars.slice().sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:a.finish?-1:b.finish?1:b.s-a.s)
}
let updateRaceMap
function updateHud(){
 const {s,time,coins,parcels,boost,bomb,cool}=state
 updateRaceMap()
 $('prog').style.width=100*raceDistance.progress(s)+'%'
 $('roadLeft').textContent='剩 '+raceDistance.label(s)
 $('position').textContent=familyMode?'第 '+(state.stage+1)+' 棒':cars.length===1?Math.max(0,time).toFixed(1)+'s':orderNow().indexOf(state)+1
 $('count').hidden=time>.42
 $('count').classList.toggle('above',time< -1.2&&!reduce&&!state.cockpit)
 if(time<=.65)$('count').textContent=time<0?Math.ceil(-time):'GO!'
 $('velocity').textContent=Math.round(state.speed*3.6)
 $('pedal').classList.toggle('pressed',held.has('pedal'))
 $('cash').textContent=coins
 $('boxtally').textContent=(state.shield>0?'护盾 '+Math.ceil(state.shield)+'s':state.slip>.72?'尾流加速':'包裹 '+parcels+'/3')+' · '+Math.max(0,time).toFixed(1)+'s'
 const priming=time<0,perfect=time>=-.35
 const stopped=driveManual()&&time>=0&&state.speed<.3&&!state.done
 $('startLight').hidden=!priming&&!stopped
 if(stopped){$('startLight').classList.remove('hot');$('startLight').textContent=throttleHint()}
 $('power').classList.toggle('primed',priming&&time>=-1&&!state.launch)
 if(priming){
  $('power').disabled=time< -1||!!state.launch
  $('power').textContent=state.launch?'已就绪':time< -1?'起步':'点火！'
  $('startLight').textContent=state.launch?(state.launch>1?'完美起步':'起步喷射'):time< -1?driveManual()?throttleHint():'倒数到 1 时点火':perfect?'现在！':padInput.id.startsWith('手机')?'按冲刺点火':padInput.used?'按 A 点火':mobilePlay?'点右下角「点火」':'按空格点火'
  $('startLight').classList.toggle('hot',state.launch>1||!state.launch&&perfect)
 }else{
  $('power').disabled=!!state.drone||state.ban>0||coins<cost()||boost>0||state.hit>0
  $('power').textContent=state.drone?'飞行中':state.ban>0?'封锁中':boost>0?'加速 '+boost.toFixed(1)+'s':'加速 '+cost()+'币'
 }
 $('fire').disabled=state.ban>0||time<0||!bomb||cool>0||state.hit>0
 const target=lockOn(state,sameRoad(state,cars))
 const dir=target&&!nearMonster(target)&&target.s<s?'后投':'前投'
 $('ammo').textContent='Token ×'+bomb+'\n'+(state.ban>0?'封锁中':cool>0?cool.toFixed(1)+'s':bomb?dir:'待补给')
 const compact=(state.ban>0?'封锁中':cool>0?cool.toFixed(1)+'s':bomb?dir:'补给')+'\n×'+bomb
 if($('ammo').dataset.compact!==compact)$('ammo').dataset.compact=compact
 $('fire').setAttribute('aria-label',state.ban>0?'Token 炸弹暂时封锁':'Token 炸弹 '+dir+' 剩余 '+bomb+' 枚')
 if(familyMode){
  const delay=Math.max(0,Math.ceil(state.cheerAt-time))
  $('fire').disabled=priming||delay>0
  $('fire').title='副驾助威 F · 护盾和冲刺'
  $('ammo').textContent=priming||!delay?'助威':'助威 '+delay+'s'
  $('fire').setAttribute('aria-label','副驾助威'+(delay?'，还需 '+delay+' 秒':''))
 }
 blockadeHud(blockade,state,shots.some(b=>b.route===state.detour&&b.aim===state&&Math.abs(b.toX-state.x)<2.4))
 // Keep the tunnel roof clear for the station signs and swimmers.
 const feature=courseFeature(s,72)
 $('bottom').classList.toggle('tunnel',feature===metroRun||feature===lakeRun)
 $('msg').hidden=time>=toastEnd||time<0
 if(time<toastEnd&&$('msg').textContent!==toastText)$('msg').textContent=toastText
 const drift=state.drift
 if(drift?.level&&time>=toastEnd){
  $('msg').textContent=drift.level===2?'金焰 · 松手强喷':'蓝焰 · 松手喷射'
  $('msg').hidden=false
 }
 if(evo)seasonHud()
 const branch=state.detour
 if(branch?.height){
  const height=Math.round(shorePose(branch,s).y)
  if(height>0)$('boxtally').textContent='滑翔高度 '+height+' m · '+state.rings+' 环'
 }
 const turnoff=junctions.find(f=>f.start>s&&f.start-s<86)
 if(turnoff||branch){
  let cue
  if(turnoff){
   cue=(turnoff.height?'右道取伞 ↗ ':'右转上栈道 ↗ ')+raceDistance.label(s,turnoff.start)
  }else{
   const gate=evo?.gates[evo.index]
   const next=gate&&gate.d<branch.end&&gate.d<(branch.rings[state.nextRing]?.d??Infinity)?gate:branch.rings[state.nextRing]
   const direct=next?(next.x-state.x>1.98?'向右 →':next.x-state.x< -1.98?'← 向左':'保持方向'):'即将并道'
   cue=branch.name+' · '+direct+'　'+state.rings+'/'+branch.rings.length
  }
  $('msg').textContent=cue;$('msg').hidden=false
  return
 }
 if(evo)return
 // Keep the flight hint until the approach to the underground station.
 const nearStation=s>=metroRun.start-20&&s<=metroRun.end-metroRun.ramp/2
 const label=feature===metroRun&&!nearStation?null:feature?.label
 $('name').textContent=hefeiNameAt(s)||label||byLake(s)||places[state.stage]
 const next=items.find(o=>o.d>s&&!o.used&&(o.type==='box'||o.type==='soft'))
 if(!drift?.level&&time>=toastEnd&&next&&next.d-s<(state.power&&state.stage===1?225:74)){
  const direction=next.x-state.x
  const guide=Math.abs(direction)<1.6?'保持车道':direction>0?'向右 →':'← 向左'
  $('msg').textContent=(next.type==='soft'?'软包':'硬箱')+' · '+pos(next.x)+'　'+(state.stage===7&&!state.power?'刹车验收':guide)
  $('msg').hidden=false
  if(state.power&&state.stage===2&&!next.warned){fx(620,clamp(direction/3.55,-1,1));next.warned=true}
 }
}
function chooseCamera(){
 if(!ready||!state.running)return
 state.cockpit=!state.cockpit
 $('cam').setAttribute('aria-label',state.cockpit?'切换到跟车视角':'切换到驾驶舱')
 draw()
}
function pause(monthIndex){
 if(splitActive){pauseSplit();return}
 quietFair()
 closePlayer()
 const readingMonth=Number.isInteger(monthIndex)
 if(book.open||manual.open||(result.open&&!readingMonth&&!shelf.open))return
 held.clear();clearPad();cancelDrift(state);motor(false)
 if(readingMonth||evo)monthCard(readingMonth?monthIndex:Math.max(0,evo.index-1))
 else news(state.stage)
 $('resume').textContent=pitOptions.open?'返回选项':shelf.open?'返回卡册':result.open?'返回成绩':state.running?'继续驾驶':ready?'返回选车':'返回'
 $('reset').hidden=onTrip||!ready||result.open
 $('exit').hidden=!state.running||result.open||shelf.open
 $('reset').textContent=state.running?'重新开赛':inCalendar?'年度进化':'本站冲刺'
 book.showModal()
}
function clearRaceMap(){
 updateRaceMap=null
 $('mapRivals').replaceChildren()
 $('map').classList.remove('racing')
 $('map').setAttribute('aria-label','环巢湖赛道进度')
}
function garage(){
 closeOptions()
 clearRaceMap()
 if(splitActive)exitSplit()
 quietFair();fairArt(0,0,false)
 $('bottom').classList.remove('carried')
 stopRadio();$('raceCards').hidden=true
 blockade=null;blockadeArt(null);blockadeHud(null,state,false)
 resetSeason(null)
 if(book.open)book.close()
 if(result.open)result.close()
 Object.assign(state,raceGrid(chosen,0,1)[0],{s:0,x:0,time:0,detour:null,running:false,done:false,stage:0,cockpit:false,power:false})
 held.clear();cars=[];shots=[];bursts.length=0
 if(grid)grid.visible=false
 motor(false);$('game').classList.add('garage');$('game').classList.remove('running')
 $('startLight').hidden=$('warning').hidden=$('count').hidden=$('hint').hidden=true
 $('start').focus({preventScroll:true});selectTeam(chosen)
}
function start(i=annual||tour||familyMode?0:sprintStage,passing=false){
 if(!ready)return
 closeOptions();mixedRun=false;showDifficulty()
 if(!annual&&!tour&&!familyMode){sprintStage=i;updateLineup()}
 if(shelf.open)shelf.close()
 if(book.open)book.close()
 if(result.open)result.close()
 try{ctx??=new AudioContext();ctx.resume()}catch{}
 if(!passing){legs.length=0;resetStopRun()}
 $('fire').title='投掷 Token 炸弹 F'
 $('raceCards').hidden=false
 $('runCount').textContent=earned.count
 resetFair(passing);playRadio(familyMode?2:0,passing)
 clearPad();held.clear();shots=[];bursts.length=0;aiRand=Date.now()>>>0
 startAt=i;finishCount=0;goal=tour?length:stops[i+1]
 resetSeason(annual&&i===0?seasonRun(stops[0],goal):null)
 cars=raceGrid(chosen,stops[i],familyMode?1:fieldCount,bench)
 raceDistance=courseKm.section(i,tour?map.gates.length:i+1,cars[0].s)
 for(const c of cars)Object.assign(c,{lastJunction:null,detour:null,flights:0,piers:0,goldRings:0,rings:0,nextRing:0})
 const slot=cars.findIndex(c=>c.id===chosen)
 $('rank').classList.toggle('timeTrial',cars.length===1)
 $('fieldTotal').textContent=familyMode?' / '+playerCount:cars.length===1?' 计时':' / '+cars.length
 Object.assign(state,cars[slot],{stage:i,time:-3,nudge:undefined,cheerAt:0,prevCoin:null,prevBank:null,chainSize:0,streaks:0,collectedCoins:0,total:0,parcels:0,power:false,done:false,running:true})
 cars[slot]=state;resetDrift(state)
 updateRaceMap=mountRaceMap($('map'),cars,state,s=>road.getPointAt(wrap(s)/length),scale)
 const supply=startSupply(state,carried)
 // Compare solo runs against the same course hazards on each restart.
 let soloSeed=2026+i
 const soloRoll=()=>((soloSeed=(Math.imul(soloSeed,1664525)+1013904223)>>>0)/4294967296)
 blockade=blockadeRoute(stops[i],goal,evo?.gates,cars.length===1?soloRoll:Math.random)
 blockade.marks=familyMode?[]:shoreMarks(blockade.marks,junctions)
 if(familyMode&&assisted)state.shield=12
 if(grid){world.remove(grid);grid.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
 grid=gridMarks(cars,state)
 locate(finishLine,goal)
 $('cam').setAttribute('aria-label',state.cockpit?'切换到跟车视角':'切换到驾驶舱')
 $('game').classList.remove('garage');$('game').classList.add('running')
 $('steer').hidden=$('power').hidden=$('hint').hidden=false
 document.activeElement.blur()
 prepare();stageInfo();say(familyMode?'第 '+(i+1)+' 棒 · 副驾可按助威':supply?'起跑 · '+supply:padInput.id.startsWith('手机')?'冲刺加速 · 投弹攻击':padInput.used?padLabels().fire+' 投弹 · '+padLabels().left+' 切视角':evo?'撞牌收卡 · 按住转向，松手喷射':matchMedia('(pointer:coarse)').matches?'点 Token 投弹 · 左右切道':'F 投 Token 炸弹 · 空格加速')
 toastEnd=!supply&&driveManual()?0:2.6;last=performance.now();fx(400);updateHud();draw()
}
function finish(){
 state.done=true;held.clear();motor(false);stopRadio()
 const order=orderNow()
 $('awardMode').textContent=familyMode?'家庭接力':cars.length===1?'单车计时':evo?'年度进化':tour?'环湖十站':'单站冲刺'
 $('awardTime').textContent=familyMode?(legs.length+1)+' / '+playerCount+' 棒':state.clock.toFixed(2)+' 秒'
 $('awardCourse').textContent=tour?'合肥滨湖出发 · '+courseKm.lap:
  (evo?'合肥滨湖 · 12 道月份门':'第 '+num(startAt)+' 段 · '+sprintRoute(startAt))+' · '+sprintLength(startAt)
 $('scoreline').textContent='命中 '+state.kills+' 次 · 包裹 '+state.total+' 件'
 $('standings').innerHTML=order.map((c,i)=>{
  const [key,name]=teams[c.id]
  return '<li class="'+(c===state?'mine':'')+'"><b>'+num(i)+'</b><img alt="" src="'+assets.icons[key]+'">'+name+(c===state?' · 你':'')+'<em>'+(c.finish?c.clock.toFixed(2)+' s':'距终点 '+raceDistance.label(c.s))+'</em></li>'
 }).join('')
 if(evo)seasonScore()
 else $('scoreline').textContent+=' · 收到 '+visitedStops.size+' 张知识卡'
 if(!familyMode&&cars.length===1)$('scoreline').textContent=recordSolo(state.clock)
 if(state.launch)$('scoreline').textContent+=state.launch>1?' · 完美起步':' · 起步喷射'
 $('scoreline').textContent+=' · 躲开 '+blockade.dodges+' 枚封杀弹 · 拦截 '+blockade.deflected+' 枚'
 if(state.flights||state.piers)$('scoreline').textContent+=' · 滑翔 '+state.flights+' 次 · 栈道 '+state.piers+' 段 · 金环 '+state.goldRings+' 枚'
 $('nextAssist').hidden=true
 $('again').textContent='再赛一场'
 $('switch').textContent=familyMode?'车库':'换车'
 if(familyMode)relayResult()
 $('runSummary').textContent=(familyMode?'全家':'本局')+'收卡 '+earned.count+' 张 · 首次收藏 '+earned.newCount+' 张'+(familyMode?'': ' · 连收冲刺 '+state.streaks+' 次')
 $('recapCards').textContent='本局卡牌 '+earned.count
 fairResult()
 showAwards(result,awardsFor(order,state,familyMode?'relay':'solo',legs.length,legs.length===playerCount))
}
function nearMonster(aim){
 if(state.detour)return
 return items.find(o=>o.type==='monster'&&!o.used&&o.d>state.s+9&&o.d<state.s+48&&Math.abs(o.x-state.x)<1.8&&(!aim||aim.s<state.s||aim.s>o.d))
}
function throwToken(){
 if(familyMode){
  if(fairAct())return
  if(!book.open&&cheerFor(state)){fair.cheers++;say('助威成功！护盾 + 冲刺');fx(1200)}
  return
 }
 if(!ready||!state.running||state.done||state.time<0||book.open)return
 const b=shoot(state,sameRoad(state,cars),shots)
 if(b){
  b.route=state.detour
  const monster=nearMonster(b.aim)
  if(monster){
   b.aim=null;b.end=monster.d;b.toX=monster.x
  }
  fx(200);say(b.aim?'锁定 '+teams[b.aim.id][1]:monster?'瞄准幻觉怪':'Token 炸弹已投出')
 }
}
function boost(){
 if(fairAct())return
 if(state.time<0&&state.running&&!book.open){
  if(primeLaunch(state))fx(state.launch>1?1120:780)
  return
 }
 if(state.drone||state.ban>0||!state.running||state.done||book.open||state.time<0||state.hit||state.coins<cost()||state.boost>0)return
 state.coins-=cost();state.boost=2.5;fx(320)
 if(evo)evo.coupon=false
}
export function dismissCard(){
 if(!$('photo99').hidden){$('closeZoom').click();return}
 book.close();held.clear();last=performance.now()
}
book.addEventListener('cancel',e=>{
 if(!$('photo99').hidden){e.preventDefault();$('closeZoom').click();return}
 if(!$('longread').hidden){e.preventDefault();leaveDetails()}

})
book.onclose=()=>{if(/^#station-/.test(location.hash))history.replaceState(null,'',location.href.split('#')[0]);last=performance.now();held.clear()}
result.oncancel=e=>{e.preventDefault();garage()}
$('switch').onclick=$('exit').onclick=garage
$('again').onclick=()=>{
 if(!familyMode)return start(startAt)
 if(legs.length===playerCount)start()
 else start(legs.length,true)
}
$('prev').onclick=()=>flip(-1);$('next').onclick=()=>flip(1)
$('reset').onclick=()=>{if(state.running)start(startAt,familyMode&&legs.length>0);else if(inCalendar){mode('season');start()}else{mode(false);start(current)}}
$('resume').onclick=()=>dismissCard()
$('start').onclick=()=>start();$('fire').onclick=throwToken;$('power').onclick=boost
for(const id of ['wallet','stage','hint'])$(id).onclick=pause
$('cam').onclick=chooseCamera
$('sound').onclick=()=>{
 muted=!muted
 if(muted)quietFair()
 $('wave').setAttribute('d',muted?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8M19 5q6 7 0 14')
 $('sound').setAttribute('aria-label',muted?'开启音效':'关闭音效')
}
for(const b of document.querySelectorAll('[data-go]')){
 const k=b.dataset.go
 let downAt,touchX
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);downAt=state.time;touchX=state.x;held.add(k)}
 b.onlostpointercapture=b.onpointercancel=()=>held.delete(k)
 b.onpointerup=()=>{
  if(held.has(k)&&(k==='1'||k==='-1')&&state.time-downAt<.19)state.nudge=lanes[bound(lane(touchX)+Number(k),0,2)]
  held.delete(k)
 }
}
let lanePress
const controls={KeyW:'w',ArrowUp:'up',ArrowLeft:'-1',KeyA:'-1',ArrowRight:'1',KeyD:'1',ArrowDown:'0',KeyS:'0'}
document.addEventListener('keydown',e=>{
 if(phoneLink.open)return
 if(splitActive){splitKey(e);return}
 if(sprintDialog.open||$('splitSetup').open||onTrip||shelf.open||roster.open||e.target===sizeControl||e.target===radioVolume)return
 if(e.metaKey||e.ctrlKey||e.altKey||manual.open||result.open)return
 if(e.code==='KeyP'&&!e.repeat){
  if(book.open){if($('longread').hidden)dismissCard()}
  else if(pitOptions.open)pitOptions.close()
  else if(state.running)openOptions()
  else pause()
  return
 }
 if(pitOptions.open)return
 if(book.open||!ready)return
 if(!state.running){
  const n=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5})[e.code]
  if(n&&(e.target===document.body||e.target.closest('#teams'))){e.preventDefault();selectTeam((chosen+teams.length+n)%teams.length);$('teams').children[chosen].focus()}
  if(e.code==='Enter'&&document.activeElement===document.body)start()
  return
 }
 if(controls[e.code]){
  if(!e.repeat&&Math.abs(Number(controls[e.code]))===1&&state.time>=0)
   lanePress={code:e.code,x:state.nudge??state.x,time:state.time}
  held.add(controls[e.code]);e.preventDefault()
 }
 if(e.code==='Space'&&e.target.closest('button,a')&&(!fair.flight||e.target.closest('#tuner')))return
 if(e.code==='Space')e.preventDefault()
 if(e.repeat)return
 if(e.code==='KeyC')chooseCamera()
 if(e.code==='Escape'){e.preventDefault();openOptions()}
 if(e.code==='KeyE')useGear()
 if(e.code==='KeyF')throwToken()
 if(e.code==='Space')boost()
})
document.addEventListener('keyup',e=>{
 const dir=controls[e.code]
 if(lanePress?.code===e.code){
  const dt=state.time-lanePress.time
  if(held.has(dir)&&dt>=0&&dt<.19)state.nudge=lanes[bound(lane(lanePress.x)+Number(dir),0,2)]
  lanePress=undefined
 }
 held.delete(dir)
})
function freeze(){held.clear();if(splitActive){pauseSplit();return}if(onTrip){restTrip();return}if(state.running&&!book.open&&!state.done)openOptions()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()})
window.addEventListener('blur',freeze)
function grab(a){
 const {stage:i,power}=state
 const gap=Math.abs(state.x-a.x)
 const pkg=a.type==='box'||a.type==='soft'
 const arm=pkg&&power&&a.type==='box'&&(i===0||i===3)
 const wide=pkg&&power&&i===5&&a.type==='box'
 let caught=gap<(arm?8:wide?4.8:1.64)
 if(pkg&&i===7&&!power&&state.speed>17)caught=false
 a.used=true;a.obj.visible=false
 if(pkg&&!caught&&power&&i===4){
  a.d+=44;a.used=false;locate(a.obj,a.d,a.x);state.power=false;stageInfo();say('补拍一次 · 目标重新出现');return
 }
 if(pkg&&!caught&&power&&i===6){caught=true;state.power=false;stageInfo()}
 if(a.type==='coin'&&evo){
  if(caught)evo.manual++
  else caught=assistCoin(evo,gap)
 }
 if(pkg&&fairPower(fair,'clone',state.time))caught=true
 if(a.type==='coin'&&fairPower(fair,'magnet',state.time))caught=true
 if(!caught){if(pkg)say('漏掉一件 · 还有机会');return}
 if(a.type==='coin'){
  fairCoins(fairPower(fair,'double',state.time)?2:1)
  if(coinStreak(state,a)){say('连收 5 币 · 免费冲刺！');fx(1318)}
  else fx(780+state.chainSize*36)
  return
 }
 if(a.type==='chip'){
  state.power=true;stageInfo();fx(1160)
  const picked=!evo&&!visitedStops.has(i)
  if(picked){visitedStops.add(i);say('收下 '+cardLabel(collectStation(i+1)))}
  if(!picked)say('已装备 · '+stageNotes[i].chip)
  return
 }
 state.parcels++;state.total++;fx(1380);say((arm?'自动接单':'成功接住')+' · '+state.parcels+' / 3')
}
function encounter(c,a){
 if(a.type==='drone'){
  if(c===state&&fair.flight)return
  if(catchDrone(c,a)){
   cancelDrift(c)
   if(c===state){
    $('partyMsg').textContent='六轴无人机起飞，可以左右调整落点'
    fairSound('jump')
   }
  }
  return
 }
 const gap=Math.abs(c.x-a.x)
 const reach=c===state&&a.type==='bomb'&&relayReach(evo,gap)
 if((a.used&&a.type!=='coin')||(gap>1.68&&!reach))return
 if(a.type==='bomb'){
  c.bomb=Math.min(3,c.bomb+1)
  if(c===state){fx(727);say(reach&&gap>1.68?'机械臂 · 邻道补弹':'Token 炸弹补给')}
 }else if(a.type==='shield'){
  c.shield=12
  if(c===state){fx(1040);say('已装备防护盾')}
 }else if(a.type==='monster'||a.type==='block'){
  if(c===state&&state.stage===8&&state.power){state.power=false;stageInfo();c.shield=1}
  const r=impact(c,.85)
  if(c===state&&r!=='miss'){fx(120);say(r==='block'?'护盾已拦截':a.type==='monster'?'幻觉怪 · 减速':'碰到路障 · 减速')}
  bursts.push({s:a.d,x:a.x,blast:0})
 }else if(c!==state){
  if(a.type==='coin')c.coins++
  return
 }else return
 a.used=true
}
function report(b,c,hit){
 if(b.owner===state||c===state){
  const name=teams[(c===state?b.owner:c).id][1]
  say(hit==='block'?(c===state?'护盾拦截成功':name+' 挡住了炸弹'):c===state?name+' 命中你':'命中 '+name)
  fx(hit==='block'?700:110)
 }
}
function step(dt){
 if(book.open||pitOptions.open||state.done)return
 const a=state,previous=a.time
 a.time+=dt
 if(previous<0){
  if(a.time>=0&&startJet(a))say(a.launch>1?'完美起步！':'起步喷射')
  if(Math.ceil(-previous)!==Math.ceil(-a.time))fx(a.time>=0?960:450)
  return
 }
 if(evo){
  evo.active=Math.max(0,evo.active-dt)
  sweepHazards(evo,a,a.detour?[]:items,shots,(s,x)=>{
   bursts.push({s,x,route:a.detour,blast:0});fx(940);say('核验雷达 · 已拦截')
  })
 }
 fairTick()
 let turn=Number(held.has('1'))-Number(held.has('-1'))
 if(!turn)turn=padInput.x
 const brake=held.has('0')||padInput.brake
 const burst=!a.drone&&!a.detour?.height&&driftStep(a,Math.abs(turn)>.5?turn:0,brake,dt)
 if(burst){say(burst);fx(a.drift.jetLevel===2?820:580)}
 if(turn||Math.abs(a.nudge-a.x)<.12)a.nudge=undefined
 if(a.nudge!==undefined)turn=clamp((a.nudge-a.x)*.95,-1,1)
 if(familyMode&&assisted&&!a.drone)turn=fairAim(a,turn)
 if(a.stage===3&&a.power&&!turn&&!a.detour&&!a.drone){
  const target=items.find(o=>!o.used&&o.type==='box'&&o.d>=a.s&&o.d-a.s<78)
  if(target)turn=clamp((target.x-a.x)*.8,-1,1)
 }
 for(const obj of items)if(!obj.used&&obj.type==='monster')obj.x=clamp(obj.home+1.48*Math.sin(a.time*2.35+obj.d),-4.4,4.4)
 for(const c of cars){
  if(c.finish)continue
  const before=c.s,air=c.drone
  if(c.fairLift&&state.time-c.fairLift.start>=c.fairLift.duration)c.fairLift=null
  const branch=c.detour||junctions.find(f=>before<f.start&&before>f.start-60)
  const field=sameRoad(c,cars),prior=shots.length
  let dir=c===a?turn:driveAI(c,field,c.detour||air?[]:items,shots,a.time,dt,chance)
  if(c!==a){
   if(shots.length>prior)shots.at(-1).route=c.detour
   const aim=shoreTarget(c,branch)
   if(aim!==undefined)dir=clamp((aim-c.x)*.92,-1,1)
  }
  const slip=field.some(t=>t!==c&&!t.drone&&!t.finish&&t.s>before+4&&t.s<before+16&&Math.abs(t.x-c.x)<1.4)
  // Smooth catch-up, never teleport or change a recorded finish.
  const gap=a.s-c.s
  const catchUp=clamp((gap-13)*.095,-3.75,10)*(goal-a.s<86?.34:1)
  // A full tour includes ten stages of pickups, jets and gliding. Keep its
  // cruise near nine minutes without slowing sprints or weakening boosts.
  const cruise=tour?26:30
  const pace=c===a?(familyMode&&assisted?24:cruise):cruise-1.1+Math.sin(c.grid*4+a.time*.58)*2.1+catchUp
  const braking=c===a&&brake
  const onFork=c.detour
  moveCar(c,dir,braking,dt,onFork?.height?pace+4:coursePace(c.s,pace),slip,c===a&&driveManual()?(keyboardPedal()?1:padInput.throttle):undefined)
  const result=passJunction(c,before,branch)
  if(c===a&&result){
   if(result==='fork'){cancelDrift(a);fx(660,.65)}
   if(result==='gold')fx(910+70*c.rings)
   if(result==='jet'){say('穿环成功 · 并道喷射！');fx(1210)}
   if(result==='merge')say('回到主路 · 穿过 '+a.rings+' 环')
  }
  if(onFork||c.detour){
   // The two roads have different pickup pools. Ground couriers do not
   // silently reappear if the player flies past them.
   if(c===a)for(const o of items)if(o.d<=c.s&&o.d>before&&['box','chip','soft'].includes(o.type))o.used=true
   continue
  }
  if(air){
   if(c===a&&air.age-dt<air.duration*.605&&air.age>=air.duration*.605){
    $('partyMsg').textContent='降落伞打开'
    fairSound('trick')
   }
   if(c===a&&!c.drone){
    $('partyMsg').textContent='平稳着陆'
    fairSound('land');say('平稳着陆！')
   }
  }else{
   crossFair(c,before)
   if(crossPad(c,before,braking)&&c===a){say('算力加速带 · 免费喷射');fx(840)}
   for(const obj of items){
    if(obj.d<=before||obj.d>c.s||(obj.used&&obj.type!=='coin'))continue
    if(c===a&&['chip','soft','box','coin'].includes(obj.type))grab(obj)
    else encounter(c,obj)
    if(c.drone)break
   }
  }
  if(c.s>=goal)c.clock=a.time-(c.s-goal)/c.speed
 }
 for(const c of cars.filter(c=>!c.finish&&c.s>=goal).sort((a,b)=>a.clock-b.clock)){
  c.finish=++finishCount;c.s=goal
 }
 // Allow a genuine airborne pass, then restore normal contact on landing.
 for(const c of cars){
  if(c.drone)continue
  const flight=c===a?fair.flight:c.fairLift
  c.jumpHeight=flight?fairPose(flight,a.time).height:0
 }
 if(!cars.some(c=>c.detour))separate(cars)
 else for(const route of new Set(cars.map(c=>c.detour)))separate(cars.filter(c=>c.detour===route))
 for(let i=bursts.length-1;i>=0;i--)if((bursts[i].blast+=dt)>.43)bursts.splice(i,1)
 for(let i=shots.length-1;i>=0;i--){
  const b=shots[i]
  if(!fly(b,dt,cars.filter(c=>c.detour===b.route),report))continue
  if(!b.route)for(const o of items)if(!o.used&&o.type==='monster'&&Math.abs(o.d-b.s)<6&&Math.abs(o.x-b.x)<2.9){
   o.used=true
   if(b.owner===a){say('清除幻觉怪 · +2 币');a.coins+=2}
  }
  bursts.push({s:b.s,x:b.x,route:b.route,blast:0});shots.splice(i,1)
 }
 const radar=!!(evo?.gear[1]&&evo.active>0)
 const signal=stepBlockade(blockade,a,cars,dt,radar)
 if(signal){
  if(signal==='warn'&&camera.aspect<1&&blockade.active.x){
   blockade.active.side=Math.sign(blockade.active.x)
  }
  if(signal==='warn'||signal==='throw')fx(signal==='warn'?373:553,blockade.active.side*.95)
  else{
   if(signal==='radar')evo.saved++
   fx(signal==='sealed'?102:896)
  }
 }
 if(evo)passMonth()
 if(a.finish){finish();return}
 if(a.s>=stops[a.stage+1]){
  a.stage++;a.power=false;a.parcels=0;prepare();stageInfo();say('第 '+num(a.stage)+' 站 · '+gate(a.stage).area);fx(945)
 }
}
function tick(now){
 let dt=Math.min(.24,Math.max(0,(now-last)/1000));last=now
 if(splitActive||splitSetup.open)pollSplit(now,dt)
 else pollController(now,dt)
 if(splitActive)splitTick(dt)
 else if(onTrip)tickTrip(dt)
 else if(state.running&&!book.open&&!pitOptions.open&&!state.done){
  while(dt>0&&!state.done&&!book.open&&!pitOptions.open){const d=Math.min(dt,1/60);step(d);dt-=d}
  motor(!book.open&&!pitOptions.open&&!state.done);updateHud();fairHud();draw()
 }
 requestAnimationFrame(tick)
}
$('webglHelp').querySelector('button').onclick=()=>$('webglHelp').close()
function fallback(err){
 if(!roomHost)closeOptions()
 else if(pitOptions.open)pitOptions.close()
 clearRaceMap()
 $('bootTrouble').hidden=true
 exitSplit()
 stopRadio()
 blockade=null;blockadeHud(null,state,false)
 if(roster.open)roster.close()
 if(onTrip)resetTour()
 if(book.open)book.close()
 resetSeason(null)
 if(result.open)result.close()
 motor(false);console.warn(err);ready=false;state.running=false
 $('game').className='reading'
 mobileOnlyRoom()
 $('lobby').hidden=true
 $('game').style.setProperty('--lake','url("'+assets.lake+'")')
 $('name').textContent='AI 2026';$('intro').hidden=false;$('intro').textContent='环湖十站 · 阅读模式'
 for(const id of ['wait','steer','weapons','hint','rank','warning','count','startLight','hud','msg'])$(id).hidden=true
 $('stage').textContent='浏览十站年鉴'
 $('cam').disabled=$('pause').hidden=true;$('help').textContent='3D 不可用 · 仍可翻卡'
 syncMode()
 if(!document.querySelector('dialog[open]')&&!location.hash)$('webglHelp').showModal()
}
initScene().then(()=>{
 draw()
 return new Promise(resolve=>requestAnimationFrame(()=>{draw();requestAnimationFrame(resolve)}))
}).then(()=>{
 if(renderer.getContext().isContextLost())throw Error('WebGL initialization failed')
 ready=true;$('bootTrouble').hidden=true;$('wait').hidden=true;$('start').hidden=false
 canvas.addEventListener('webglcontextlost',()=>fallback('WebGL context lost'))
 syncMode();readLocation()
 last=performance.now();requestAnimationFrame(tick)
}).catch(e=>{fallback(e);readLocation();})
