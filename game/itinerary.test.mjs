import fs from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {advanceTrip,companions,continueTrip,cruisePaces,leisureRides,modelStops,newTrip} from './itinerary.mjs'
const calendar=JSON.parse(fs.readFileSync(new URL('./model-year.json',import.meta.url)))
const road=[0,900,2000,3500,5100,6600,8900,10400,12000,14200,15600]
const list=modelStops(calendar,road)
test('Four travel companions, four vehicles and no competitive state',()=>{
 assert.equal(companions.length*leisureRides.length,16)
 const trip=newTrip()
 assert.ok(!('bomb' in trip)&&!('finishCount' in trip)&&!('position' in trip))
})
test('Variable monthly counts, dated official materials and model-only copy',()=>{
 assert.deepEqual(calendar.map(r=>r.month),Array.from({length:12},(_,i)=>i+1))
 assert.ok(new Set(calendar.map(r=>r.events.length)).size>1)
 assert.equal(list.length,calendar.flatMap(r=>r.events).length)
 assert.equal(new Set(list.map(v=>v.date+v.name)).size,list.length)
 for(const v of list){
  assert.equal(v.month,Number(v.date.slice(5,7)))
  assert.equal(new Date(v.date).toISOString().slice(0,10),v.date)
  assert.ok(v.date>='2026-01-01'&&v.date<='2026-12-20')
  assert.ok(v.source&&v.kind&&v.ability&&v.fact&&v.name)
  assert.ok(['中国','美国'].includes(v.country))
  assert.equal(new URL(v.url).protocol,'https:')
 }
})
test('Same-day events are ordered separately. Empty months need no made-up release',()=>{
 const visits=modelStops([{month:1,events:[]},{month:2,events:[
  {date:'2026-02-09',name:'C'},{date:'2026-02-05',name:'A'},{date:'2026-02-05',name:'B'}
 ]}],road)
 assert.deepEqual(visits.map(v=>v.name),['A','B','C'])
 assert.ok(visits[0].d<visits[1].d&&visits[1].d<visits[2].d)
 assert.equal(advanceTrip(newTrip(),[],1),false)
})
test('All paces, pause and fast-forward reach every single release once and end at the lake origin',()=>{
 for(const rate of cruisePaces.keys()){
  const r=newTrip();r.rate=rate
  list.forEach(({d},i)=>{
   assert.ok(d>r.s)
   assert.equal(r.index,i)
   assert.equal(advanceTrip(r,list,1/60),false)
   assert.equal(advanceTrip(r,list,99999),true)
   assert.equal(r.s,d);assert.equal(r.arrived,i+1)
   assert.ok(r.paused)
   const before={...r}
   assert.equal(advanceTrip(r,list,3),false)
   assert.deepEqual(r,before)
   assert.equal(continueTrip(r),i<list.length-1)
  })
  assert.equal(r.s,road.at(-1));assert.equal(r.finished,true)
 }
})
import {travelMonth,seasonName,departNear} from './itinerary.mjs'
test('Season follows calendar dates even for repeated days, month gaps and jumps',()=>{
 const run=newTrip()
 assert.equal(travelMonth(run,list),1)
 let prev=1
 for(const [i,v] of list.entries()){
  const jump=departNear(list,i)
  assert.equal(Math.floor(travelMonth(jump,list)),v.month)
  assert.ok(jump.s<v.d)
  assert.ok(i===0||jump.s>list[i-1].d)
  assert.equal(advanceTrip(jump,list,150),true)
  assert.equal(jump.s,v.d)
  const start=run.s
  for(let j=0;j<=10;j++){
   run.s=start+(v.d-start)*j/10
   const month=travelMonth(run,list)
   assert.ok(month>=prev-1e-8)
   prev=month
  }
  assert.equal(Math.floor(prev),v.month)
  assert.equal(advanceTrip(run,list,.5),true)
  continueTrip(run)
 }
 assert.equal(calendar.map(row=>seasonName(row.month+.5)).join(''),'冬冬春春春夏夏夏秋秋秋冬')
})
test('March follows a February stop across the real date boundary',()=>{
 const stops=[{date:'2026-02-28',d:60},{date:'2026-03-02',d:240}]
 const r={s:149,index:1}
 assert.equal(seasonName(travelMonth(r,stops)),'冬')
 r.s=150
 assert.equal(seasonName(travelMonth(r,stops)),'春')
})

import {ringBell,cruisePast,modelKey} from './itinerary.mjs'
import {rideMeetings,rideGreeting,rideShowSeconds,advanceRideShow} from './itinerary.mjs'
test('Four distinct riders join in order on every cruise speed, even with a tailwind',()=>{
 const events=rideMeetings(list)
 assert.deepEqual(events.map(e=>e.name),['青年鹈鹕','鹈鹕爸爸','晓蓓','阿佑'])
 for(const rate of cruisePaces.keys()){
  const run=newTrip(),greeters=[]
  run.rate=rate
  let last=''
  while(!run.finished){
   ringBell(run)
   cruisePast(run,list,.24)
   const hello=rideGreeting(events,run.s)
   if(hello&&hello!==last)greeters.push(hello)
   last=hello
  }
  assert.deepEqual(greeters,events.map(({name},i)=>name+'加入骑行 · '+(i+2)+' 人同行'))
  assert.equal(last,'')
 }
})
test('Express stops and starting from a card resolve the group by chainage',()=>{
 const events=rideMeetings(list)
 const party=s=>events.filter(e=>e.start<=s).length
 for(const [i,station] of [3,13,19,29].entries()){
  assert.equal(party(departNear(list,station-1).s),i)
  const s=list[station-1].d
  assert.equal(party(s),i+1)
  assert.ok(rideGreeting(events,s).startsWith(events[i].name))
 }
 assert.equal(party(departNear(list,list.length-1).s),4)
 assert.equal(party(newTrip().s),0)
})
test('Fireworks run once after arrival, independently of the stopped cruise clock',()=>{
 const run=departNear(list,list.length-1)
 assert.equal(advanceRideShow(run,1),false)
 assert.equal(cruisePast(run,list,100),list.length-1)
 assert.equal(run.paused,true)
 const atStop={...run}
 assert.equal(advanceRideShow(run,3),true)
 run.showPaused=true
 assert.equal(advanceRideShow(run,1),false)
 assert.equal(run.showTime,3)
 run.showPaused=false
 assert.equal(advanceRideShow(run,100),true)
 assert.equal(advanceRideShow(run,1),false)
 assert.equal(rideShowSeconds,12)
 assert.deepEqual(run,{...atStop,showTime:12})
 assert.equal(cruisePast(run,list,1),-1)
 assert.equal(newTrip().showTime,0)
})
test('Bell is one four-second breeze per press, paused time consumes none',()=>{
 const r=newTrip()
 assert.equal(ringBell(r),true)
 advanceTrip(r,list,1)
 assert.equal(r.s,33)
 assert.equal(r.wind,3)
 assert.equal(ringBell(r),false)
 r.paused=true
 assert.equal(cruisePast(r,list,7),-1)
 assert.equal(r.wind,3)
 r.paused=false
 const far=[{d:1000}]
 advanceTrip(r,far,4)
 assert.equal(r.wind,0)
 assert.equal(r.s,152)
 assert.equal(ringBell(r),true)
})
test('Collect each of the 42 releases without stopping before the last',()=>{
 const r=newTrip(),found=new Set()
 for(const [i,stop] of list.entries()){
  assert.equal(cruisePast(r,list,20000),i)
  found.add(modelKey(stop))
  assert.equal(r.paused,i===list.length-1)
  assert.equal(r.s,stop.d)
 }
 assert.equal(found.size,list.length)
 assert.equal(r.finished,true)
 assert.equal(cruisePast(r,list,1),-1)
 assert.equal(ringBell(r),false)
})
test('Starting near one release does not claim earlier releases',()=>{
 const r=departNear(list,10)
 assert.equal(cruisePast(r,list,100),10)
 assert.equal(r.index,11)
 assert.equal(r.paused,false)
})
