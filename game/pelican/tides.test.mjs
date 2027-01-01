import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from './journey.mjs'
import {expedition,planar} from './rules.mjs'
import {steer} from './pilot.mjs'

function play(id){
 const messages=[]
 const s=expedition(chapters[id],(kind,obj,caption)=>messages.push(caption))
 let lastA=false,lastB=false
 function step({x=0,z=0,a=false,b=false}={}){
  s.step(1/90,{x,z,a,b,tap:a&&!lastA,tapB:b&&!lastB})
  lastA=a;lastB=b
 }
 function hold(n,keys){for(let i=0;i<n;i++)step(keys)}
 function approach(target,arrived=()=>target.got){
  for(let i=0;i<900&&!arrived();i++)step(steer(s,target,lastA,lastB))
  assert.ok(arrived(),chapters[id].name+' failed approaching '+[target.x,target.z])
 }
 return {s,p:s.hero,messages,step,hold,approach}
}

test('A bubble is not enough. Pull in the indicated direction and keep the cable attached',()=>{
 const {s,hold,approach}=play(2)
 const [a,b]=s.gems
 approach(s.bubbles[0],()=>s.carry)
 approach(a,()=>s.tied===s.lines[0])
 hold(60,{b:true})
 assert.equal(s.taken,0)
 assert.equal(s.lines[0].draw,0)
 hold(65,{x:-1})
 assert.equal(s.tied,null)
 assert.equal(s.carry,true)
 assert.equal(s.taken,0)
 approach(a)
 assert.equal(s.lines[0].draw,1)
 assert.equal(s.carry,false)
 approach(s.bubbles[1],()=>s.carry)
 approach(b,()=>s.tied===s.lines[1])
 hold(50,{a:true})
 assert.equal(s.taken,1)
 hold(160,{b:true})
 assert.equal(s.lines[1].draw,1)
 assert.ok(s.ready)
})

test('Sideways drift cannot substitute for jumping or braking at the lock',()=>{
 const {s,p,hold,approach,messages}=play(4)
 const [a,b,c]=s.gems
 hold(73,{x:1})
 hold(142,{z:-1})
 assert.equal(s.taken,0)
 assert.ok(p.z>0&&messages.some(m=>m?.includes('浪尖')))
 approach(a)
 assert.ok(p.y>.25)
 const sign=d=>Math.abs(d)<.41?0:Math.sign(d)
 for(let i=0;i<190&&!messages.some(m=>m?.includes('先按住刹船'));i++)
  hold(1,{x:sign(b.x-p.x),z:sign(b.z-p.z),a:true})
 assert.equal(s.taken,1)
 assert.equal(s.lock.open,false)
 assert.ok(messages.some(m=>m?.includes('先按住刹船')))
 hold(27,{b:true})
 assert.ok(s.lock.lift>0&&s.lock.lift<1)
 hold(54)
 assert.equal(s.lock.lift,0)
 approach(b)
 assert.equal(s.lock.open,true)
 approach(c)
 assert.ok(p.y>.25&&s.ready)
})

test('Tandem flight allows a missed approach and a held right key. Two egrets raise a walkable bridge',()=>{
 const {s,p,hold,approach}=play(7)
 const [a,b]=s.gems
 approach(a)
 approach(s.perch,()=>planar(p,s.perch)<.85)
 hold(87)
 hold(1,{b:true})
 assert.ok(s.glide.active)
 hold(180)
 assert.equal(s.glide.landed,false)
 assert.equal(s.taken,1)
 assert.ok(planar(p,s.perch)<.1)
 hold(1,{b:true})
 hold(170,{x:1})
 assert.equal(s.glide.landed,true)
 assert.equal(s.taken,1)
 assert.equal(s.extraFloor(2,-17),-8)
 hold(12)
 hold(1,{b:true})
 assert.ok(s.ready&&b.got)
 hold(90)
 for(const r of s.rafts)assert.equal(s.extraFloor(r.x,r.z),.8)
 const lives=s.lives
 for(const r of s.rafts){
  for(let t=0;t<80&&planar(p,r)>.42;t++){
   hold(1,{x:Math.abs(r.x-p.x)>.24?Math.sign(r.x-p.x):0,z:-1})
   assert.equal(p.ground,true)
  }
 }
 assert.ok(p.z<-19&&s.lives===lives)
})
