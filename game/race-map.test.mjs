import {test} from 'node:test'
import assert from 'node:assert/strict'
import {geographicTrack} from './geo/track.mjs'
import {courseDistances,mountRaceMap} from './race-map.mjs'

const {gates,lap}=geographicTrack()

test('All ten displayed distances add up to the displayed lap, including the return to the first gate',()=>{
 const stops=gates.map(g=>g.fraction*lap).concat(lap)
 const displayed=courseDistances(stops)
 const metres=label=>Math.round(parseFloat(label)*1000)
 assert.equal(displayed.stages.length,10)
 assert.equal(displayed.lap,'15.584 km')
 let cumulative=0
 for(const [i,label] of displayed.stages.entries()){
  assert.match(label,/^\d+\.\d{3} km$/)
  assert.ok(Math.abs(metres(label)-(stops[i+1]-stops[i]))<1)
  cumulative+=metres(label)
  assert.equal(cumulative,Math.round(stops[i+1]))
 }
 assert.equal(cumulative,metres(displayed.lap))
 assert.deepEqual(courseDistances([0,123.6,247.2]),{lap:'0.247 km',stages:['0.124 km','0.123 km']})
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
