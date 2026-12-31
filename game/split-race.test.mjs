import test from 'node:test'
import assert from 'node:assert/strict'
import {Script} from 'node:vm'
import {readFileSync} from 'node:fs'
import {geographicTrack} from './geo/track.mjs'

// Match drive.html's shared lexical scope with a fresh headless heat per test.
// These are the same modules the normal build concatenates, without a renderer.
const modules=['race','drift','pads','ride-rules','shore-route','course-features','split-race']
const source=modules.map(name=>readFileSync(new URL('./'+name+'.mjs',import.meta.url),'utf8')).join('\n')
const heat=new Script(source.replace(/^export /gm,'')+`
 const cars=splitGrid(ids,from,stage),shots=[],bursts=[]
 const junctions=shoreRoutes(stations)
 ;({cars,shots,bursts,junctions,step:splitStep,preparePads})
`)
const map=geographicTrack()
const stations=[...map.gates.map(g=>g.fraction*map.lap),map.lap]
const tick=1/60
function race(ids=[0,1],stage=0,items=[],goal=stations[stage+1]){
 return heat.runInNewContext({ids,stage,items,stations,from:stations[stage],goal})
}
function running(r){
 r.step(3,[])
 for(const c of r.cars)c.speed=30
 return r
}

test('shared and split drivers feel the grade at their own station',()=>{
 for(const shared of [false,true]){
  const r=running(race([0,1,2,3],9))
  const [climb,dive,rest,brake]=r.cars
  climb.s=14997;dive.s=rest.s=brake.s=15102
  rest.speed=0
  for(let i=0;i<30;i++)r.step(tick,[{throttle:1},{throttle:1},{throttle:0},{throttle:1,brake:true}],shared)
  assert(climb.speed<29&&dive.speed>34)
  assert.equal(rest.s,15102)
  assert(brake.speed<14)
 }
})

test('manual shared and split races never supply throttle to an idle driver',()=>{
 for(const shared of [true,false]){
  const r=race([0,1,2,3])
  const inputs=[{throttle:1},{throttle:0},{throttle:.5},{throttle:1,brake:true}]
  const start=r.cars[1].s
  for(let i=0;i<450;i++)r.step(tick,inputs,shared)
  assert.equal(r.cars[1].s,start)
  assert.equal(r.cars[3].s,start)
  assert(r.cars[0].s>start+90)
  assert(r.cars[2].s>start+45&&r.cars[2].s<start+80)
  assert(r.cars.every(c=>!c.catching))
 }
})

test('2–4 cars line up abreast, in pad order, and do not move one another at launch',()=>{
 for(const ids of [[8,4],[12,3,1],[9,3,11,0]]){
  const r=race(ids,9)
  const xs=Array.from(r.cars,c=>c.x)
  assert.deepEqual(Array.from(r.cars,c=>c.id),ids)
  for(const [i,c] of r.cars.entries()){
   assert.equal(c.grid,i+1)
   assert.equal(c.s,stations[9]+16)
   assert.equal(c.stage,9)
   assert(Math.abs(c.x)<=4.5)
   if(i)assert((c.x-xs[i-1])*1.5>3.02)
  }
  r.step(3,[])
  for(let i=0;i<120;i++)r.step(tick,[])
  assert.deepEqual(Array.from(r.cars,c=>c.x),xs)
 }
 for(const ids of [[1],[1,1],[1,2,3,4,5],[0,30]])assert.throws(()=>race(ids),/drivers/)
})

test('isolated ignition, simultaneous brake, steering, shot and boost edges',()=>{
 const r=race([2,0,6,3])
 const [a,b,c,d]=r.cars
 r.step(2.25,[])
 r.step(.5,[{gas:true}])
 r.step(.25,[{},{},{gas:true}])
 assert.deepEqual(Array.from(r.cars,v=>v.launch),[.75,0,1.35,0])
 assert.equal(b.speed,0);assert.equal(a.speed,16);assert.equal(c.speed,24)
 d.coins=6
 r.step(tick,[{x:1},{fire:true},{brake:true},{gas:true}])
 assert(a.steer>0);assert.equal(b.steer,0);assert.equal(c.steer,0)
 assert.equal(b.bomb,1);assert.equal(r.shots.length,1);assert.equal(r.shots[0].owner,b)
 assert(c.speed<24);assert(d.boost>2);assert.equal(d.coins,1)
 assert.equal(d.bomb,2);assert.equal(c.coins,0)
 assert(r.cars.every(v=>v.time===a.time))
})

test('drift and tap-to-change-lane track their own driver without auto-driving the rest',()=>{
 const r=running(race())
 const [a,b]=r.cars
 a.x=0;b.x=-3.55
 for(let i=0;i<20;i++)r.step(tick,[{x:1}])
 assert.equal(a.drift.level,1);assert.equal(b.drift.level,0)
 r.step(tick,[{},{dx:1,x:1}])
 assert(a.boost>0);assert.equal(b.boost,0)
 r.step(tick,[])
 assert.equal(b.nudge,0);assert.equal(a.nudge,undefined)
 for(let i=0;i<62;i++)r.step(tick,[])
 assert(Math.abs(b.x)<.2);assert.equal(b.drift.releases,0)
})

test('separate pickup histories and pad triggers allow a trailing player to earn the same rewards',()=>{
 const items=['coin','coin','coin','coin','coin','shield','block','bomb','chip','box','soft'].map(
  (type,i)=>({type,d:30+i*6,x:0}))
 const r=running(race([4,10],0,items))
 const [a,b]=r.cars
 a.x=0;b.x=0;b.s=3
 for(let i=0;i<160;i++)r.step(tick,[])
 for(const c of r.cars){
  assert.equal(c.picked.size,items.length)
  assert.equal(c.coins,10);assert.equal(c.streaks,1);assert.equal(c.total,2)
  assert.equal(c.hit,0);assert.equal(c.shield,0);assert.equal(c.bomb,3)
 }
 assert.notEqual(a.picked,b.picked)
 assert(!items.some(i=>i.used))
 a.s=29;a.x=0
 r.step(tick,[]);r.step(tick,[]);r.step(tick,[])
 assert.equal(a.coins,10)
 r.preparePads(100,500)
 for(const c of r.cars){c.s=168.9;c.boost=0;c.x=0}
 r.step(tick,[])
 assert(a.boost>1&&b.boost>1)
 assert(Math.abs(a.x-b.x)*1.5>3)
})

test('four drivers can share one drone pickup, skip ground items and collect again after landing',()=>{
 for(const shared of [false,true]){
  const drone={type:'drone',x:0,d:30,span:98}
  const ground=['coin','bomb','shield','chip','block','box'].map((type,i)=>({type,x:0,d:42+i*10}))
  const after={type:'coin',x:0,d:140}
  const r=running(race([0,1,2,3],0,[drone,...ground,after]))
  r.preparePads(0,500)
  for(const [i,c] of r.cars.entries()){
   c.x=i%2?1.5:-1.5
   if(i>=2)c.s-=9
   c.coins=5
  }
  const step=(gas=false)=>r.step(tick,r.cars.map(()=>({gas})),shared,()=>assert.fail('airborne chip'))
  for(let i=0;i<33;i++)step()
  const [a,b,c,d]=r.cars
  assert.ok(a.drone&&b.drone&&!c.drone&&!d.drone)
  for(let i=0;i<75;i++)step()
  assert.equal(new Set(r.cars.map(car=>car.drone)).size,4)
  assert.ok(r.cars.every(car=>car.jumpHeight>0))
  step(true)
  for(let i=0;i<175;i++){
   step()
   assert.ok(r.cars.every(car=>!car.boost))
  }
  for(const car of r.cars){
   assert.equal(car.drone,null)
   assert.equal(car.jumpHeight,0)
   assert.deepEqual([...car.picked],[drone,after])
   assert.equal(car.coins,6)
  }
  assert.ok(!drone.used)
  step(true)
  assert.ok(r.cars.every(car=>car.boost>0&&car.coins===1))
 }
})

// Exercise the actual album callback in the local controller. Only the seat
// controls are constructed on load. No browser, renderer or storage is needed.
const localClient=new Script(readFileSync(new URL('./split-local.mjs',import.meta.url),'utf8').replace(/^export /gm,'')+`
 ;({claimSplitCard,getCard:()=>splitCard})
`)
function albumCallback(startAt,collectStation){
 const node=()=>({style:{setProperty(){}},append(){},children:[],setAttribute(){}})
 return localClient.runInNewContext({
  startAt,collectStation,localGet(){},garage(){},openShelf(){},teams:[],
  $:node,document:{createElement:node},Image:class{},window:{addEventListener(){}}
 })
}
test('two simultaneous chips issue one real station card, including when P1 misses both',()=>{
 for(const shared of [false,true]){
  const stage=9,from=stations[stage],stationsClaimed=[]
  const album=albumCallback(stage,station=>{stationsClaimed.push(station);return 47})
  const chips=[{type:'chip',d:from+25,x:0},{type:'chip',d:from+35,x:3.55}]
  const r=running(race([0,1,2,3],stage,chips))
  const step=()=>r.step(tick,[],shared,album.claimSplitCard)
  for(let i=0;i<8;i++)step()
  assert.equal(album.getCard(),0)
  for(let i=0;i<40;i++)step()
  assert.deepEqual(stationsClaimed,[10])
  assert.equal(album.getCard(),47)
  assert.deepEqual(Array.from(r.cars,c=>c.coins),[0,5,5,5])
  assert.equal(r.cars.filter(c=>c.notice.startsWith('收卡')).length,1)
  assert(chips.every(a=>!a.used))
 }
})

test('only same-road competitors are targeted and a shield protects its own driver',()=>{
 for(const shield of [0,12]){
  const r=running(race([4,1,5]))
  const [a,b,c]=r.cars
  Object.assign(a,{s:255,x:0});Object.assign(b,{s:265,x:0,detour:r.junctions[0]})
  Object.assign(c,{s:279,x:0,shield})
  r.step(tick,[{fire:true}])
  assert.equal(r.shots[0].aim,c)
  for(let i=0;i<48;i++)r.step(tick,[])
  assert.equal(r.shots.length,0);assert.equal(b.hit,0);assert.equal(b.shield,0)
  assert.equal(c.shield,0);assert.equal(c.hit>0,!shield)
  assert.equal(a.kills,shield?0:1)
 }
})

test('lake route, ring and merge belong to the opting driver alone',()=>{
 const coin={type:'coin',d:250,x:3.55}
 const r=running(race([0,1],0,[coin]))
 const [a,b]=r.cars
 Object.assign(a,{s:224.8,x:3.55});Object.assign(b,{s:224.8,x:0})
 r.step(tick,[])
 const f=r.junctions[0]
 assert.equal(a.detour,f);assert.equal(b.detour,null)
 for(const ring of f.rings){
  a.x=ring.x
  while(a.s<ring.d)r.step(tick,[])
 }
 while(a.s<f.end)r.step(tick,[])
 assert.equal(a.detour,null);assert.equal(a.coins,4);assert.equal(a.goldRings,2)
 assert.equal(b.goldRings,0);assert.equal(b.flights,0);assert.equal(a.flights,1)
 assert(a.boost>0)
})

test('P1 can finish early, others keep playing, and sub-frame finish times decide ranks',()=>{
 const r=running(race([0,1,2,3],0,[],200))
 const [a,b,c,d]=r.cars
 a.s=199.9;b.s=199.7;c.s=199.8;d.s=155
 assert.equal(r.step(tick,[]),false)
 assert.deepEqual(Array.from(r.cars,c=>c.finish),[1,3,2,0])
 assert(a.clock<c.clock&&c.clock<b.clock)
 const time=a.clock
 r.step(tick,[{fire:true},{},{},{fire:true}])
 assert.equal(a.bomb,2);assert.equal(d.bomb,1)
 let done=false
 for(let i=0;i<200&&!done;i++)done=r.step(tick,[])
 assert(done);assert.equal(d.finish,4);assert.equal(a.clock,time)
 assert(r.cars.every(c=>c.s===200&&c.time===d.time))
})

test('all ten stages yield four results, even with a braking player and no AI',()=>{
 for(let stage=0;stage<10;stage++){
  const r=race([7,4,8,2],stage)
  let done=false
  const input=[{brake:true},{},{},{}]
  for(let k=0;k<22000&&!done;k++)done=r.step(tick,input)
  assert(done)
  assert.equal(r.cars[0].finish,4)
  assert.deepEqual(Array.from(r.cars,c=>c.finish).sort(),[1,2,3,4])
  assert(r.cars.every(c=>c.s===stations[stage+1]&&Number.isFinite(c.clock)))
 }
})

test('shared assistance leaves a close race alone, keeps the leader at full pace and turns off in split view',()=>{
 const shared=running(race([4,6],4)),split=running(race([4,6],4))
 for(const r of [shared,split])r.cars[0].s+=12
 const [front,rear]=shared.cars
 const input=[{},{brake:true}]
 shared.step(tick,input,true);split.step(tick,input)
 assert.equal(front.s,split.cars[0].s)
 assert.equal(rear.s,split.cars[1].s)
 assert.equal(rear.catching,false)
 for(let i=0;i<100;i++){
  shared.step(tick,input,true);split.step(tick,input,false)
  assert.equal(front.s,split.cars[0].s)
  assert.equal(front.catching,false)
  assert.equal(split.cars[1].catching,false)
 }
 assert(rear.catching)
 assert(rear.s>split.cars[1].s)
 const speed=rear.speed
 shared.step(tick,input,false)
 assert.equal(rear.catching,false)
 assert(rear.speed<speed)
})

test('shared recovery never teleports a distant player or supplies a free overtake',()=>{
 const r=running(race([4,6],4))
 const [front,rear]=r.cars
 front.s+=500
 const from=rear.s
 r.step(tick,[],true)
 assert(rear.catching)
 assert(rear.speed>30&&rear.speed<=38)
 assert(Math.abs(rear.s-from-rear.speed*tick)<1e-9)
 // Re-stage the two equal-performance karts in separate lanes near each other.
 front.s=rear.s+30
 for(let i=0;i<600;i++){
  r.step(tick,[],true)
  assert(front.s-rear.s>10)
 }
 assert(front.s-rear.s<14)
 assert.equal(rear.catching,false)
 rear.coins=5
 r.step(tick,[{},{gas:true}],true)
 assert.equal(rear.coins,0)
 for(let i=0;i<120;i++)r.step(tick,[],true)
 assert(rear.s>front.s)
})

test('all ten shared races keep the braking car in frame, including flight and shore forks',()=>{
 for(let stage=0;stage<10;stage++){
  const r=race([7,4,8,2],stage)
  const input=[{brake:true},{},{},{}]
  let peak=0,done=false
  for(let k=0;k<8000&&!done;k++){
   done=r.step(tick,input,true)
   const positions=r.cars.map(c=>c.s)
   peak=Math.max(peak,Math.max(...positions)-Math.min(...positions))
  }
  assert(done)
  assert(peak>20&&peak<28,`stage ${stage+1} spread ${peak}`)
  assert.equal(r.cars[0].finish,4)
  assert(r.cars.every(c=>!c.catching&&c.s===stations[stage+1]))
 }
})

test('a boosted leader and repeated impacts on a braking tail keep a bounded gap and real finish times',()=>{
 const blocks=Array.from({length:18},(_,i)=>({type:'block',x:4,d:stations[4]+64+i*40}))
 const r=race([2,1,6,10],4,blocks)
 const front=r.cars[0],rear=r.cars[3]
 front.coins=100
 let peak=0,hits=0,done=false,winningTime
 for(let k=0;k<3000&&!done;k++){
  const hit=rear.hit,from=front.s
  done=r.step(tick,[{gas:!front.boost},{},{},{brake:true}],true)
  if(rear.hit>hit)hits++
  if(front.finish&&winningTime===undefined){
   assert.equal(front.finish,1)
   assert.equal(rear.finish,0)
   assert(front.clock>front.time-tick&&front.clock<=front.time)
   assert(from<stations[5])
   winningTime=front.clock
  }
  peak=Math.max(peak,front.s-rear.s)
 }
 assert(done&&hits>1&&front.coins<95)
 assert(peak>25&&peak<36,`spread ${peak}`)
 assert.equal(front.clock,winningTime)
 assert.equal(rear.finish,4)
 assert(rear.clock>winningTime)
})

test('a single simulation emits seat-specific cues independent of the viewport count',()=>{
 for(const shared of [false,true]){
  const r=running(race([2,3,4,5],0,[{d:16.4,x:-4.5,type:'coin'},{d:16.4,x:1.5,type:'shield'}]))
  const cues=[],inputs=[{},{gas:true},{},{fire:true}]
  const step=commands=>r.step(tick,commands,shared,null,(c,kind)=>cues.push(c.grid+' '+kind))
  r.cars[1].coins=6
  step(inputs)
  for(let i=0;i<5;i++)step([])
  assert.deepEqual(cues.sort(),['1 coin','2 boost','3 shield','4 bomb'])
 }
})
