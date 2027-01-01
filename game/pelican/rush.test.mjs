import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chase,chaseFloor,runs} from './rush.mjs'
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
   assert.equal(s.c.air?s.y>17:s.flips===3,true)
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
