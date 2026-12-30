import test from 'node:test'
import assert from 'node:assert/strict'
import {geographicTrack} from './geo/track.mjs'
import {shoreRoutes,shorePose,passJunction,shoreTarget,sameRoad,shoreMarks} from './shore-route.mjs'
import {lockOn,shoot,fly} from './race.mjs'
import {blockadeRoute} from './veto.mjs'
import {seasonRun} from './evolution.mjs'
import {CatmullRomCurve3,Vector3} from 'three'

const map=geographicTrack()
const curve=new CatmullRomCurve3(map.centerline.map(([x,z])=>new Vector3(x*4,0,z*4)),true)
curve.arcLengthDivisions=6400
const length=curve.getLength(),stops=[...map.gates.map(g=>g.fraction*length),length]
const routes=shoreRoutes(stops)
function car(path,x){
 return {s:path.start+.25,detour:null,coins:0,rings:0,boost:0,flights:0,piers:0,goldRings:0,x}
}
test('seven flight paths and six piers cover all ten sectors and meet the ground',()=>{
 assert.equal(routes.filter(f=>f.height).length,7)
 assert.equal(routes.filter(f=>!f.height).length,6)
 assert.equal(routes.flatMap(f=>f.rings).length,46)
 assert.equal(new Set(routes.map(f=>f.stage)).size,10)
 assert(routes.every((f,i)=>i===0||f.start>routes[i-1].end+100))
 for(const f of routes){
  assert(f.start>=stops[f.stage]+170&&f.end<stops[f.stage+1]-90)
  for(const d of [f.start-1,f.start,f.end,f.end+1])assert.deepEqual(shorePose(f,d),{x:0,y:0,wing:0})
  const top=shorePose(f,(f.start+f.end)*.5)
  assert.equal(top.wing,f.height?1:0)
  assert(Math.abs(top.y-(f.height||.46))<.001)
  for(let d=f.start;d<f.end;d+=.25){
   const a=shorePose(f,d),b=shorePose(f,d+.25)
   assert(Math.abs(a.y-b.y)<.095&&Math.abs(a.x-b.x)<.16)
   if(a.y>.001)assert(a.x-6.12>7.05,'a raised deck must not cross the main road')
  }
 }
})
test('a second fork offers a different racing line, and a steady right lane earns the Guishan jet',()=>{
 for(const stage of [3,5,7]){
  const [first,second]=routes.filter(f=>f.stage===stage)
  assert.notDeepEqual(first.rings.map(r=>r.x),second.rings.map(r=>r.x))
 }
 const f=routes.find(f=>f.stage===4),c=car(f,3.55)
 passJunction(c,f.start-.3,f)
 for(const r of f.rings){
  c.s=r.d
  passJunction(c,c.s-.3,f)
 }
 c.s=f.end
 assert.equal(passJunction(c,c.s-.3,f),'jet')
 assert.equal(c.goldRings,2)
})
test('choose once by lane, no double collection after a rear-end bump',()=>{
 for(const f of routes){
  for(const x of [-4.5,0,1.84,1.85,3.55,4.5]){
   const c=car(f,x)
   assert.equal(passJunction(c,f.start-.1,f),x<1.85?'main':'fork')
   c.x=3.55;passJunction(c,f.start-.1,f)
   assert.equal(c.detour,x<1.85?null:f)
   if(!c.detour)continue
   for(const ring of f.rings){
    c.x=ring.x;c.s=ring.d+.01
    assert.equal(passJunction(c,ring.d-.1,f),'gold')
    assert.equal(passJunction(c,ring.d-.1,f),undefined)
   }
   assert.equal(c.coins,2*f.rings.length)
   c.s=f.end+.2
   assert.equal(passJunction(c,f.end-.2,f),'jet')
   assert.equal(c.boost,1.45);assert.equal(c.detour,null)
   assert.equal(c.flights+c.piers,1)
  }
 }
})
test('a missed ring gives no coins or guaranteed boost, even during a glide',()=>{
 const f=routes[0],c=car(f,3.55)
 passJunction(c,f.start-.1,f)
 for(const r of f.rings){
  c.x=-3.55;c.s=r.d+.3
  assert.equal(passJunction(c,r.d-.1,f),'miss')
 }
 c.s=f.end
 assert.equal(passJunction(c,f.end-.1,f),'merge')
 assert.equal(c.boost+c.coins,0)
})
test('no targeting or blast damage between routes, rivals can take the fork and aim at rings',()=>{
 const f=routes[0],a=car(f,3.55),b=car(f,3.55)
 Object.assign(b,{s:f.start-8,speed:25,coins:0,immune:0,shield:0})
 Object.assign(a,{s:f.start-20,grid:3,bomb:2,cool:0,shots:0,speed:20})
 assert.equal(shoreTarget(a,f),3.55)
 const field=[a,b]
 assert.equal(lockOn(a,sameRoad(a,field)),b)
 const shot=shoot(a,field,[])
 b.s=f.start+.3;passJunction(b,f.start-.2,f)
 b.s=shot.end
 assert.equal(lockOn(a,sameRoad(a,field)),null)
 assert.equal(shoreTarget(b,f),f.rings[0].x)
 a.s=shot.end
 fly(shot,2,field.filter(c=>c.detour===null),()=>assert.fail('cross-route damage'))
 assert.equal(b.hit,undefined)
})
test('the event gates and launch sections leave a full warning window',()=>{
 for(let i=0;i<=100;i++){
  const r=()=>i/101
  for(const gates of [null,seasonRun(0,stops[1]).gates]){
   const marks=blockadeRoute(0,gates?stops[1]:length,gates,r).marks
   const adjusted=shoreMarks(marks,routes)
   assert.equal(marks.length,adjusted.length)
   for(const [j,d] of adjusted.entries()){
    if(j)assert(d>adjusted[j-1]+68)
    for(const f of routes)assert(d<=f.start-34||d>=f.end+70)
   }
  }
 }
})
