import assert from 'node:assert/strict'
import test from 'node:test'
import {geographicTrack} from './geo/track.mjs'
import {sampleGrade} from './grade.mjs'
import {shoreRoutes} from './shore-route.mjs'
import {courseFeatures,courseFeature,courseHeight,coursePace} from './course-features.mjs'
import {moveCar,raceGrid} from './race.mjs'

const map=geographicTrack()
const stops=map.gates.map(g=>g.fraction*map.lap).concat(map.lap)
const base=d=>sampleGrade(map.rows,d/map.lap)*.01
const level=d=>courseHeight(d,base(d))
const [lake,ridge,park]=courseFeatures

test('the three rides fit sprints 03, 06 and 10 without moving gates, forks or spans',()=>{
 assert.deepEqual(courseFeatures.map(f=>f.stage+1),[3,6,10])
 const forks=shoreRoutes(stops)
 for(const f of courseFeatures){
  const {stage,start,end}=f
  assert(start>stops[stage]+100&&end<stops[stage+1]-100)
  assert.equal(courseFeature(start-1),undefined)
  assert.equal(courseFeature(start-65,72),f)
  assert.equal(courseFeature((start+end)/2),f)
  assert(forks.every(b=>b.end<start-70||b.start>end+70))
  assert(map.spans.every(b=>b.d+b.half<start-70||b.d-b.half>end+70))
 }
 for(let d=0;d<map.lap;d++)if(!courseFeature(d))assert.equal(level(d),base(d))
})

test('smooth transitions, submerged glass roof and a mountain above the road',()=>{
 for(const {start,end} of courseFeatures){
  for(const d of [start,end]){
   assert.equal(level(d),base(d))
   for(const h of [-.1,.1])assert(Math.abs(level(d+h)-base(d+h))<.0002)
  }
  for(let d=start;d<=end;d+=.5){
   assert(Math.abs(level(d+1)-level(d))<.60)
   assert(Math.abs(level(d-1)+level(d+1)-2*level(d))<.03)
  }
 }
 for(let d=lake.start+125;d<=lake.end-125;d++)assert(level(d)+16<-.48)
 const centre=(ridge.start+ridge.end)/2
 assert(level(centre)+4<base(centre))
})

test('three coaster hills change speed without overriding the manual pedal',()=>{
 const high=offset=>level(park.start+offset)-base(park.start+offset)
 assert.deepEqual([0,123,210,284,354,412,480].map(x=>Math.round(high(x))),[0,39,5,25,3,12,0])
 assert(coursePace(park.start+62,30)<25)
 assert(coursePace(park.start+167,30)>40)
 for(const d of [lake.start,ridge.start,park.start,park.end])assert.equal(coursePace(d,30),30)
 const [car]=raceGrid(0,0)
 car.s=park.start+167;car.speed=0
 for(let i=0;i<120;i++)moveCar(car,0,false,1/60,coursePace(car.s,30),false,0)
 assert.equal(car.s,park.start+167)
})
