import {test} from 'node:test'
import assert from 'node:assert/strict'
import {geographicTrack} from './geo/track.mjs'
import {courseDistances,placeRivals} from './race-map.mjs'

const {gates,centerline,lap}=geographicTrack()
const box={x:-833,y:-524,width:1600,height:1048}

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

test('Markers stay clear of the player and each other, even with ten cars at the same finish line',()=>{
 for(const [x,y] of [...centerline,...gates.map(g=>g.xz)]){
  const markers=Array.from({length:9},()=>({anchorX:x,anchorY:y}))
  placeRivals({x,y},markers,box)
  for(const [i,p] of markers.entries()){
   assert.ok(Math.hypot(p.x-x,p.y-y)>=128)
   assert.ok(p.x>=box.x+47&&p.x<=box.x+box.width-47)
   assert.ok(p.y>=box.y+47&&p.y<=box.y+box.height-47)
   for(const q of markers.slice(0,i))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=98)
  }
 }
})

test('A close rival stays on the correct side, then returns to its exact position once clear',()=>{
 const player={x:0,y:0}
 for(const direction of [-1,1]){
  const other={anchorX:direction,anchorY:0}
  placeRivals(player,[other],box)
  assert.ok(other.x*direction>0)
  other.anchorX=240*direction
  placeRivals(player,[other],box)
  assert.equal(other.x,other.anchorX)
  assert.equal(other.y,other.anchorY)
 }
})
