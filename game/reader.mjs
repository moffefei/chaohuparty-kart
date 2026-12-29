$('simulate').onclick=()=>{
 const status=$('runStats')
 try{
  const {pairs,hits}=repeatDodge({raceGrid,blockadeRoute,moveCar,stepBlockade,teams})
  status.textContent='已复跑 '+pairs+' 组　·　0.45 秒中弹 '+hits[0]+' 次，0.50 秒中弹 '+hits[1]+' 次。'
 }catch{status.textContent='本次未能完成全部测试，请重新载入后再试。'}
}
let inCalendar=false,monthPage=0
const deckArt=['机械龙虾从聊天气泡里伸出工具','电影镜头与疾驰的胶片','钳爪护住一把金锁','书页在长卷上方盘旋','载着耳机的购物车','会议舞台上方的立体大脑','疾驰的胶片与过弯镜头','机器人从货架上取苹果','地球上的用户连接图','手机镜头照亮椅子下的耳机','金币与云服务的天平','赛车和智能助手冲过终点']
function eventArt(el,i){
 el.replaceChildren()
 if(i===6)i=1
 el.style.backgroundImage='url("'+assets[i<6?'deck-a':'deck-b']+'")'
 el.style.backgroundSize='204% 306%'
 el.style.backgroundPosition=(i%2?99:1)+'% '+[.5,50,99.5][Math.floor(i%6/2)]+'%'
 el.setAttribute('aria-label','概念插画 · '+deckArt[i])
}
let page99=1,allCards99=false,back99=false
export function cardId(){return page99}
export function cardStatus(id){
 return carried===id?'已携带':owned.has(id)?savedLocally?'已解锁':'本次已解锁':'未解锁'
}
export function unlockPath(id){
 if(logbook.open&&id===getOffer(tourSeed(turnTo),'trip'+turnTo))return '休闲骑行第 '+num(turnTo)+' 站到站解锁。'
 const route=routeToCard(id,owned)
 const twice=route.times===2,stop=num(route.index)
 if(route.mode==='sprint')return '单站冲刺第 '+stop+' 站，拾取蓝芯片解锁。'
 if(route.mode==='annual')return '年度进化赛，撞中 '+(route.index+1)+' 月卡牌'+(twice?'。分两局各收一次。':'即可解锁。')
 return '休闲骑行第 '+stop+' 站，'+(twice?'分两程各到站一次。':'到站自动解锁。')
}
function prepareRoute(id){
 const go=$('seekCard')
 go.hidden=owned.has(id)||!allCards99||!ready||state.running||splitActive||onTrip||result.open
 if(go.hidden)return
 const route=routeToCard(id,owned)
 go.textContent=route.mode==='ride'?'骑行去第 '+num(route.index)+' 站':route.mode==='sprint'?'开始第 '+num(route.index)+' 站冲刺':'开始年度进化'
 go.onclick=()=>{
  if(go.hidden||owned.has(id)||!ready||state.running)return
  book.close()
  if(shelf.open)shelf.close()
  history.replaceState(null,'',location.href.split('#')[0]+(route.mode==='ride'?'#travel':''))
  if(route.mode==='ride'){
   syncMode();startTrip(route.index)
  }else{
   mode(route.mode==='annual'?'season':false)
   start(route.mode==='annual'?0:route.index)
  }
 }
}
function changeFace(showBack){
 back99=showBack&&owned.has(page99)
 const c=cardSet[page99-1],locked=!owned.has(page99)
 $('cardFront').setAttribute('aria-hidden',String(back99))
 $('cardReverse').setAttribute('aria-hidden',String(!back99))
 $('turnCard').setAttribute('aria-pressed',String(back99))
 $('turnCard').setAttribute('aria-label',locked?'尚未解锁':c.title+(back99?'，点击看正面':'，点击翻面读知识'))
 $('turnHint').textContent=back99?'翻回正面':'翻面读知识'
 $('sources99').hidden=!back99
 $('turnCard').setAttribute('aria-describedby',back99?'cardReverse':locked?'review':'cardFront')
}
function showCard(id,reverse=false){
 page99=id
 const c=cardSet[id-1],locked=!owned.has(id)
 const turn=$('turnCard'),sources=$('sources99')
 const route=!allCards99
 const topic=engrave('readerHeading',route?(inCalendar?' 月':' 站'):'№ '+serial99(id))
 topic.id='topic'
 const stamp=engrave('',route?num(inCalendar?monthPage:current):'')
 stamp.id='stamp'
 $('issue').replaceChildren(stamp,topic,document.createTextNode('  ·  '+cardRank(id)))
 $('artZoom').hidden=locked||!c.photo
 $('photo99').hidden=true
 $('photo99').querySelector('div').replaceChildren()
 $('photo99').querySelector('img').removeAttribute('src')
 $('card').hidden=$('turnHint').hidden=false
 $('longread').hidden=true
 book.classList.remove('expanded','zoom99')
 book.setAttribute('aria-labelledby','topic')
 $('detailLink').hidden=!route
 $('detailLink').href=inCalendar?'#month-'+num(monthPage):'#ai-'+num(current)
 $('detailLink').textContent=inCalendar?'本月年鉴':'本站攻略'
 $('prev').disabled=$('next').disabled=shelf.open&&displayed.length<2
 const spinner=turn.firstElementChild
 spinner.classList.remove('canFlip')
 mountPlate($('cardFront'),id)
 mountKnowledge($('cardReverse'),id)
 sources.replaceChildren()
 if(!locked){
  cite99(sources,c.source,c.url)
  if(c.extraUrl)cite99(sources,c.extraSource,c.extraUrl)
  if(c.photo)credits99(sources,c)
 }
 turn.disabled=locked
 $('turnHint').hidden=locked
 prepareRoute(id)
 renderSlot()
 changeFace(false)
 // Reflow once on a different card so the new print starts face up.
 void spinner.offsetWidth
 spinner.classList.add('canFlip')
 if(reverse&&!locked){
  if(!book.open)book.showModal()
  void spinner.offsetWidth
  changeFace(true)
 }
 book.scrollTop=0
}
function openCollectible(id,reverse=false){
 allCards99=true
 showCard(id,reverse)
 $('reset').hidden=$('exit').hidden=true
 $('resume').textContent=shelf.open?'返回卡册':logbook.open?'返回图鉴':ready?'返回车库':'返回'
 if(!book.open)book.showModal()
 if(owned.has(id))$('turnCard').focus({preventScroll:true})
 else $('resume').focus({preventScroll:true})
}
function news(i){
 allCards99=false;inCalendar=false;current=(i+10)%10
 showCard(getOffer(current+1))
}
function monthCard(i){
 allCards99=false;inCalendar=true;monthPage=(i+12)%12
 showCard(getOffer(monthPage+11))
}
export function flip(delta){
 if(!$('photo99').hidden||!$('longread').hidden)return
 if(allCards99){
  const ids=shelf.open?displayed:cardSet.map(c=>c.id)
  if(ids.length>1)showCard(ids[(ids.indexOf(page99)+delta+ids.length)%ids.length])
 }else if(inCalendar)monthCard(monthPage+delta)
 else news(current+delta)
}
$('closePlate').onclick=dismissCard
$('turnCard').onclick=$('turnHint').onclick=()=>{if(owned.has(page99))changeFace(!back99)}
book.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||!$('longread').hidden)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();flip(e.key==='ArrowRight'?1:-1)
 }
})
$('artZoom').onclick=()=>{
 const c=cardSet[page99-1]
 if(!owned.has(page99)||!c.photo)return
 const viewer=$('photo99'),img=viewer.querySelector('img')
 img.src=assets.photos99[page99-85];img.alt=c.alt
 $('card').hidden=true;viewer.hidden=false;book.classList.add('zoom99')
 const credits=viewer.querySelector('div')
 credits.replaceChildren(engrave('photoTitle',c.title))
 credits99(credits,c)
 $('closeZoom').focus();book.scrollTop=0
}
$('closeZoom').onclick=()=>{
 $('photo99').hidden=true;$('card').hidden=false;book.classList.remove('zoom99')
 $('artZoom').focus()
}
function readLocation(){
 if(splitActive)return
 const solo=location.hash.match(/^#card-(0{0,2}[1-9]|0?[1-9][0-9])$/)
 if(solo&&!state.running&&!onTrip){
  openCollectible(+solo[1]);return
 }
 if(location.hash==='#cards'&&!shelf.open&&!onTrip){openShelf();return}
 const legacy=location.hash.match(/^#radio-(0[1-9]|1[0-2])$/)
 if(legacy)history.replaceState(null,'','#month-'+legacy[1])
 const station=location.hash.match(/^#station-(0[1-9]|10)$/)
 if(station){
  history.replaceState(null,'',location.href.split('#')[0])
  if(!book.open)pause()
  news(+station[1]-1)
 }
 const match=location.hash.match(/^#ai-(0[1-9]|10)$/)
 const calendar=location.hash.match(/^#month-(0[1-9]|1[0-2])$/)
 const open=!!(match||calendar)
 if(open){
  if(!book.open)pause(calendar?+calendar[1]-1:undefined)
  if(calendar)monthCard(+calendar[1]-1)
  else news(+match[1]-1)
  $('further').hidden=$('references').hidden=!calendar
  $('heroArt').hidden=$('legend').hidden=!calendar
  $('rerun').hidden=!!calendar||current!==7
  $('runStats').textContent=''
  if(!calendar){
   const {chip,rule}=stageNotes[current]
   $('episodeMeta').textContent='第 '+num(current)+' 站 · '+gate(current).area
   $('headline').textContent=gate(current).name+' · '+chip
   $('fact').textContent=rule
   $('rule').textContent='蓝色芯片可以装备本道具并领取本站收藏卡。加速一般消耗 5 枚算力币，持续 2.5 秒。撞到路障会损失 1 枚。'
   $('scenery').textContent='沿途风景 · '+places[current]+'。地形、桥梁和建筑为艺术缩景，不能用于导航。'
  }
  if(calendar){
   const note=dispatches[monthPage],more=$('further')
   more.querySelector('h3').textContent='同月延伸 · '+note.title
   more.querySelector('p').textContent=note.fact
   more.querySelector('a').textContent=note.source+' ↗'
   more.querySelector('a').href=note.url
   const m=months[monthPage]
   $('headline').textContent=m.title
   $('episodeMeta').textContent='AI 2026　'+m.date+' · '+m.skill
   eventArt($('heroArt'),monthPage)
   $('heroArt').style.aspectRatio='3/2'
   $('legend').textContent='事件卡概念插画 · '+deckArt[monthPage]+'，非现场影像'
   $('fact').textContent=m.fact
   const links=$('references')
   links.replaceChildren()
   for(const {label,url} of m.links){
    const a=document.createElement('a')
    a.textContent=label+' ↗';a.href=url;a.target='_blank';a.rel='noopener noreferrer'
    links.appendChild(a)
   }
   $('rule').textContent='撞击赛道上的卡牌陷阱，收集当月事件卡。连收三张补一枚 Token 炸弹。3、6、11 月金卡自动装配技能，按 E 一起启动已装配的能力。'
   if(seasonPerks[m.month])$('rule').textContent='收集 '+m.month+' 月卡可'+seasonPerks[m.month]+'。'+$('rule').textContent
   $('scenery').textContent='滨湖至长临河 · 月份表示时间顺序，沿途建筑为合肥主题艺术缩景。装备效果是游戏设定。'
  }
 }
 $('longread').hidden=!open;$('card').hidden=open
 book.classList.toggle('expanded',open)
 book.setAttribute('aria-labelledby',open?'headline':'topic')
 if(book.open){
  book.scrollTop=0
  $(open?'back':station?'next':allCards99?'resume':'detailLink').focus({preventScroll:!!(station||open)})
 }
}
function leaveDetails(){
 if(history.state?.fromCard)history.back()
 else {history.replaceState(null,'',location.href.split('#')[0]);readLocation()}
}
$('detailLink').onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault()
 history.pushState({fromCard:true},'',$('detailLink').hash)
 readLocation()
}
$('back').onclick=$('closeRead').onclick=leaveDetails
window.addEventListener('hashchange',readLocation)
