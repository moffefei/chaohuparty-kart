import test from 'node:test'
import assert from 'node:assert/strict'
import {CatmullRomCurve3,Vector3} from 'three'
import {geographicTrack} from './geo/track.mjs'
import {courseFeatures} from './course-features.mjs'
import {shoreRoutes} from './shore-route.mjs'
import {seasonRun} from './evolution.mjs'
import {fairPlan} from './fair-rules.mjs'
import {droneSpots} from './drone-spots.mjs'

const map=geographicTrack()
const curve=new CatmullRomCurve3(map.centerline.map(([x,z])=>new Vector3(4*x,0,4*z)),true)
curve.arcLengthDivisions=6400
const length=curve.getLength(),stops=map.gates.map(g=>g.fraction*length).concat(length)
const branches=shoreRoutes(stops)
const spots=droneSpots(stops,branches)

test('each sprint has one reachable drone and the first hop lands before the fork',()=>{
 assert.equal(spots.length,stops.length-1)
 assert.deepEqual(spots[0],{d:116,x:0,span:98})
 for(const [i,{d,x,span}] of spots.entries()){
  assert.ok([-3.55,0,3.55].includes(x))
  assert.ok(d>stops[i]+60&&d+span<=stops[i+1]-24)
  assert.ok(span>=(i===0?90:160)&&span<=210)
  for(const fork of branches)assert.ok(d>fork.end+14||d+span<=fork.start-11,fork.name)
 }
})

test('the whole flight corridor clears roofs, bridge pylons and sharp bends',()=>{
 for(const {d,span} of spots){
  for(const f of courseFeatures)assert.ok(d>f.end+14||d+span<f.start-14,f.label)
  for(const b of map.spans)assert.ok(d>b.d+b.half+14||d+span<b.d-b.half-14,b.name)
  for(let s=d;s<=d+span;s+=2){
   const a=curve.getTangentAt((s-10)/length),b=curve.getTangentAt((s+10)/length)
   assert.ok(a.angleTo(b)<5*Math.PI/180,'tight bend near '+s)
  }
 }
})

test('drones leave room for deliveries, prior jumps and landings across gift variants',()=>{
 for(const [i,{d,span}] of spots.entries()){
  const start=stops[i],end=stops[i+1],len=end-start
  const parcels=[80,80+92*Math.floor(Math.floor(len/92)*.55),.24*len,.51*len,.81*len]
   .map((offset,j)=>({type:j<2?'chip':'box',d:start+offset}))
  for(const p of parcels)assert.ok(p.d<=d-15||p.d>=d+span+9,'delivery near '+d)
  const drone={type:'drone',...spots[i]}
  const plans=[[[...parcels,drone],[]]]
  if(i===0)plans.push([[drone],seasonRun(start,end).gates])
  for(const [items,gates] of plans){
   assert.ok(gates.every(g=>Math.abs(g.d-d)>14&&Math.abs(g.d-d-span)>3))
   for(let seed=0;seed<6;seed++){
    const plan=fairPlan(start,end,i,items,gates,branches,seed)
    for(const e of plan){
     assert.ok(Math.abs(e.d-d)>=14,'overlapping '+e.kind+' at '+d)
     if(e.kind==='ramp'){
      assert.ok(e.d<=d-65||e.d>=d+21)
      assert.ok(Math.abs(e.d-d-span)>20)
     }
    }
   }
  }
 }
})
