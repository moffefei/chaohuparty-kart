const visits=modelStops(modelYear,stops),logbook=$('logbook')
const tripChoice={animal:0,ride:3}
let journey=null,turnTo=0,wasResting=false
const travelHash=()=>location.hash==='#travel'||/^#models-(0[1-9]|1[0-2])$/.test(location.hash)
function fillChoices(id,values,key){
 for(const [i,value] of values.entries()){
  const b=document.createElement('button')
  b.type='button'
  const img=new Image(),s=document.createElement('span')
  img.alt='';s.textContent=value==='景区观光三轮车'?'观光三轮':value;
  b.setAttribute('aria-label',value);b.title=value;b.append(img,s)
  b.setAttribute('aria-pressed',i===tripChoice[key])
  b.onclick=()=>{
   tripChoice[key]=i
   for(const [n,option] of Array.from($(id).children).entries())option.setAttribute('aria-pressed',i===n)
   tripNames();paintTrip()
  }
  $(id).append(b)
 }
}
fillChoices('critters',companions,'animal')
fillChoices('rides',leisureRides,'ride')
function tripNames(){
 const names=$('passenger').querySelectorAll('span')
 names[0].textContent=isAhu()?'阿鹕':companions[tripChoice.animal]
 $('tripTitle').querySelector('p').textContent=!ready?'按月翻阅模型年鉴，也能阅读已解锁的卡。':tripChoice.ride===3?'骑车按铃借顺风，沿湖收卡，翻牌读知识。':'到站自动收卡，随时翻牌或查阅模型年鉴。'
 names[1].textContent=leisureRides[tripChoice.ride]
}
function isAhu(){return tripChoice.animal===0&&tripChoice.ride===3}
const modelStore='beiyoo.chaohu.2026.models.v1'
const souvenirs=new Set()
try{
 const ids=JSON.parse(localGet(modelStore))
 if(Array.isArray(ids))for(const v of visits)if(ids.includes(modelKey(v)))souvenirs.add(modelKey(v))
}catch{}
function tripStatus(){
 tripNames()
 const total=(savedLocally?'已收藏 ':'本次收藏 ')+owned.size+' / 99'
 $('tripStatus').textContent=!visits.length?'模型资料待补':!ready?'3D 不可用 · '+total:
  '自动收卡 · '+total+' · 打卡 '+souvenirs.size+' / '+visits.length+' 站'
}
function bellSound(){
 if(muted)return
 try{
  ctx??=new AudioContext();ctx.resume()
  for(const [pitch,vol,lead] of [[1046,.07,0],[1568,.034,0],[2092,.024,.085],[1319,.047,.12]]){
   const tone=ctx.createOscillator(),amp=ctx.createGain(),t=ctx.currentTime+lead
   tone.frequency.value=pitch
   amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(vol,t+.009)
   amp.gain.exponentialRampToValueAtTime(.0001,t+.85)
   tone.connect(amp).connect(ctx.destination);tone.start(t);tone.stop(t+.86)
  }
 }catch{}
}
$('ring').onclick=()=>{
 if(tripChoice.ride!==3||logbook.open||!ringBell(journey))return
 bellSound()
 if(isAhu())collectStation(3)
 updateCruise()
}
for(const row of modelYear){
 const opt=document.createElement('option')
 opt.textContent=row.month+' 月 · '+row.events.length+' 条'
 opt.value=row.month;opt.disabled=!row.events.length
 $('monthPicker').append(opt)
}
const lakeSvg=$('map').cloneNode(true)
lakeSvg.removeAttribute('id')
lakeSvg.querySelector('#outline').removeAttribute('id')
lakeSvg.querySelector('#dots').remove()
const travelPin=lakeSvg.querySelector('#pin')
travelPin.removeAttribute('id')
$('lakeMap').append(lakeSvg)
function tourIdle(){
 stopRadio()
 resetStopRun();journey=null;held.clear();tripStatus()
 $('onLake').hidden=true;$('departure').hidden=false
 $('game').classList.remove('atStop')
 if(logbook.open)logbook.close()
 if(ready)paintTrip()
}
export function resetTour(){
 stopRadio()
 if(shelf.open)shelf.close()
 onTrip=false;journey=null
 if(logbook.open)logbook.close()
 $('trip').hidden=true
 $('game').classList.remove('travelling','atStop')
 parkTripArt()
}
export function syncMode(){
 $('game').classList.remove('tripPending')
 if(onTrip&&shelf.open&&book.open&&history.state?.fromCard)return
 if(!travelHash()){
  if(onTrip){
   resetTour()
   if(ready){garage();draw()}
  }
  if(ready&&!state.running){
   if(location.hash==='#festival')mode('family')
   if((location.hash==='#split'||location.hash==='#shared')&&!splitSetup.open){
    if(location.hash==='#shared')sharedView=true
    $('openSplit').click()
   }
   if(location.hash==='#sprint')mode(false)
  }
  return
 }
 if(!onTrip){
  if(shelf.open)shelf.close()
  if(state.running)garage()
  if(book.open)book.close()
  if(manual.open)manual.close()
  onTrip=true;motor(false)
  $('trip').hidden=false;$('game').classList.add('travelling')
  $('depart').disabled=!ready||!visits.length
  $('browseModels').disabled=!visits.length
  if(ready)activateTripArt()
  tourIdle()
  if(location.hash==='#travel')(ready?$('critters').children[tripChoice.animal]:$('browseModels')).focus({preventScroll:true})
 }
 if(location.hash.startsWith('#models-')){
  const i=visits.findIndex(o=>o.month===Number(location.hash.slice(-2)))
  if(i>=0)showJournal(i)
 }
}
window.addEventListener('hashchange',syncMode)
export function startTrip(from=0){
 if(!ready||!visits.length)return
 if(logbook.open)logbook.close()
 if(location.hash.startsWith('#models-'))history.replaceState(null,'','#travel')
 journey=from?departNear(visits,from):newTrip()
 $('game').classList.remove('atStop')
 $('departure').hidden=true;$('onLake').hidden=false
 $('backTrip').textContent='重选'
 resetStopRun();playRadio(1)
 $('ring').hidden=tripChoice.ride!==3
 $('express').hidden=false;$('pace').hidden=false
 last=performance.now()
 updateCruise();paintTrip()
 $('lookAround').focus({preventScroll:true})
}
$('depart').onclick=()=>startTrip()
$('rideFrom').onclick=()=>startTrip(turnTo)
$('backTrip').onclick=()=>{tourIdle();$('rides').children[tripChoice.ride].focus({preventScroll:true})}
function updateCruise(){
 const run=journey,here=visits[run.index]
 if(tripChoice.ride===3){
  $('ring').disabled=run.paused||run.wind>0
  $('ring').querySelector('span').textContent=run.wind>0?'顺风 '+Math.ceil(run.wind)+'s':'按铃'
 }
 if($('logButton').hasAttribute('data-finished')!==run.finished)$('logButton').toggleAttribute('data-finished',run.finished)
 const action=(run.finished?'看卡 ':run.paused?'图鉴 ':'卡牌 ')+earned.count
 if($('tripCount').textContent!==action)$('tripCount').textContent=action
 const tripLabel=action+'，'+(run.finished?'查看本程卡牌':'翻牌阅读和查看模型年鉴')
 if($('logButton').getAttribute('aria-label')!==tripLabel)$('logButton').setAttribute('aria-label',tripLabel)

 const pin=shoreAt(shoreHere(run.s),run.s)
 travelPin.setAttribute('cx',pin.x/scale)
 travelPin.setAttribute('cy',pin.z/scale)
 const area=stops.slice(1).findIndex(d=>d>=run.s)
 const month=travelMonth(run,visits)
 const scenic=byLake(run.s)
 const status=run.finished?(run.departure?'已到终点':'已环湖一周'):run.paused?'已暂停':'巡航中'
 const season=seasonName(month)+' · '+Math.floor(month)+'月'
 const compact=innerWidth<540||innerHeight<410
 const place=scenic||gate(Math.max(0,area)).area
 const count=num(run.index)+'/'+visits.length
 $('legText').textContent=compact?[season,place,run.finished||run.paused?status:count].join('  '):[season,place,count,status].join('　')
 $('toNext').textContent=run.finished?'本程收卡 '+earned.count+' 张 · 点「看卡」回顾':here.date.slice(5).replace('-','.')+' · '+here.name+'　'+Math.ceil(here.d-run.s)+' m'
 $('lakeProgress').firstElementChild.style.width=100*run.s/length+'%'
 $('rest').textContent=run.finished?'再走一圈':run.paused?'继续':'暂停'
 $('lookAround').textContent=run.front?'跟车视角':'迎面视角'
 $('pace').textContent=cruisePaces[run.rate]+'× 巡航'
 $('express').textContent=run.index===visits.length-1?'终点 ›':'下一站 ›'
}
export function restTrip(){
 if(!journey||journey.finished||logbook.open)return
 journey.paused=true;updateCruise()
}
$('rest').onclick=()=>{
 if(!journey)return
 if(journey.finished){startTrip();return}
 journey.paused=!journey.paused
 last=performance.now();updateCruise()
}
$('pace').onclick=()=>{
 journey.rate=(journey.rate+1)%cruisePaces.length
 updateCruise()
}
$('lookAround').onclick=()=>{
 journey.front=!journey.front;updateCruise();paintTrip()
}
$('express').onclick=()=>{
 if(!journey||journey.finished)return
 journey.paused=false
 journey.s=visits[journey.index].d
 tickTrip(.001)
}
export function tickTrip(dt){
 if(!journey||journey.paused||logbook.open||book.open)return
 const index=cruisePast(journey,visits,dt)
 if(index>=0){
  const key=modelKey(visits[index])
  if(!souvenirs.has(key)){souvenirs.add(key);localSave(modelStore,[...souvenirs])}
  journey.lastStop=index
  earn(tourSeed(index),'trip'+index)
 }
 updateCruise();paintTrip()
 if(journey.finished){
  stopRadio()
  $('ring').hidden=$('pace').hidden=$('express').hidden=true
  $('logButton').focus({preventScroll:true})
 }
}
function turnRelease(delta){
 displayRelease(turnTo+delta)
}
function pageForMonth(month){
 const i=visits.findIndex(v=>v.month===month)
 if(i>=0)displayRelease(i)
}
$('monthPicker').onchange=e=>pageForMonth(+e.target.value)
$('older').onclick=()=>turnRelease(-1)
$('newer').onclick=()=>turnRelease(1)
$('logButton').onclick=()=>journey.finished?openShelf():showJournal(journey.lastStop??journey.index)
$('browseModels').onclick=()=>showJournal(0)
function showJournal(i){
 closePlayer()
 if(!visits.length)return
 if(!logbook.open){
  wasResting=journey?.paused
  if(journey)journey.paused=true
 }
 displayRelease(i)
 $('keepGoing').textContent=!journey?'返回选车':journey.finished?'返回湖边':wasResting?'返回原处':'继续旅程'
 $('returnToTrip').hidden=!journey
 $('game').classList.add('atStop')
 if(!logbook.open)logbook.showModal()
 logbook.scrollTop=0
 paintTrip()
}
function closeJournal(){
 $('game').classList.remove('atStop');logbook.close()
 if(location.hash.startsWith('#models-'))history.replaceState(null,'','#travel')
 if(journey){
  if(journey.finished){paintTrip();return}
  journey.paused=wasResting
  updateCruise()
 }
 last=performance.now()
 paintTrip()
}
logbook.oncancel=e=>{e.preventDefault();closeJournal()}
$('returnToTrip').onclick=$('backTrip').onclick
$('keepGoing').onclick=closeJournal
document.addEventListener('keydown',e=>{
 if(!onTrip||book.open||shelf.open||e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(logbook.open){
  if(e.target!==$('monthPicker')&&['ArrowLeft','ArrowRight'].includes(e.code)){
   e.preventDefault();turnRelease(e.code==='ArrowLeft'?-1:1)
  }
  return
 }
 if(!journey)return
 const key={KeyB:'ring',KeyP:'rest',KeyC:'lookAround',KeyN:'express',KeyM:'logButton',Escape:'rest'}[e.code]
 if(key){e.preventDefault();$(key).click()}
})
export function modelIconKey(name){
 return [[/deepseek/i,'deepseek'],[/claude|fable|mythos|opus|sonnet|haiku/i,'claude'],[/gpt|codex|openai|^o[0-9]/i,'openai'],[/gemini/i,'gemini'],[/gemma/i,'gemma'],[/veo/i,'deepmind'],[/seedance/i,'bytedance'],[/kimi/i,'kimi'],[/grok/i,'grok'],[/minimax/i,'minimax'],[/qwen|千问|qwq/i,'qwen'],[/智谱|glm/i,'zhipu'],[/豆包|doubao/i,'doubao'],[/可灵|kling/i,'kling']].find(([re])=>re.test(name))?.[1]
}
function displayRelease(index){
 turnTo=(index+visits.length)%visits.length
 const v=visits[turnTo],same=visits.filter(o=>o.month===v.month)
 $('monthPicker').value=v.month
 for(const opt of $('monthPicker').options){
  const n=modelYear[+opt.value-1].events.length
  opt.textContent=opt.value+' 月 · '+(opt.selected?(same.indexOf(v)+1)+' / ':'')+n+' 条'
 }
 // The route records visits. The album alone decides which card this stop offers.
 const id=getOffer(tourSeed(turnTo),'trip'+turnTo)
 const got=owned.has(id)
 const hint=got?'已解锁 · 翻牌阅读':ready?'到站收卡 · 看解锁方式':'查看解锁方式'
 mountPlate($('tripPrint'),id)
 $('tripFlipHint').textContent=hint
 $('flipTripCard').setAttribute('aria-label',hint+'，'+cardLabel(id))
 $('flipTripCard').onclick=()=>openCollectible(id,got)
 $('stampDate').dateTime=v.date
 $('stampDate').textContent=v.date.replaceAll('-','.')
 $('modelNation').textContent=v.country+' · '+v.kind
 $('modelSkill').textContent=v.ability
 $('logHeading').textContent=v.name
 $('feature').textContent=v.fact
 $('evidence').textContent=v.source+' ↗'
 $('evidence').href=v.url
 $('rideFrom').hidden=!ready||journey?.index===turnTo
 $('pages').textContent=(souvenirs.has(modelKey(v))?'已打卡 · ':'')+num(turnTo)+' / '+visits.length
 logbook.scrollTop=0
}
