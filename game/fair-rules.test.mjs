import test from 'node:test'
import assert from 'node:assert/strict'
import {geographicTrack} from './geo/track.mjs'
import {seasonRun} from './evolution.mjs'
import {shoreRoutes} from './shore-route.mjs'
import {fairClear,fairGrant,fairPlan,fairPose,fairPower,fairPowers,fairRun,fairScore,fairStar,fairTake,fairTrick} from './fair-rules.mjs'

const map=geographicTrack()
const stops=map.gates.map(g=>g.fraction*15584.30156).concat(15584.30156)
const branches=shoreRoutes(stops)
const car=(x=0)=>({x,time:10,shield:0,ban:0,hit:0,boost:0,immune:0})
function parcelRange(i){
 const l=stops[i+1]-stops[i]
 return [80,80+Math.floor(Math.floor(l/92)*.55)*92,l*.24,l*.51,l*.81].map((v,k)=>({type:k<2?'chip':'box',d:v+stops[i]}))
}

test('each lake stage has all six gifts, a full slalom, a jump and a moving gate, clear of branch roads',()=>{
 for(let i=0;i<10;i++){
  const items=parcelRange(i)
  const plan=fairPlan(stops[i],stops[i+1],i,items,[],branches)
  assert.deepEqual(new Set(plan.filter(e=>e.kind==='gift').map(e=>e.power)),new Set(Object.keys(fairPowers)))
  assert.ok(plan.some(e=>e.kind==='ramp'))
  assert.ok(plan.some(e=>e.kind==='star'))
  const balloons=plan.filter(e=>e.kind==='balloon')
  assert.ok(balloons.length>=3&&balloons.length%3===0)
  for(const [n,e] of balloons.entries())assert.equal(e.index,n%3)
  for(const [n,e] of plan.entries()){
   assert.ok(!n||plan[n-1].d<=e.d)
   assert.ok(!branches.some(f=>e.d>f.start-(e.kind==='ramp'?63:30)&&e.d<f.end+18))
   assert.ok(!items.some(o=>Math.abs(e.d-o.d)<14))
  }
 }
})
test('yearly race keeps the twelve gates clear, including January and February',()=>{
 const gates=seasonRun(0,stops[1]).gates
 const plan=fairPlan(0,stops[1],0,[],gates,branches)
 assert.equal(plan[0].kind,'gift')
 assert.ok(plan.some(e=>e.kind==='ramp'&&e.d<200))
 for(const e of plan)for(const g of gates)assert.ok(Math.abs(e.d-g.d)>=14)
 assert.equal(fairClear(plan,{type:'chip',d:plan[0].d}),false)
 assert.equal(fairClear(plan,{type:'monster',d:plan[0].d}),true)
})
test('each choice row pays once even on the lane seam and after a collision rolls back progress',()=>{
 for(const x of [-4.5,-1.775,-1.774,0,1.775,1.7751,4.5]){
  const run=fairRun(),kart=car(x)
  const gifts=fairPlan(0,stops[1],0).slice(0,3)
  for(let i=0;i<2;i++)for(const e of gifts)fairTake(run,e,kart)
  assert.equal(run.gifts,1)
  assert.equal(fairPower(run,'magnet',10),Math.abs(x)<=1.775)
 }
})
test('countdown, expiry, restarts and detours award no phantom powers',()=>{
 const run=fairRun(),kart=car()
 assert.equal(fairPower(run,'clone',-3),false)
 fairGrant(run,kart,'double')
 assert.equal(fairPower(run,'double',17.9),true)
 assert.equal(fairPower(run,'double',18),false)
 assert.equal(fairPower(fairRun(),'double',12),false)
 assert.equal(fairTake(run,{kind:'star',x:0},{...kart,detour:{}}),false)
 assert.equal(fairScore(run),0)
})
test('bubble never shortens protection and rockets respect the ban',()=>{
 const run=fairRun(),kart=car()
 kart.shield=12;kart.ban=3
 fairGrant(run,kart,'bubble');fairGrant(run,kart,'rocket')
 assert.equal(kart.shield,12);assert.equal(kart.boost,0)
 kart.ban=0;kart.hit=1;fairGrant(run,kart,'rocket')
 assert.equal(kart.hit,0);assert.equal(kart.boost,3.2)
})
test('an airborne kart can trick once. An early spin and a late tail flick both land aligned',()=>{
 for(const press of [10.1,10.93]){
  const run=fairRun(),kart=car()
  assert.equal(fairTrick(run,10),false)
  assert.ok(fairTake(run,{kind:'ramp',x:0},kart))
  assert.ok(fairTrick(run,press))
  assert.equal(fairTrick(run,press+.02),false)
  assert.ok(fairPose(run.flight,10.6).height>2.5)
  const end=fairPose(run.flight,10+run.flight.duration)
  assert.ok(end.land&&end.height===0&&Math.abs(end.whip)<1e-6)
  assert.equal(end.spin,press===10.1?1:0)
  assert.equal(fairScore(run),3)
 }
})
test('three consecutive balloon pops earn a set, a missed one breaks it, clones cover adjacent lanes',()=>{
 for(const helper of [true,false]){
  const run=fairRun(),kart=car()
  if(helper)fairGrant(run,kart,'clone')
  for(const [index,x] of [0,3.55,0].entries())fairTake(run,{kind:'balloon',index,x,group:0},kart)
  assert.equal(run.sets,helper?1:0)
  assert.equal(fairScore(run),helper?5:2)
 }
})
test('the moving target sweeps across the lanes, freezes with time, and only awards the driver inside',()=>{
 const run=fairRun(),e={kind:'star',phase:0}
 e.x=fairStar(e,1)
 assert.equal(e.x,fairStar(e,1))
 assert.ok(e.x>3&&fairStar(e,3)<-3)
 assert.equal(fairTake(run,{...e},car()),false)
 assert.equal(fairTake(run,e,car(3.55)),true)
 assert.equal(fairScore(run),3)
})
