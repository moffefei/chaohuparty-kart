import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chase,chaseFloor,runs,chaseContact,driftPose} from './rush.mjs'
import {runPilot} from './pilot.mjs'

function drive(s,seconds,policy,frequency=30){
 let prev={},command={}
 for(let i=0;i<90*seconds&&!s.done;i++){
  if(i%(90/frequency)===0)command=policy(s)
  s.step(1/90,{...command,tap:!!command.a&&!prev.a,tapB:!!command.b&&!prev.b})
  prev=command
 }
}

for(const [id,[label]] of runs.entries()){
 test(label+' passes all three hoops using ordinary discrete controls',()=>{
  for(const hz of [30,90]){
   const s=chase(id)
   drive(s,38,runPilot,hz)
   assert.ok(s.done)
   assert.equal(s.d,s.c.length)
   assert.equal(s.goals,3)
   assert.equal(s.rewinds,0)
   assert.equal(s.stars,s.c.coins.filter(o=>o.got).length)
   assert.ok(s.stars>=12&&s.stars<=18)
   assert.ok(s.peak>0&&s.peak<=s.stars)
   assert.equal(s.c.deep?s.y>=1&&s.y<=9.4:s.c.air?s.y>17:s.flips===3,true)
   const before=[s.time,s.d,s.stars,s.goals]
   s.step(1/90,{a:true,b:true,x:-1})
   assert.deepEqual([s.time,s.d,s.stars,s.goals],before)
  }
 })
}
test('Ground rises at the crest and falls off on both sides of the log',()=>{
 const s=chase(0)
 assert.ok(chaseFloor(s.c,79,1.35)>1.44)
 assert.equal(chaseFloor(s.c,79,0),0)
 assert.equal(chaseFloor(s.c,79,3),0)
 drive(s,2,()=>({}))
 s.step(1/90,{tap:true})
 assert.ok(!s.ground&&s.vy>0)
 s.step(1/90,{tap:true})
 assert.ok(s.vy<10.25)
})
test('A held boost cannot refill its cooldown, and the flume has curved walls',()=>{
 const s=chase(3)
 assert.ok(chaseFloor(s.c,62,5)>2.5)
 assert.equal(chaseFloor(s.c,62,0),0)
 drive(s,2.5,()=>({}))
 drive(s,.25,()=>({b:true}))
 assert.ok(s.boost>0&&s.cool>s.boost)
 const after=s.cool
 s.step(1/90,{tapB:true})
 assert.ok(s.cool<after)
})
test('Missing every ring returns the rider to the last section without farming stars',()=>{
 const messages=[]
 const s=chase(1,(kind,msg)=>messages.push(msg))
 drive(s,31,()=>({x:1}))
 assert.ok(!s.done&&s.rewinds>0)
 assert.equal(s.goals,0)
 assert.ok(messages.some(t=>t.includes('至少穿过')))
 assert.equal(s.stars,s.c.coins.filter(o=>o.got).length)
 drive(s,40,runPilot)
 assert.ok(s.done&&s.goals>0)
})
test('Air collisions cost hearts; a checkpoint lets the pilot recover',()=>{
 const s=chase(5)
 drive(s,22,()=>({a:true,x:0}))
 assert.ok(s.hits>=3&&s.rewinds>=1&&!s.done)
 drive(s,42,runPilot)
 assert.ok(s.done&&s.goals>0)
})
test('No route finishes while left unattended',()=>{
 for(let i=0;i<10;i++){
  const s=chase(i)
  drive(s,60,()=>({}))
  assert.ok(!s.done&&s.rewinds>0,runs[i][0])
 }
})

test('Only boosting in shallow water creates a short-lived splash shield',()=>{
 const wet=chase(0),dry=chase(0)
 drive(wet,3,s=>({b:s.wet}))
 drive(dry,3,s=>({b:s.d>1}))
 assert.equal(wet.links,1)
 assert.ok(wet.inv>0&&wet.shield>0)
 assert.ok(!dry.inv&&!dry.shield)
 drive(wet,2,()=>({}))
 assert.equal(wet.shield,0)
})

test('The motorcade and the white egrets reward sustained alignment, not a single crossing',()=>{
 for(const id of [1,7]){
  const s=chase(id)
  drive(s,38,runPilot)
  assert.ok(s.links===3&&s.c.guides.every(g=>g.got))
  const miss=chase(id)
  drive(miss,5,()=>({x:1,a:true}))
  assert.equal(miss.links,0)
  assert.equal(miss.draft,0)
 }
})

test('Diving has vertical control and clearance below the vault, without road jumps',()=>{
 const s=chase(2)
 drive(s,3,()=>({a:true}))
 assert.ok(s.y>8&&s.d<65)
 drive(s,1.3,()=>({b:true,x:1}))
 assert.ok(s.y<5&&s.y>=s.c.bank(s.d,s.x)+1)
 assert.ok(!s.ground&&s.c.ramps.length===0)
 drive(s,38,runPilot)
 assert.ok(s.done&&s.goals>=2&&s.flips===0)
})

test('Wall riding charges the board. The bottom of the tube does not',()=>{
 const outside=chase(3),middle=chase(3)
 drive(outside,6,()=>({x:1}))
 drive(middle,6,()=>({}))
 assert.ok(outside.links>0)
 assert.equal(middle.links,0)
})

test('An oncoming metro occupies the lane through the tail. A jump cannot clear it',()=>{
 const left=chase(6),right=chase(6)
 drive(left,5,()=>({x:-1}))
 drive(right,5,s=>({x:Number(s.d<49),a:s.d>42}))
 assert.equal(left.hits,0)
 assert.equal(right.hits,1)
 assert.ok(right.x<1)
 const rear=chase(6)
 drive(rear,6,s=>({x:s.d>51?1:0}))
 assert.equal(rear.hits,1)
})

test('Sailboat, jellyfish, suspended parcel, geyser and asteroid change the safe path over time',()=>{
 for(const [id,kind] of [[4,'sail'],[2,'jelly'],[5,'crane'],[7,'jet'],[9,'meteor']]){
  const c=chase(id).c,o=c.blocks.find(o=>o.kind===kind)
  let avoided=false
  for(let n=0;n<8;n++){
   const {x,y}=driftPose(o,n),p={c,x,y,time:n}
   assert.ok(chaseContact(o,p),kind)
   for(let step=1;step<=7;step++)
    if(!chaseContact(o,{...p,time:n+step}))avoided=true
  }
  assert.ok(avoided,kind)
 }
})

test('Magnetic arm contacts the hub and both blades but leaves two open quadrants',()=>{
 const c=chase(8).c,o=c.blocks.find(o=>o.kind==='rotor')
 for(const time of [0,1.5,3]){
  const {angle}=driftPose(o,time)
  const at=(r,a)=>chaseContact(o,{c,x:r*Math.cos(a),y:6+r*Math.sin(a),time})
  assert.ok(at(0,angle)&&at(4,angle)&&at(-4,angle))
  for(const r of [-4,4])assert.ok(!at(r,angle+Math.PI/2))
 }
})
