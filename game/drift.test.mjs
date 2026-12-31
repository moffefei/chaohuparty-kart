import test from 'node:test'
import assert from 'node:assert/strict'
import {raceGrid,moveCar,impact,teams} from './race.mjs'
import {driftStep,driftArt,resetDrift,cancelDrift} from './drift.mjs'

function driver(id=0){
 const car=raceGrid(id,0)[4]
 car.speed=29
 resetDrift(car)
 return car
}
function hold(car,dir,seconds,rate=60){
 const dt=1/rate
 for(let i=0;i<Math.round(seconds*rate);i++){
  const message=driftStep(car,dir,false,dt)
  moveCar(car,dir,false,dt,30,false)
  if(message)return message
 }
}

test('Both drift levels can be reached from centre on all selectable cars without hitting the wall',()=>{
 for(const id of teams.keys())for(const dir of [-1,1])for(const [t,level] of [[.31,1],[.54,2]]){
  const car=driver(id)
  hold(car,dir,t)
  assert.equal(car.drift.level,level)
  assert.ok(car.x*dir>1.23&&car.x*dir<4.32)
  assert.equal(car.boost,0)
  const msg=hold(car,0,1/60)
  assert.match(msg,/喷射/)
  assert.ok(car.boost>(level===2?.98:.6))
  assert.equal(car.drift.releases,1)
  assert.equal(car.drift.level,0)
  hold(car,0,.2)
  assert.ok(car.speed>33)
  assert.equal(car.drift.releases,1)
 }
})

test('Short taps retain steering, and a steering assist by itself cannot drift',()=>{
 const a=driver(),b=driver()
 hold(a,-1,.18)
 for(let n=0;n<11;n++)moveCar(b,-1,false,1/60,30,false)
 assert.equal(a.x,b.x)
 assert.equal(hold(a,0,.04),undefined)
 for(let i=0;i<30;i++){
  driftStep(a,0,false,1/60)
  moveCar(a,1,false,1/60,30,false)
 }
 assert.equal(a.drift.charge,0)
 assert.equal(a.boost,0)
})

test('Braking, hits, wall contact, counter-steering and interruption cancel a loaded slide',()=>{
 for(const reason of ['brake','damage','wall','reverse','pause','speed','finish']){
  const car=driver()
  hold(car,1,.37)
  assert.equal(car.drift.level,1)
  if(reason==='wall')car.x=4.44
  if(reason==='damage')impact(car,.5)
  if(reason==='speed')car.speed=12
  if(reason==='finish')car.finish=2
  if(reason==='pause')cancelDrift(car)
  assert.equal(driftStep(car,reason==='reverse'?-1:0,reason==='brake',1/60),undefined)
  assert.equal(car.drift.level,0)
  assert.equal(car.boost,0)
  assert.equal(car.drift.releases,0)
 }
})
test('An outward turn cannot be farmed at the edge and its inward escape can drift',()=>{
 const car=driver()
 car.x=-4.5
 hold(car,-1,.72)
 assert.equal(hold(car,0,.02),undefined)
 assert.equal(car.drift.releases,0)
 hold(car,1,.62)
 assert.equal(car.drift.level,2)
 assert.ok(hold(car,0,.02))
})
test('Existing boosts remain independent, cooldown prevents chaining, reset starts fresh',()=>{
 const car=driver()
 car.boost=2.5
 hold(car,1,.36)
 assert.equal(hold(car,0,.02),undefined)
 assert.ok(car.boost>2)
 car.boost=0
 hold(car,-1,.52);hold(car,0,.02)
 assert.equal(car.drift.releases,1)
 hold(car,0,1.1)
 assert.equal(car.boost,0)
 hold(car,1,.35);hold(car,0,.02)
 assert.equal(car.boost,0)
 assert.equal(car.drift.releases,1)
 car.boost=3.2
 driftStep(car,0,true,.01)
 assert.equal(car.boost,3.2)
 resetDrift(car)
 assert.equal(car.drift.releases,0)
 assert.equal(car.drift.cooldown,0)
 assert.equal(car.drift.jet,0)
 assert.doesNotThrow(()=>driftArt())
})
test('Different physics substeps produce the same release tier, paused time adds no charge',()=>{
 for(const rate of [60,90,120]){
  const car=driver()
  hold(car,-1,.36,rate)
  const before={...car.drift}
  driftStep(car,0,false,0)
  assert.deepEqual(car.drift,before)
  assert.equal(car.drift.level,1)
  hold(car,-1,.17,rate)
  assert.equal(car.drift.level,2)
  hold(car,0,.02,rate)
  assert.ok(car.drift.jet>1)
  driftStep(car,0,true,1/rate)
  assert.equal(car.boost,0)
  assert.equal(car.drift.jet,0)
 }
})

test('charge sounds play on threshold crossings and match each released jet once',()=>{
 for(const [frames,expected] of [[10,[]],[20,['chargeBlue','jetBlue']],[33,['chargeBlue','chargeGold','jetGold']]]){
  const events=[],car=driver(),dt=1/60
  for(let i=0;i<frames+10;i++){
   const dir=i<frames?1:0
   driftStep(car,dir,false,dt,(c,event)=>{assert.equal(c,car);events.push(event)})
   moveCar(car,dir,false,dt,30,false)
  }
  assert.deepEqual(events,expected)
 }
})
