import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from './journey.mjs'
import {expedition,planar} from './rules.mjs'
import {steer} from './pilot.mjs'

// Inputs only. The setup for a failed action must be reachable by a player.
function session(id){
 const game=expedition(chapters[id])
 const p=game.hero
 let aHeld=false,bHeld=false
 const step=({x=0,z=0,a=false,b=false}={})=>{
  game.step(1/90,{x,z,a,b,tap:a&&!aHeld,tapB:b&&!bHeld})
  aHeld=a;bHeld=b
 }
 const fly=({x,z,y})=>{
  const key=v=>Math.abs(v)<.42?0:Math.sign(v)
  step({x:key(x-p.x),z:key(z-p.z),a:y-p.y>.38,b:p.y-y>.38})
 }
 function seek(goal,condition=()=>goal.got){
  for(let n=0;n<1400&&!condition();n++)step(steer(game,goal,aHeld,bHeld))
  assert.ok(condition())
 }
 return {game,p,step,fly,seek}
}

test('A suspended parcel swings, requires a high approach, and scores only at its receiver',()=>{
 const {game:s,p,fly,seek}=session(5)
 const box=s.gems[0],basket=s.baskets[0]
 seek(box,()=>s.cargo)
 let swing=0
 for(let n=0;n<200;n++){
  fly({...basket,y:2})
  swing=Math.max(swing,planar(p,s.cargo))
 }
 assert.ok(swing>.5&&swing<=1.351)
 assert.ok(planar(p,basket)<.9)
 assert.equal(s.taken,0)
 assert.ok(!s.cargo.above)
 seek(box)
 assert.equal(s.taken,1)
 assert.equal(s.cargo,null)
 assert.ok(basket.at>0)
 assert.ok(planar(basket,s.checkpoint)<.01)
})

test('Attacking through the shield fails and the crown closes again at half health',()=>{
 const {game:s,step,seek}=session(6)
 const [a,b,c]=s.gems,boss=s.threats[2]
 seek(a)
 seek(b)
 // Chase the boss and keep firing on the floor, deliberately missing a jump.
 for(let n=0;n<290&&!s.wave?.passed;n++){
  const input=steer(s,c,false,true)
  step({...input,a:false,b:true})
 }
 assert.ok(s.wave.passed)
 assert.equal(boss.hp,boss.maxHp)
 seek(c,()=>boss.hp===3)
 assert.ok(s.closed)
 assert.equal(s.shield,1)
 seek(c)
 assert.equal(s.shield,0)
 assert.equal(s.gold,false)
 assert.ok(s.ready)
})

test('Missing the magnetic launch keeps the second pad unpowered until the player jumps back',()=>{
 const {game:s,p,step,seek}=session(8)
 const [a,b]=s.gems
 seek(a)
 assert.equal(p.ground,false)
 assert.ok(p.vy>10)
 for(let n=0;n<180;n++)step()
 assert.ok(p.ground)
 assert.equal(s.target(),s.coils[0])
 assert.equal(b.turn,1)
 seek(b)
 assert.ok(s.coils[0].at>0)
 assert.equal(s.target(),s.coils[1])
})

test('A ship can reach the return gate before changing altitude but cannot leave through it',()=>{
 const {game:s,p,seek,fly}=session(9)
 const [a,b]=s.gems
 seek(a)
 assert.equal(s.target(),s.sails[0])
 seek(b)
 assert.ok(s.ready&&s.blockExit)
 for(let n=0;n<240;n++)fly(s.gate)
 assert.ok(planar(p,s.gate)<1)
 assert.equal(s.done,false)
 assert.equal(s.target(),s.sails[1])
 seek(s.gate,()=>s.done)
 assert.ok(!s.blockExit)
 assert.ok(s.sails.every(a=>a.at>0))
})
