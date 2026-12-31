import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters} from './journey.mjs'
import {expedition, planar} from './rules.mjs'

// Only use the same discrete controls as the keyboard. Each new tap requires a
// key release. No teleportation, patched timers or direct progress writes.
function player(level,hz=60){
 const events=[]
 const game=expedition(level,kind=>events.push(kind))
 const p=game.hero
 let held=false
 function step(x=0,z=0,a=false,b=false){
  game.step(1/hz,{x,z,a,b,tap:a&&!held})
  held=a
 }
 function hold(seconds,...args){
  for(let i=0;i<Math.round(seconds*hz);i++)step(...args)
 }
 function seek(target){
  const fight=level.mode==='fight',walk=level.mode==='walk',boat=level.mode==='kayak'
  const enemy=fight&&game.threats[game.gems.indexOf(target)]
  const dest=enemy||target
  for(let i=0;i<12*hz&&!target.got&&!game.done;i++){
   const distance=planar(p,dest)
   const key=delta=>Math.abs(delta)<.42||enemy&&distance<3?0:Math.sign(delta)
   const dy=dest.y-p.y
   // Jump again near the apex if the next terrace is still higher.
   const climb=p.ground||p.jumps===1&&p.vy<1&&dy>.55
   const a=walk?!climb||!held:game.flying?dy>.35:boat
   const b=fight?distance<3.96:game.flying&&dy<-.35
   step(key(dest.x-p.x),key(dest.z-p.z),a,b)
  }
  assert.ok(target.got||target===game.gate&&game.done,
   level.name+' unreachable target at '+[dest.x,dest.y,dest.z]+' ('+hz+' Hz)')
 }
 return {game,events,step,hold,seek}
}

test('The ten stops include diving, paddling, flying and the metro battle',()=>{
 assert.deepEqual(chapters.map(c=>c.mode),
  ['walk','walk','swim','walk','kayak','plane','fight','walk','walk','ship'])
 assert.equal(new Set(chapters.map(c=>c.seal)).size,10)
})

for(const level of chapters)test(level.name+' can be completed with all three feathers and the hidden seal',()=>{
 for(const hz of [30,60,120]){
  const {game:g,events,seek,hold}=player(level,hz)
  assert.equal(g.ready,false)
  assert.notEqual(g.target(),g.gate)
  // Explore from the near edge to the far edge. At equal depth, start near us.
  const goals=[...g.gems,g.bonus]
  while(goals.length){
   goals.sort((a,b)=>b.z-a.z||planar(a,g.hero)-planar(b,g.hero))
   seek(goals.shift())
   assert.equal(g.ready,g.taken===3)
   assert.equal(g.done,false)
  }
  assert.equal(g.taken,3)
  assert.equal(g.target(),g.gate)
  seek(g.gate)
  assert.ok(g.done)
  hold(1,1,0,true,true)
  assert.equal(events.filter(e=>e==='win').length,1)
  assert.equal(events.at(-1),'win')
  assert.equal(events.filter(e=>e==='get').length,3)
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
 hold(1.55,0,-1)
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

test('A direct flight to the landing pad cannot bypass the three rings',()=>{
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

test('Running out of air recovers at the earned checkpoint and preserves feathers',()=>{
 const {game,events,hold,seek}=player(chapters[2])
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
