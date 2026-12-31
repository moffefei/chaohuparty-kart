// P1..P4 retain their array indices for the entire heat. All four fit across
// the widened asphalt, so nobody starts a row behind the other drivers.
export function splitGrid(ids,from,stage){
 const n=ids.length
 if(n<2||n>4||new Set(ids).size!==n||ids.some(id=>!Number.isInteger(id)||!teams[id])){
  throw RangeError('Choose two to four different drivers')
 }
 const field=raceGrid(ids[0],from,n,ids.slice(1))
 return field.map((c,i)=>{
  const x=n===4?3*i-4.5:c.x
  Object.assign(c,{id:ids[i],x,col:lane(x),s:from+16,stage,time:-3,clock:0,cockpit:false,
   picked:new Set(),notice:'',until:-3,heldLane:null,nudge:undefined,
   lastJunction:null,detour:null,flights:0,piers:0,goldRings:0,rings:0,nextRing:0,
   chainSize:0,streaks:0,prevCoin:null,prevBank:null,collectedCoins:0,
   total:0,parcels:0,power:false,fairLift:null,jumpHeight:0,catching:false})
  resetDrift(c)
  return c
 })
}

function splitNotice(c,text){
 c.notice=text;c.until=c.time+1.2
}

function splitSteer(c,input,dt,cue){
 const dx=input.dx||0
 if(c.heldLane&&c.heldLane.dir!==dx){
  const {time,x,dir}=c.heldLane
  if(!dx&&c.time-time<.19)c.nudge=lanes[bound(lane(x)+dir,0,2)]
  c.heldLane=null
 }
 if(dx&&!c.heldLane)c.heldLane={time:c.time,x:c.x,dir:dx}
 const turn=bound(dx||input.x||0,-1,1)
 if(turn||Math.abs(c.nudge-c.x)<.12)c.nudge=undefined
 if(!c.detour?.height&&!c.drone){
  const jet=driftStep(c,Math.abs(turn)>.5?turn:0,input.brake,dt,cue)
  if(jet)splitNotice(c,jet)
 }
 return c.nudge===undefined?turn:bound((c.nudge-c.x)*.95,-1,1)
}

// Course supplies are independent per driver, including when two players
// cross in the same tick or a rear-end impact pushes a car back over a coin.
function splitPickup(c,a,onChip,cue){
 if(c.picked.has(a)||Math.abs(c.x-a.x)>1.64)return
 c.picked.add(a)
 if(a.type==='drone'){
  if(catchDrone(c,a)){cancelDrift(c);cue?.(c,'hook')}
 }else if(a.type==='coin'){
  c.coins++;c.collectedCoins++
  if(coinStreak(c,a)){splitNotice(c,'连收 5 币 · 冲刺');cue?.(c,'streak')}
  else cue?.(c,'coin')
 }else if(a.type==='shield'){
  cue?.(c,'shield');c.shield=12;splitNotice(c,'护盾 12 秒')
 }else if(a.type==='bomb'){
  cue?.(c,'ammo');c.bomb=Math.min(3,c.bomb+1);splitNotice(c,'补弹 · ×'+c.bomb)
 }else if(a.type==='monster'||a.type==='block'){
  const result=impact(c,.85)
  if(result!=='miss'){
   cue?.(c,result)
   splitNotice(c,result==='block'?'护盾拦截':'碰撞减速')
   bursts.push({s:a.d,x:a.x,blocked:result==='block',blast:0})
  }
 }else if(a.type==='chip'){
  cue?.(c,'card');c.coins+=5;c.collectedCoins+=5
  splitNotice(c,onChip?.()?'收卡 · +5 币':'芯片 · +5 币')
 }else if(a.type==='box'||a.type==='soft'){
  cue?.(c,'parcel');c.parcels++;c.total++;splitNotice(c,'包裹 '+c.parcels+'/3')
 }
}

function splitShots(dt,cue){
 for(let i=bursts.length-1;i>=0;i--)if((bursts[i].blast+=dt)>.43)bursts.splice(i,1)
 for(let i=shots.length-1;i>=0;i--){
  const b=shots[i]
  const field=cars.filter(c=>c.detour===b.route)
  if(!fly(b,dt,field,(_,victim,result)=>{
   if(result==='block')b.blocked=true
   cue?.(victim,result)
   splitNotice(victim,result==='block'?'护盾拦截':'中弹减速')
   if(result==='hit')splitNotice(b.owner,'命中 P'+victim.grid)
  }))continue
  if(!b.route)for(const a of items){
   if(a.used||a.type!=='monster'||Math.abs(a.d-b.s)>=6||Math.abs(a.x-b.x)>=2.9)continue
   // Clearing a hazard benefits everyone. Only its shooter earns the bounty.
   a.used=true
   if(!b.owner.finish){
    b.owner.coins+=2;b.owner.collectedCoins+=2
    splitNotice(b.owner,'清除幻觉怪 · +2 币')
   }
  }
  if(!b.blocked)cue?.(b.owner,'blast')
  bursts.push({s:b.s,x:b.x,route:b.route,blocked:b.blocked,blast:0})
  shots.splice(i,1)
 }
}

// Only the shared camera needs a compact field. Leave the first 12 m to
// the drivers, then add a progressively stronger pull before normal tyre
// drag and braking. Taper the closing speed to avoid a free pass for last.
function aidPack(leader,dt){
 for(const c of cars){
  const lag=leader.s-c.s-12
  if(c.finish||lag<=0)continue
  // A merge jet can kick in while the last kart is still braking. Ramp
  // up slightly sooner during boosts, retaining the 12 m gap and speed cap.
  const ceiling=leader.speed+Math.min(8,lag*.55)
  const pull=Math.min(ceiling-c.speed,dt*240*Math.min(1,lag/(leader.boost?16:18))**2)
  if(pull>0){
   c.speed+=pull
   c.catching=pull>dt*.5 // Don't keep the HUD lit for a residual trickle.
  }
 }
}

// The controller layer supplies held axes and one-shot gas/fire edges.
// Use one shared clock, but freeze each driver's result at their own crossing.
export function splitStep(dt,inputs,shared=false,onChip,cue){
 const beforeTime=cars[0].time
 const now=beforeTime+dt
 let leader
 for(const [i,c] of cars.entries()){
  c.catching=false
  if(shared&&!c.finish&&(!leader||c.s>leader.s))leader=c
  if(!c.finish&&beforeTime<0){
   if(inputs[i]?.gas&&primeLaunch(c)){cue?.(c,'ready');splitNotice(c,c.launch>1?'完美起步':'起步喷射')}
   if(now>=0)startJet(c)
  }
  c.time=now
 }
 if(now<=0)return false
 dt=Math.min(dt,now)
 for(const a of items)if(!a.used&&a.type==='monster'){
  a.x=bound(a.home+1.48*Math.sin(now*2.35+a.d),-4.4,4.4)
 }
 // Lock on and evaluate slipstreams against the same pre-move positions.
 const slips=cars.map((c,i)=>{
  if(c.finish)return false
  const field=sameRoad(c,cars)
  const input=inputs[i]
  if(beforeTime>=0&&input?.gas&&!c.drone&&!c.hit&&!c.ban&&!c.boost){
   if(c.coins>=5){cue?.(c,'boost');c.coins-=5;c.boost=2.5;splitNotice(c,'加速！')}
   else splitNotice(c,'加速需 5 币')
  }
  if(beforeTime>=0&&input?.fire){
   const b=shoot(c,field,shots)
   if(b){
    cue?.(c,'bomb')
    b.route=c.detour
    splitNotice(c,b.aim?'锁定 P'+b.aim.grid:'向前投弹')
   }
  }
  return field.some(t=>!t.drone&&!t.finish&&t.s>c.s+4&&t.s<c.s+16&&Math.abs(t.x-c.x)<1.4)
 })
 if(leader&&inputs[0]?.throttle===undefined)aidPack(leader,dt)
 const arrivals=[]
 let finished=0
 for(const [i,c] of cars.entries()){
  if(c.finish){finished++;continue}
  const input=inputs[i]||{},from=c.s,path=c.detour
  const air=c.drone
  const turn=splitSteer(c,input,dt,cue)
  moveCar(c,turn,input.brake,dt,path?.height?34:coursePace(from,30),slips[i],input.throttle)
  const route=path||junctions.find(f=>from<f.start&&c.s>=f.start)
  const event=passJunction(c,from,route)
  if(event==='fork'){cancelDrift(c);cue?.(c,'gate');splitNotice(c,route.name)}
  if(event==='gold'){cue?.(c,'ring');splitNotice(c,'金环 · +2 币')}
  if(event==='jet'){cue?.(c,'boost');splitNotice(c,'并道喷射')}
  if(air&&air.age-dt<air.duration*.605&&air.age>=air.duration*.605)cue?.(c,'chute')
  if(air&&!c.drone){cue?.(c,'land');splitNotice(c,'平稳着陆')}
  if(!air&&!path&&!c.detour){
   if(crossPad(c,from,input.brake)){cue?.(c,'boost');splitNotice(c,'算力加速带')}
   for(const a of items){
    if(a.d>c.s)break
    if(!a.used&&a.d>from&&!c.drone)splitPickup(c,a,onChip,cue)
   }
  }
  if(c.s>=goal){
   c.clock=now-(c.s-goal)/c.speed
   c.s=goal;c.speed=0;c.steer=0;c.boost=0;c.catching=false;cancelDrift(c)
   arrivals.push(c)
  }
 }
 // When several drivers arrive in one frame, interpolate their crossing
 // times before ranking. Already finished drivers cannot be hit or moved.
 for(const c of arrivals.sort((a,b)=>a.clock-b.clock)){c.finish=++finished;cue?.(c,'win')}
 if(cars.some(c=>c.detour)){
  for(const path of new Set(cars.map(c=>c.detour)))separate(cars.filter(c=>c.detour===path))
 }else separate(cars)
 splitShots(dt,cue)
 return finished===cars.length
}
