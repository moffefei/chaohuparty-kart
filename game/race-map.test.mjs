import {test} from 'node:test'
import assert from 'node:assert/strict'
import {geographicTrack} from './geo/track.mjs'
import {courseDistances,mountRaceMap} from './race-map.mjs'

const {gates,lap,roadMetres}=geographicTrack()
const stops=gates.map(g=>g.fraction*lap).concat(lap)
const displayed=courseDistances(stops,roadMetres)

test('All ten displayed distances add up to the displayed lap, including the return to the first gate',()=>{
 const metres=label=>Math.round(parseFloat(label)*1000)
 assert.equal(displayed.stages.length,10)
 assert.equal(displayed.lap,'156.516 km')
 assert.deepEqual(displayed.stages.map(metres),[10129,10194,15863,19567,8024,25536,17076,17580,14438,18109])
 let cumulative=0
 for(const [i,label] of displayed.stages.entries()){
  assert.match(label,/^\d+\.\d{3} km$/)
  cumulative+=metres(label)
  assert.equal(cumulative,Math.round(stops[i+1]/lap*roadMetres))
 }
 assert.equal(cumulative,metres(displayed.lap))
})

test('road distance covers every sprint from the actual grid, then counts down to zero only at the gate',()=>{
 const tour=displayed.section(0,10,16)
 assert.equal(tour.label(16),'156.516 km')
 for(let i=0;i<10;i++){
  const from=stops[i]+16,end=stops[i+1],race=displayed.section(i,i+1,from)
  assert.equal(race.progress(from-20),0)
  assert.equal(race.label(from),displayed.stages[i])
  assert.equal(tour.label(stops[i],end),displayed.stages[i])
  assert.equal(race.label(end-.01),'1 m')
  assert.equal(race.label(end+.01),'0 m')
  assert.equal(race.progress(end),1)
  for(let s=from;s<end;s+=.5){
   assert(race.remaining(s)>=race.remaining(s+.5))
   assert(tour.progress(s)<tour.progress(s+.5))
   assert.equal(race.remaining(s,s-10),0)
  }
 }
})

function mapFixture(){
 const pin={},dots=[]
 const svg={
  ownerDocument:{createElementNS:()=>({setAttribute(k,v){this[k]=v}})},
  querySelector:id=>id==='#pin'?pin:{replaceChildren(){dots.length=0},append(dot){dots.push(dot)}},
  classList:{toggle(){}},setAttribute(){}
 }
 pin.setAttribute=(k,v)=>{pin[k]=v}
 const xy=dot=>[dot.cx,dot.cy]
 const project=s=>({x:4*s,z:4*(100-s)})
 return {pin,dots,xy,run:(cars,driver)=>mountRaceMap(svg,cars,driver,project,4)}
}

test('The driver and all nine rivals share one point at equal progress, even on separate lanes and detours',()=>{
 const {pin,dots,xy,run}=mapFixture()
 const cars=Array.from({length:10},(_,i)=>({s:45,x:i%3-1,detour:i%2?{width:20}:null}))
 const update=run(cars,cars[4])
 update()
 assert.equal(dots.length,9)
 for(const dot of [pin,...dots])assert.deepEqual(xy(dot),[45,55])
 cars[4].s=60;cars[1].s=52
 update()
 assert.deepEqual(xy(pin),[60,40])
 assert.deepEqual(xy(dots[1]),[52,48])
 assert.equal(dots.filter(dot=>dot.cx===45).length,8)
})

test('A new field drops stale cars and maps the player by identity, not by grid position',()=>{
 const {pin,dots,xy,run}=mapFixture()
 const a={s:15},b={s:2},c={s:-4.1}
 run([a,b,c],b)()
 assert.deepEqual(xy(pin),[2,98])
 assert.deepEqual(dots.map(xy),[[15,85],[-4.1,104.1]])
 run([a],a)()
 assert.equal(dots.length,0)
 assert.deepEqual(xy(pin),[15,85])
})
