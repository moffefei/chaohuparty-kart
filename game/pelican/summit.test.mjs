import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from './journey.mjs'
import {expedition,floorAt} from './rules.mjs'
import {summitPilot} from './summit-pilot.mjs'

function trip(id){
 const events=[]
 const s=expedition(chapters[id],kind=>events.push(kind))
 let aHeld=false,bHeld=false
 function step({x=0,z=0,a=false,b=false}={}){
  s.step(1/90,{x,z,a,b,tap:a&&!aHeld,tapB:b&&!bHeld})
  aHeld=a;bHeld=b
 }
 const follow=goal=>summitPilot(s,goal,aHeld,bHeld)
 function until(condition,control){
  for(let j=0;j<900&&!condition();j++)step(control?.())
  assert.ok(condition(),chapters[id].name+' timed out')
 }
 return {s,step,until,follow,events}
}

test('Peony cliff launches, settles and allows another leap from a spent blossom',()=>{
 const {s,step,until,follow,events}=trip(0)
 const [flower,next]=s.gems
 until(()=>flower.got,()=>follow(flower))
 assert.ok(s.hero.vy>17&&!s.hero.ground)
 until(()=>s.hero.y>next.y)
 until(()=>s.hero.ground)
 assert.equal(s.target(),flower)
 assert.equal(s.taken,1)
 step({a:true})
 assert.ok(s.hero.vy>17)
 assert.equal(events.filter(t=>t==='get').length,1)
 until(()=>next.got,()=>follow(next))
 assert.equal(s.taken,2)
})

test('A kite line pulls up, pays out and must be used to cross the upper ring',()=>{
 const {s,step,until,follow}=trip(1)
 step({b:true})
 assert.equal(s.tether,false)
 step({a:true,b:true})
 until(()=>s.hero.y>6.7,()=>({b:true}))
 assert.ok(s.tether)
 until(()=>s.hero.y<3)
 assert.ok(s.hero.vy<0&&s.tether)
 until(()=>s.hero.ground)
 assert.equal(s.tether,false)
 for(const g of s.gems)until(()=>g.got,()=>follow(g))
 assert.equal(s.taken,3)
})

test('Lantern timing rejects an early tap, then raises a bridge only in this trip',()=>{
 const {s,step,follow,until,events}=trip(3)
 const [lamp]=s.gems
 const gap=level=>floorAt(level,0,-5.6)
 assert.ok(gap(s.level)<0)
 until(()=>lamp.charge>0,()=>follow(lamp))
 step({b:true})
 assert.ok(events.includes('miss')&&!s.gold&&!lamp.got)
 assert.ok(gap(s.level)<0)
 until(()=>s.aligned)
 step({b:true})
 assert.ok(lamp.got&&gap(s.level)>0)
 assert.ok(gap(chapters[3])<0)
 assert.ok(gap(expedition(chapters[3]).level)<0)
})
