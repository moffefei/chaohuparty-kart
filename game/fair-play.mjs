// Only the current driver can claim their choice of gift. Every bot can jump
// the same ramp. The calendar and the lake branch keep their own pickups.
let fair=fairRun(),festSeed=0
export function resetFair(passing){
 silenceEffects()
 fair=fairRun()
 if(!passing)festSeed=familyMode||fieldCount>1?Math.floor(Math.random()*6):0
 $('partyMsg').textContent=''
 $('fairMark').hidden=true
}
export function placeFair(base,end){
 fair.events=fairPlan(base,end,state.stage,items,evo?.gates,junctions,festSeed)
 for(const a of items){
  if((familyMode&&a.type==='bomb')||fairClear(fair.events,a))a.used=true
 }
 // Ensure a boost strip does not wind up underneath a ramp or a gift.
 speedStrips=speedStrips.filter(p=>!fair.events.some(e=>Math.abs(e.d-p.d)<(e.kind==='ramp'?19:11)))
}
function fairMessage(text,sound,pan=0,life=1.6){
 fair.notice=text;fair.until=state.time+life
 $('partyMsg').textContent=text
 if(sound)fairSound(sound,pan)
}
function fairJet(car,t){
 if(!car.ban&&!car.hit)car.boost=Math.max(car.boost,t)
}
function fairCoins(n){
 state.coins+=n;state.collectedCoins+=n
}
function fairPulse(){
 // Clear only hazards on this road. No cross-fork or friendly fire.
 const nearby=s=>s>=state.s-3&&s<=state.s+112
 for(const o of items)if(!o.used&&nearby(o.d)&&(o.type==='monster'||o.type==='block')){
  o.used=true;bursts.push({s:o.d,x:o.x,blast:0})
 }
 for(let i=shots.length-1;i>=0;i--){
  const b=shots[i]
  if(!b.route&&b.owner!==state&&Math.abs(b.s-state.s)<42)shots.splice(i,1)
 }
 for(const c of cars)if(c!==state&&!c.detour&&!c.finish&&nearby(c.s))impact(c,.64)
 state.immune=Math.max(state.immune,2.5)
}
export function fairAct(){
 if(!state.running||state.done||book.open||!fairTrick(fair,state.time))return false
 fairMessage('空中转体！','trick')
 return true
}
export function fairTick(){
 for(const e of fair.events){
  if(e.d-state.s>132)break
  if(e.kind==='star'&&!e.used)e.x=fairStar(e,state.time)
 }
 if(fair.flight&&state.time>=fair.flight.start+fair.flight.duration){
  const success=fair.flight.trick!==null
  fair.flight=null
  if(success){fairCoins(3);fairJet(state,2.1);fairMessage('漂亮落地！+3 币','land');fairSpray(36)}
  else fairSound('land')
 }
 if(fairPower(fair,'bubble',state.time)){
  if(state.shield<=0){fairJet(state,.88);fairSound('bubble');fairSpray(14)}
  state.shield=Math.max(state.shield,fair.powers.bubble-state.time)
 }
}
export function crossFair(car,before){
 for(const e of fair.events){
  if(e.d>car.s)break
  if(e.d<=before||car.detour)continue
  if(car!==state){
   if(e.kind==='ramp'&&car.lastRamp!==e&&Math.abs(e.x-car.x)<=1.775){
    car.lastRamp=e
    car.fairLift={start:state.time,duration:1.22,trick:null}
    car.immune=Math.max(car.immune,1.22)
   }
   continue
  }
  if(!fairTake(fair,e,car))continue
  const pan=e.x/5
  if(e.kind==='gift'){
   if(e.power==='pulse')fairPulse()
   const [name,action]=fairPowers[e.power]
   fairMessage(name+' · '+action,e.power,pan,1.72)
   fairSpray(19)
  }else if(e.kind==='ramp'){
   cancelDrift(car);fairMessage('腾空啦！按加速转体','jump',pan,1.2)
  }else if(e.kind==='balloon'){
   fairCoins(1)
   if(fair.chain===3){
    fairCoins(4);fairJet(car,1.75);fairMessage('三连爆！再送 4 币','win',pan);fairSpray(56)
   }else{
    fairMessage('彩球砰！'+fair.chain+' / 3','pop',pan,1.08);fairSpray(18)
   }
  }else{
   fairCoins(5);fairJet(car,1.65);fairMessage('摘星成功！+5 币','star',pan);fairSpray(48)
  }
 }
}
export function fairAim(a,turn){
 if(turn||a.detour||a.nudge!==undefined)return turn
 const drone=items.find(o=>o.type==='drone'&&!o.used&&o.d>a.s&&o.d-a.s<46&&o!==a.lastDrone)
 if(drone)return clamp((drone.x-a.x)*1.1,-1,1)
 const target=fair.events.find(e=>!e.used&&e.d>a.s&&e.kind!=='gift'&&e.d-a.s<39)
 if(target)return clamp((target.x-a.x)*1.32,-1,1)
 return assistAim(a,items,turn)
}
export function fairHud(){
 const t=state.time
 const badge=$('fairMark')
 const reward=Object.keys(fair.powers).reverse().find(k=>fairPower(fair,k,t))
 const label=reward?fairPowers[reward][0]+' '+Math.ceil(fair.powers[reward]-t)+'s':''
 const points=fairScore(fair)
 const value=label||(points?'欢乐星 '+points:'')
 badge.hidden=!value
 if(value&&badge.textContent!==value)badge.textContent=value
 const prompt=$('msg')
 $('bottom').classList.toggle('carried',!!state.drone)
 prompt.classList.remove('party')
 const flip=!state.done&&fair.flight?.trick===null
 $('power').classList.toggle('air',flip);$('fire').classList.toggle('air',familyMode&&flip)
 if(t<0||state.done||state.detour)return
 const airborne=droneNotice(state,innerWidth<=740&&innerHeight<=520)
 if(airborne&&(state.drone||!fair.flight&&!fair.events.some(e=>e.kind==='gift'&&e.d-state.s>0&&e.d-state.s<34))){
  prompt.classList.add('party');prompt.hidden=false
  if(prompt.textContent!==airborne)prompt.textContent=airborne
  return
 }
 if(flip){
  $('power').disabled=false
  $('power').textContent='转体！'
  if(familyMode){
   $('fire').disabled=false
   $('ammo').textContent='转体！'
   $('fire').setAttribute('aria-label','副驾转体')
  }
 }
 const target=fair.events.find(e=>e.d>state.s&&!e.used)
 const dist=target?target.d-state.s:Infinity
 let text=''
 if(flip)text=padInput.used?'按 A 空中转体':matchMedia('(pointer:coarse)').matches?'点「转体！」':'空格！空中转体'
 else if(dist<40&&target.kind==='ramp')text='跳台 '+pos(target.x)+' · 飞起按加速'
 else if(t<fair.until&&!(target?.kind==='balloon'&&dist<25))text=fair.notice
 else if(dist<66){
  const side=target.x>1?'右道 →':target.x< -1?'← 左道':'中道 ↑'
  if(target.kind==='ramp')text='彩虹跳台 · '+side
  if(target.kind==='balloon')text='撞彩球 · '+side
  if(target.kind==='star')text='追上移动星门！'
  if(target.kind==='gift'){
   const item=fair.events.find(e=>e.kind==='gift'&&e.d===target.d&&e.x===lanes[lane(state.x)])
   if(item)text='选车道 · '+fairPowers[item.power][0]
  }
 }
 if(!text||(!fair.flight&&junctions.some(f=>f.start>state.s&&f.start-state.s<51)))return
 prompt.classList.add('party');prompt.hidden=false
 if(prompt.textContent!==text)prompt.textContent=text
}
export function fairResult(){
 const stars=familyMode?legs.reduce((n,l)=>n+l.score,0):fairScore(fair)
 const ribbon=$('celebrate')
 ribbon.replaceChildren()
 const tag=document.createElement('strong')
 tag.textContent=stars?'★ '+stars+' 欢乐星':familyMode?'接力到站':'顺利冲线'
 const note=document.createElement('span')
 const sum=key=>familyMode?legs.reduce((n,l)=>n+l[key],0):fair[key]
 note.textContent='礼物 '+sum('gifts')+'　转体 '+sum('tricks')+'　彩球 '+sum('pops')+'　星门 '+sum('stars')
 ribbon.append(tag,note)
 fairSound('finish')
}
