import test from 'node:test'
import assert from 'node:assert/strict'
import {CatmullRomCurve3,Vector3} from 'three'
import {geographicTrack} from './geo/track.mjs'
import {sampleGrade} from './grade.mjs'
import {shoreRoutes} from './shore-route.mjs'

const map=geographicTrack()
const road=new CatmullRomCurve3(map.centerline.map(([x,z])=>new Vector3(x*4,0,z*4)),true)
road.arcLengthDivisions=6400
const lap=road.getLength()
const stops=map.gates.map(g=>g.fraction*lap).concat(lap)
const level=d=>sampleGrade(map.rows,d/lap)*.01

test('the compressed road preserves the original lap length, 10 gates and a smooth finish',()=>{
 assert(Math.abs(lap-15584.301559)<.001)
 assert.equal(stops.length,11)
 assert(road.getPointAt(0).distanceTo(road.getPointAt(1))<1e-6)
 for(const [i,{fraction,xz:[x,z]}] of map.gates.entries()){
  assert(stops[i+1]>stops[i])
  assert(road.getPointAt(fraction).distanceTo(new Vector3(x*4,0,z*4))<.001)
 }
 for(let d=0;d<lap;d++){
  const bend=road.getTangentAt(d/lap).angleTo(road.getTangentAt(((d+1)%lap)/lap))
  assert(bend<1/80,'sharper than an 80 m bend at '+d)
 }
})

test('elevation and shoreline wrap continuously, with a driveable approach to every crest',()=>{
 assert.equal(map.rows.length,1536)
 assert.equal(map.rows.length,map.centerline.length)
 for(const f of [-1.05,-.012,0,.198,1.75]){
  for(const col of [0,1])assert(Math.abs(sampleGrade(map.rows,f,col)-sampleGrade(map.rows,f+1,col))<1e-9)
 }
 const spacing=lap/map.rows.length
 for(const [i,[height,width,forest,crops,built]] of map.rows.entries()){
  assert(height>0 && width>=146 && width<=282)
  assert([forest,crops,built].every(v=>v>=0&&v<=100))
  const next=map.rows[(i+1)%map.rows.length][0]
  assert(Math.abs(next-height)*.01/spacing<.056)
 }
 assert(level(7385)>7 && level(7385)-level(11065)>5)
})

test('bridges stay clear of the starting grids and the eight junctions',()=>{
 assert.deepEqual(map.spans.map(b=>b.id),['nanfei','chaohu','zhao','baishi','hangbu','pai'])
 const forks=shoreRoutes(stops)
 for(const {d,half} of map.spans){
  assert(stops.every(s=>Math.abs(s-d)>half+25))
  assert(forks.every(f=>d+half<f.start-55||d-half>f.end+55))
  for(let x=-half;x<=half;x+=.5){
   assert(level(d+x)-1.49>-.48)
   assert(Math.abs(level(d+x)-level(d))<.2)
  }
 }
})

test('each terrain run has a matching crop mask and the island rises above the water',()=>{
 const occupied=new Set()
 for(const [z,x,altitude,crops] of map.grid.runs){
  const row=Buffer.from(altitude,'base64')
  assert.equal(row.length,Buffer.from(crops,'base64').length)
  for(let i=0;i<row.length;i++){
   const key=(x+i*map.grid.step)+z*8192
   assert(!occupied.has(key)&&row[i]>0)
   occupied.add(key)
  }
 }
 assert(occupied.size>40000)
 assert.equal(map.ridges.length,2)
 for(const data of map.ridges)assert.equal(Buffer.from(data,'base64').length,192*192)
 const heights=map.island.flat()
 assert(heights.some(v=>v<0)&&heights.some(v=>v>70))
 assert(map.island[0].every(v=>v<0)&&map.island.at(-1).every(v=>v<0))
})
