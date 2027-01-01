import test from 'node:test'
import assert from 'node:assert/strict'
import {steer,itinerary} from './pilot.mjs'
import {chapters} from './journey.mjs'
import {expedition, planar} from './rules.mjs'

// Only use the same discrete controls as the keyboard. Each new tap requires a
// key release. No teleportation, patched timers or direct progress writes.
function player(level,hz=60){
 const events=[]
 const game=expedition(level,kind=>events.push(kind))
 const p=game.hero
 let held=false,alt=false
 function step(x=0,z=0,a=false,b=false){
  game.step(1/hz,{x,z,a,b,tap:a&&!held,tapB:b&&!alt})
  held=a;alt=b
 }
 function hold(seconds,...args){
  for(let i=0;i<Math.round(seconds*hz);i++)step(...args)
 }
 function seek(target){
  const reached=()=>target.got||game.done||game.bubbles.includes(target)&&game.carry
  for(let i=0;i<12*hz&&!reached();i++){
   const {x,z,a,b}=steer(game,target,held,alt)
   step(x,z,a,b)
  }
  assert.ok(reached(),level.name+' unreachable target '+[target.x,target.y,target.z]+' ('+hz+' Hz) at '+[p.x,p.y,p.z])
 }
 return {game,events,step,hold,seek}
}

test('The ten stops include diving, paddling, flying and the metro battle',()=>{
 assert.deepEqual(chapters.map(c=>c.mode),
  ['walk','walk','swim','walk','kayak','plane','fight','walk','walk','ship'])
 assert.equal(new Set(chapters.map(c=>c.seal)).size,10)
})

for(const level of chapters)test(level.name+' can be completed with all objectives and the hidden seal',()=>{
 for(const hz of [30,60,120]){
  const {game:g,events,seek,hold}=player(level,hz)
  assert.equal(g.ready,false)
  assert.notEqual(g.target(),g.gate)
  for(const goal of itinerary(g).slice(0,-1)){
   seek(goal)
   assert.equal(g.ready,g.taken===g.gems.length)
   assert.equal(g.done,false)
  }
  assert.equal(g.taken,g.gems.length)
  if(g.blockExit)assert.notEqual(g.target(),g.gate)
  else assert.equal(g.target(),g.gate)
  seek(g.gate)
  assert.equal(g.target(),g.gate)
  assert.equal(g.blockExit,false)
  assert.ok(g.done)
  hold(1,1,0,true,true)
  assert.equal(events.filter(e=>e==='win').length,1)
  assert.equal(events.at(-1),'win')
  assert.equal(events.filter(e=>e==='get').length,g.gems.length)
  assert.equal(events.filter(e=>e==='bonus').length,1)
  if(level.mode==='fight'){
   assert.ok(g.threats.every(m=>m.hp===0))
   assert.ok(events.includes('wave')&&events.includes('hit'))
  }
  if(level.mode==='kayak')assert.ok(events.filter(e=>e==='paddle').length>1)
 }
})

test('A jump and one midair flap are allowed. Holding glide softens the descent',()=>{
 const {game,events,step,hold}=player(chapters[0])
 hold(.32,0,0,true)
 step()
 hold(.24,0,0,true)
 step()
 hold(.6,0,0,true)
 assert.deepEqual(events,['jump','flap'])
 assert.equal(game.hero.jumps,2)
 assert.ok(game.hero.vy<0&&game.hero.vy>=-2.66)
 assert.equal(game.hero.ground,false)
 hold(1)
 assert.equal(game.hero.ground,true)
})

test('A brief press between frames casts one wave. Jumping does not cast another',()=>{
 const {game,events,step,hold}=player(chapters[6])
 game.step(1/90,{x:0,z:0,tapB:true})
 hold(.6)
 step(0,0,true)
 assert.deepEqual(events,['wave','jump'])
})

test('The first wind ring lifts the player without a manual jump',()=>{
 const {game,events,hold}=player(chapters[1])
 hold(1,0,-1)
 assert.ok(events.includes('flap'))
 assert.ok(game.hero.y>1&&game.hero.vy>0)
})

test('Surfacing, diving and pausing at an air column refill the oxygen tank',()=>{
 const {game,events,hold}=player(chapters[2])
 hold(2,0,0,true)
 assert.ok(game.hero.y>=6)
 hold(2,0,0,false,true)
 assert.equal(game.hero.y,0)
 hold(19)
 assert.ok(game.oxygen<.5)
 hold(1,-1)
 hold(1.3,0,-1)
 hold(1)
 assert.equal(game.oxygen,1)
 assert.equal(events.filter(e=>e==='air').length,1)
 hold(.8,0,1)
 hold(10)
 hold(.8,0,-1)
 hold(1)
 assert.equal(events.filter(e=>e==='air').length,2)
 assert.equal(game.oxygen,1)
})

test('A direct flight to the landing pad cannot bypass the cargo lifts',()=>{
 const {game,hold}=player(chapters[5])
 hold(3.7,0,-1)
 hold(.35)
 assert.ok(planar(game.hero,game.gate)<1)
 assert.equal(game.taken,0)
 assert.equal(game.done,false)
})

test('Braking the kayak checks momentum without granting an extra paddle stroke',()=>{
 const {game,hold,events}=player(chapters[4])
 hold(.33,1,0,true)
 assert.ok(game.hero.speed>.7)
 hold(.25,0,0,false,true)
 assert.ok(game.hero.speed<.01)
 assert.equal(events.filter(e=>e==='paddle').length,1)
})

test('Running out of air recovers at the earned checkpoint and preserves rescues',()=>{
 const {game,events,hold,seek}=player(chapters[2])
 seek(game.bubbles[0])
 seek(game.gems[0])
 hold(45)
 assert.ok(events.includes('hurt'))
 assert.equal(game.lives,2)
 assert.equal(game.taken,1)
 assert.ok(game.hero.inv>0&&game.oxygen>.95)
 assert.ok(planar(game.hero,game.gems[0])<.01)
})

test('Getting hit grants protection. Losing three hearts returns to the station entrance',()=>{
 const {game:g,events,step}=player(chapters[6])
 const p=g.hero,m=g.threats[0],start={x:p.x,z:p.z}
 function chase(){
  step(Math.sign(m.x-p.x),Math.sign(m.z-p.z))
 }
 for(let i=0;i<120&&g.lives===3;i++)chase()
 assert.equal(g.lives,2)
 assert.ok(p.inv>0)
 for(let i=0;i<60;i++)chase()
 assert.equal(g.lives,2)
 for(let i=0;i<600&&g.lives!==3;i++)chase()
 assert.equal(g.lives,3)
 assert.equal(events.filter(e=>e==='hurt').length,3)
 assert.equal(planar(start,p),0)
 assert.equal(g.ready,false)
})

test('Every feather can be earned with normal button presses at the production tick rate',()=>{
 assert.equal(new Set(chapters.map(c=>c.quest)).size,10)
 for(const chapter of chapters){
  const {game:g,seek}=player(chapter,90)
  for(const item of itinerary(g))if(item!==g.bonus)seek(item)
  assert.ok(g.done&&g.gold,chapter.name)
 }
})

test('A wrong lantern does not unlock the next light or stop the player completing the island',()=>{
 const {game:g,events,step,seek}=player(chapters[3])
 const target=g.gems[1]
 let held=false
 for(let n=0;n<220&&planar(g.hero,target)>1.5;n++){
  const {x,z,a}=steer(g,target,held,false)
  step(x,z,a)
  held=a
 }
 for(let n=0;n<60;n++)step()
 step(0,0,false,true)
 assert.ok(events.includes('miss'))
 assert.equal(g.taken,0)
 assert.equal(g.gold,false)
 for(const item of [...g.gems,g.gate])seek(item)
 assert.ok(g.done)
})

test('A slalom miss is recoverable. Waiting before launch costs no time and a slow finish counts',()=>{
 const {game:g,hold,events,seek}=player(chapters[4])
 hold(13)
 assert.equal(g.elapsed,0)
 hold(1,0,-1,true)
 assert.ok(events.includes('miss'))
 assert.equal(g.taken,0)
 hold(13,0,0,false,true)
 for(const item of [...g.gems,g.gate])seek(item)
 assert.ok(g.done&&!g.gold)
})

test('A winch loses tension when moving and can be restarted',()=>{
 const {game:g,step,hold,seek}=player(chapters[5])
 const box=g.gems[0]
 for(let n=0;n<180&&box.charge<.3;n++){
  const {x,z,a,b}=steer(g,box,false,false)
  step(x,z,a,b)
 }
 assert.ok(box.charge>.2&&box.charge<1)
 hold(.2,1)
 assert.equal(box.charge,0)
 assert.equal(g.gold,false)
 seek(box)
 assert.equal(g.taken,1)
})

test('The station boss telegraphs a wave that hits a grounded player at range',()=>{
 const {game:g,step,events}=player(chapters[6])
 for(let n=0;n<200&&!g.wave;n++)step(0,-1)
 assert.ok(g.wave.warning>0)
 const hearts=g.lives
 for(let n=0;n<180&&g.wave&&!g.wave.passed;n++)step()
 assert.ok(g.wave.passed)
 assert.ok(events.includes('rumble'))
 assert.notEqual(g.lives,hearts)
 assert.equal(g.gold,false)
})

test('A called egret follows without changing the checkpoint',()=>{
 const {game:g,seek,hold}=player(chapters[7])
 seek(g.gems[0])
 const original={...g.checkpoint}
 hold(1,-1,-1,true)
 assert.equal(g.taken,1)
 assert.ok(planar(original,g.gems[0])>1)
 assert.deepEqual(g.checkpoint,original)
})

test('Rotating a switch is edge triggered and connected pads stay connected',()=>{
 const {game:g,hold,seek,step}=player(chapters[8])
 seek(g.gems[0])
 step()
 hold(.25,0,0,false,true)
 assert.equal(g.gems[0].turn,0)
 const target=g.gems[1]
 let held=false
 for(let n=0;n<300&&target.turn===1;n++){
  const {x,z,a,b}=steer(g,target,held,false)
  step(x,z,a,b)
  held=a
 }
 hold(.7,0,0,false,true)
 assert.equal(target.turn,2)
 assert.equal(g.taken,1)
 seek(target)
 assert.equal(g.taken,2)
})

test('A fresh press is needed to slingshot after charging, even on a late launch',()=>{
 const {game:g,step,hold}=player(chapters[9])
 for(let n=0;n<200&&!g.orbit;n++){
  const {x,z,a,b}=steer(g,g.gems[0],false,false)
  step(x,z,a,b)
 }
 assert.ok(g.orbit)
 hold(2.1,0,0,true)
 assert.equal(g.taken,0)
 assert.equal(g.gold,false)
 step()
 step(0,0,true)
 assert.equal(g.taken,1)
 assert.equal(g.orbit,null)
 const before=planar(g.hero,g.gems[1])
 hold(.25)
 assert.ok(planar(g.hero,g.gems[1])<before-3)
})
