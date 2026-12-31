const shelf=$('shelf'), visitedStops=new Set(),earned=runAlbum()
let runView=false,flyTimer,displayed=[]
const offers99=new Map()
export function resetStopRun(){
 offers99.clear();visitedStops.clear();earned.clear()
 clearTimeout(flyTimer)
 for(const mark of document.querySelectorAll('.cardCounter em'))mark.hidden=true
 $('awardLive').textContent=''
}
function bankCard(id,fresh,title){
 if(!earned.record(id,fresh))return
 const counter=onTrip?$('logButton'):$('raceCards')
 if(onTrip)$('tripCount').textContent='卡牌 '+earned.count
 else $('runCount').textContent=earned.count
 const mark=counter.querySelector('em')
 mark.hidden=false
 for(const animation of mark.getAnimations?.()||[])animation.currentTime=0
 clearTimeout(flyTimer);flyTimer=setTimeout(()=>{mark.hidden=true},1180)
 $('awardLive').textContent='收下'+title+'，共 '+earned.count+' 张'
}
let savedLocally=true
function localGet(k){
 try{return localStorage.getItem(k)}catch{savedLocally=false;return null}
}
function localSave(k,v){
 try{localStorage.setItem(k,JSON.stringify(v))}catch{savedLocally=false}
}
const stashKey='beiyoo.chaohu.2026.album.v3',slotKey=stashKey+'.slot'
const previousKey='beiyoo.chaohu.2026.album.v2'
const owned=loadStamps(localGet(stashKey),99)
let carried=Number(localGet(slotKey))
if(localGet(stashKey)===null){
 for(const id of loadStamps(localGet(previousKey),22))owned.add(id)
 for(const id of loadStamps(localGet('beiyoo.chaohu.2026.stations.v1')))owned.add(id)
 let old
 try{old=JSON.parse(localGet('beiyoo.chaohu.2026.models.v1'))}catch{}
 if(Array.isArray(old))modelStops(modelYear,stops).forEach((v,i)=>{
  if(old.includes(modelKey(v)))owned.add(tourSeed(i))
 })
 carried=Number(localGet(previousKey+'.slot'))
 if(owned.size){
  if(owned.has(carried))localSave(slotKey,carried)
  localSave(stashKey,[...owned])
 }
}
if(!owned.has(carried))carried=0
function tally(){
 $('stampCount').textContent=owned.size+'/99'+(carried?' ★':'')
 $('albumProgress').textContent=owned.size+' / 99'
 $('library').title=carried?'已携带 · '+perks[supplyOf(carried)]:'收集卡牌，选择起跑加成'
}
function getOffer(seed,key=seed){
 return offers99.get(key)??nextCollectible(seed,owned,new Set(earned.ids))
}
function earn(seed,key=seed){
 if(offers99.has(key))return offers99.get(key)
 const id=getOffer(seed,key),fresh=!owned.has(id)
 offers99.set(key,id)
 if(fresh){owned.add(id);localSave(stashKey,[...owned]);tally()}
 bankCard(id,fresh,cardLabel(id))
 return id
}
export function collectStation(station){return earn(station)}
export function collectMonth(month){return earn(10+month)}
function renderSlot(){
 const id=cardId()
 const canCarry=!onTrip&&!splitActive&&owned.has(id)&&(!state.running||state.done)&&ready
 $('carry').hidden=!canCarry
 $('carry').setAttribute('aria-pressed',String(carried===id))
 $('carry').textContent=(carried===id?'卸下卡牌':'携带发车')+'　'+perks[supplyOf(id)]
 $('review').textContent=owned.has(id)?cardStatus(id)+'　·　'+cardSeries(id):unlockPath(id)
}
$('carry').onclick=()=>{
 const id=cardId()
 if(onTrip||splitActive||!owned.has(id)||state.running&&!state.done)return
 carried=id===carried?0:id
 localSave(slotKey,carried);renderSlot();tally()
 if(shelf.open)drawShelf(true)
}
const filters99=['cardTheme','cardGrade','cardState','cardQuery']
function clearSearch(){
 for(const key of filters99)$(key).value=''
}
function drawShelf(keepScroll=false){
 const list=$('collection'),scroll=keepScroll?list.scrollTop:0
 const duringTrip=onTrip&&journey?.finished
 $('albumTitle').textContent=runView?(duringTrip?'本程卡牌':'本局卡牌'):'知识卡册'
 $('runTab').hidden=!result.open&&!$('splitResult').open&&!duringTrip
 $('runTab').textContent=runView?'看全集':(duringTrip?'本程 ':'本局 ')+earned.count
 $('runTab').setAttribute('aria-pressed',String(runView))
 const [theme,rank,filter,query]=filters99.map(k=>$(k).value.trim().toLowerCase())
 const ids=runView?earned.ids:cardSet.map(c=>c.id)
 displayed=ids.filter(id=>{
  const got=owned.has(id)
  if(theme&&theme!==cardSeries(id)||rank&&rank!==cardRank(id).toLowerCase())return false
  if(filter==='got'&&!got||filter==='lack'&&got||filter==='picked'&&carried!==id)return false
  if(!query||serial99(id).includes(query))return true
  if(!got)return false
  const c=cardSet[id-1]
  return [c.title,c.en,c.summary,c.detail,c.tip].some(x=>x.toLowerCase().includes(query))
 })
 $('albumHint').textContent=(runView?'新解锁 '+earned.newCount+' 张':'共 '+displayed.length+' 张')+'　·　'+(owned.size?'点牌翻面，点封印看解锁方式':'收集蓝芯片、穿过月门或骑行到站解锁')
 list.replaceChildren()
 list.hidden=!displayed.length
 $('noMatches').hidden=!!displayed.length
 $('noMatches').firstElementChild.textContent=runView&&!earned.count?'本局还没收卡。下次对准路上的卡牌或蓝芯片。':'没有匹配的卡牌。文字搜索仅限已解锁的卡。'
 for(const id of displayed){
  const got=owned.has(id),tile=document.createElement('div')
  tile.className='tile99'
  const b=document.createElement('button')
  b.dataset.card=id
  b.dataset.state=carried===id?'picked':got?'got':'locked'
  const label=serial99(id)+' '+cardRank(id)+' '+(got?cardSet[id-1].title+'，翻面阅读':'尚未解锁，查看获取方式')
  b.setAttribute('aria-label',label)
  mountPlate(b,id)
  b.onclick=()=>openCollectible(id,got)
  tile.append(b)
  if(got){
   const front=document.createElement('button')
   front.className='faceZoom'
   front.textContent=(carried===id?'已携带':'已解锁')+' · 看正面'
   front.setAttribute('aria-label',front.textContent+' '+cardSet[id-1].title)
   front.onclick=()=>openCollectible(id,false)
   tile.append(front)
  }
  list.append(tile)
 }
 list.scrollTop=scroll
 $('carryInfo').textContent=(!savedLocally?'进度仅本次有效　':'')+(carried?'已携带「'+cardSet[carried-1].title+'」　'+perks[supplyOf(carried)]:!ready?'3D 不可用 · 可阅读已解锁卡牌':owned.size===99?'已集齐全套 99 张卡牌':'重复参赛优先解锁新卡　·　等级不影响起跑加成')
}
function openShelf(){
 if(state.running&&!state.done)return
 silenceEffects()
 runView=!!(result.open||$('splitResult').open||onTrip&&journey?.finished)
 clearSearch();drawShelf()
 $('closeShelf').textContent=onTrip?'返回湖边':result.open||$('splitResult').open?'返回成绩':ready?'返回车库':'返回'
 shelf.showModal();shelf.scrollTop=0
}
$('runTab').onclick=()=>{runView=!runView;clearSearch();drawShelf()}
$('clearFilters').onclick=()=>{runView=false;clearSearch();drawShelf();$('cardTheme').focus()}
for(const key of filters99)$(key).addEventListener(key==='cardQuery'?'input':'change',()=>drawShelf())
$('closeShelf').onclick=()=>shelf.close()
$('library').onclick=$('fallbackShelf').onclick=$('recapCards').onclick=openShelf
shelf.onclose=()=>{if(location.hash==='#cards')history.replaceState(null,'',location.href.split('#')[0])}
book.addEventListener('close',()=>{
 if(/^#card-/.test(location.hash))history.replaceState(null,'',location.href.split('#')[0])
 if(shelf.open){
  const el=$('collection').querySelector('[data-card="'+cardId()+'"]')
  if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
  else $('closeShelf').focus()
 }
})
tally()
