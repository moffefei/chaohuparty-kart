import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import {geographicTrack} from './geo/track.mjs'
import {courseDistances} from './race-map.mjs'
import {raceGrid} from './race.mjs'
import {newTrip,departNear,cruisePast} from './itinerary.mjs'

const {gates,lap,roadMetres}=geographicTrack()
const stops=gates.map(g=>g.fraction*lap).concat(lap)
const course=courseDistances(stops,roadMetres)
const visits=stops.slice(1).map(d=>({d}))
const script=new Script(readFileSync(new URL('../pwa/game-stats.js',import.meta.url),'utf8')+'\nsampleKartStats')

function page(){
 const events=[],state={running:false}
 const g={
  stops,state,cars:[],familyMode:false,playerCount:2,legs:[],splitActive:false,
  onTrip:false,journey:null,rideDistance:course.section(),
  document:Object.assign(new EventTarget(),{hidden:false}),
  window:new EventTarget(),navigator:{onLine:true},minute:1,
  Date:{now:()=>60000*g.minute},
  kartCount:(...args)=>events.push(args)
 }
 const sample=script.runInNewContext(g)
 function race(first=0,last=gates.length,seats=1){
  const grid=stops[first]+16
  g.startAt=first
  g.onTrip=false
  g.splitActive=seats>1
  g.raceDistance=course.section(first,last,grid)
  Object.assign(state,{s:grid,time:0,done:false,running:true})
  g.cars=seats>1?[state,...Array.from({length:seats-1},()=>({s:grid}))]:[state]
  sample()
 }
 function cruise(dt){
  const before=g.journey.s
  cruisePast(g.journey,visits,dt)
  sample(before)
  sample()
 }
 return {g,events,state,sample,race,cruise,metres:()=>events.reduce((sum,event)=>sum+event[1],0)}
}

test('Only solo player progress counts, with one start, one pulse per moving minute and one finish',()=>{
 const {g,events,state,sample,race,metres}=page()
 sample()
 race()
 g.cars=raceGrid(0,0)
 const slot=g.cars.findIndex(car=>car.id===0)
 Object.assign(state,g.cars[slot],{time:-1})
 g.cars[slot]=state
 sample()
 state.time=0
 g.cars[0].s=stops[1]
 sample()
 assert.deepEqual(events,[])
 state.s=stops[1]
 sample()
 assert.deepEqual(events,[['race',10129,true]])
 g.minute++
 sample() // paused
 assert.equal(events.length,1)
 state.s-=100
 sample()
 state.s=stops[2]
 sample()
 state.s=stops[3]
 sample()
 assert.deepEqual(events[1],['pulse',10194,true])
 state.s=lap
 state.done=true
 sample()
 sample()
 assert.deepEqual(events.map(e=>e[0]),['race','pulse','raceFinish'])
 assert.equal(events[2][2],false)
 assert.equal(metres(),156516)
})

test('Four human seats contribute all metres but only one active page and result',()=>{
 const {g,events,state,sample,race,metres}=page()
 g.familyMode=true
 race(0,1,4)
 state.s=stops[1]
 sample()
 assert.deepEqual(events,[['race',10129,true]])
 g.minute++
 for(const seat of g.cars)seat.s=stops[1]
 state.done=true
 sample()
 sample()
 assert.deepEqual(events[1],['raceFinish',3*10129,true])
 assert.equal(events.length,2)
 assert.equal(metres(),4*10129)
})

test('A relay handoff replaces the grid but does not count as a new game',()=>{
 const {g,events,state,sample,race,metres}=page()
 g.familyMode=true
 for(let i=0;i<2;i++){
  race(i,i+1)
  state.s+=10
  sample()
  state.s=stops[i+1]
  state.done=true
  g.legs.push({})
  sample()
 }
 assert.deepEqual(events.map(e=>e[0]),['race','raceFinish'])
 assert.equal(metres(),10129+10194)
})

test('A journal departure and express arrival skip distance, and fireworks never repeat the arrival',()=>{
 const {g,events,sample,cruise,metres}=page()
 g.onTrip=true
 g.journey=departNear(visits,visits.length-1)
 sample()
 assert.deepEqual(events,[])
 cruise(1)
 const travelled=g.rideDistance.remaining(lap-158)-g.rideDistance.remaining(g.journey.s)
 g.journey.s=lap
 cruise(.001)
 sample()
 assert.deepEqual(events,[['ride',travelled,true],['rideFinish',0,false]])
 g.journey=newTrip()
 for(const stop of visits)cruise(10000)
 assert.equal(metres(),travelled+156516)
 assert.deepEqual(events.slice(2).map(([kind,,live])=>[kind,live]),[['ride',false],['rideFinish',false]])
})

test('Restart, return to garage and tab hide share one minute and flush interrupted distance once',()=>{
 const {g,events,state,sample,race,metres}=page()
 for(let i=0;i<2;i++){
  race()
  state.s=stops[1]
  sample()
  state.s=stops[2]
  sample()
 }
 state.running=false
 sample()
 g.document.hidden=true
 g.document.dispatchEvent(new Event('visibilitychange'))
 g.window.dispatchEvent(new Event('pagehide'))
 assert.deepEqual(events,[['race',10129,true],['race',20323,false],['pulse',10194,false]])
 assert.equal(metres(),2*20323)
})

test('Backgrounding after a new minute drains remaining distance without a second live page',()=>{
 const {g,events,state,sample,race,metres}=page()
 race()
 state.s=stops[1]
 sample()
 g.minute++
 state.s=stops[2]
 sample()
 state.s=stops[3]
 sample()
 g.document.hidden=true
 g.document.dispatchEvent(new Event('visibilitychange'))
 g.window.dispatchEvent(new Event('pagehide'))
 assert.deepEqual(events,[['race',10129,true],['pulse',10194,true],['pulse',15863,false]])
 assert.equal(metres(),course.section().remaining(0)-course.section().remaining(stops[3]))
})

test('Express-only arrival from the journal counts no start, active minute or distance',()=>{
 const {g,events,cruise}=page()
 g.onTrip=true
 g.journey=departNear(visits,visits.length-1)
 g.journey.s=lap
 cruise(.001)
 cruise(.001)
 assert.deepEqual(events,[['rideFinish',0,false]])
})

test('Hidden and offline movement is dropped, and a failed counter cannot halt the game',()=>{
 const {g,events,state,sample,race}=page()
 race()
 state.s=stops[1]
 sample()
 state.s=stops[2]
 sample()
 g.document.hidden=true
 g.document.dispatchEvent(new Event('visibilitychange'))
 g.window.dispatchEvent(new Event('pagehide'))
 assert.deepEqual(events,[['race',10129,true],['pulse',10194,false]])
 g.minute++
 state.s=stops[3]
 sample()
 g.document.hidden=false
 g.navigator.onLine=false
 g.window.dispatchEvent(new Event('offline'))
 state.s=stops[4]
 sample()
 g.navigator.onLine=true
 state.s=stops[5]
 sample()
 assert.deepEqual(events.slice(2),[['pulse',8024,true]])
 g.kartCount=()=>{throw Error('counter blocked')}
 state.s=lap
 state.done=true
 assert.doesNotThrow(sample)
})
