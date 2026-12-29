import test from 'node:test'
import assert from 'node:assert/strict'
import {blockadeRoute,interceptVeto,stepBlockade,vetoFlight,vetoLock,vetoWindup} from './veto.mjs'
import {driveAI,moveCar,raceGrid,shoot,teams} from './race.mjs'
import {canDeploy,deploy,seasonRun} from './evolution.mjs'
import {driftStep,resetDrift} from './drift.mjs'

function setup(id=0){
 const route=blockadeRoute(0,1007,null,()=>0)
 const cars=raceGrid(id,0)
 const player=cars[4],d=route.marks[0]
 Object.assign(player,{time:1,s:d-60,speed:30})
 return {route,cars,player,d}
}

test('Marshal appears after January, later stays between cards and resets on a new race',()=>{
 const {gates}=seasonRun(0,1007)
 for(const n of [0,.999]){
  const route=blockadeRoute(0,1007,gates,()=>n)
  assert.equal(route.marks.length,3)
  assert.equal(route.marks[0],gates[0].d+64)
  for(const d of route.marks)assert.ok(gates.every(g=>Math.abs(d-g.d)>10))
  assert.equal(route.index,0)
  assert.equal(route.active,null)
  const lap=blockadeRoute(800,15600,null,()=>n)
  assert.ok(lap.marks.length>20)
  assert.ok(lap.marks.every((d,i)=>d>800&&d<15600&&(!i||d-lap.marks[i-1]>=300)))
 }
})

test('Warning, windup, flight and cleanup occur once, with countdown and pause guards',()=>{
 const {route,player,d}=setup()
 const tick=dt=>stepBlockade(route,player,[player],dt)
 player.time=-1
 assert.equal(tick(.1),undefined)
 player.time=0;player.s-=.1
 assert.equal(tick(.1),undefined)
 player.s=d-60
 assert.equal(tick(.01),'warn')
 const side=route.active.side
 tick(0)
 assert.equal(route.active.age,0)
 assert.equal(tick(vetoWindup),'throw')
 player.s=d
 assert.equal(tick(vetoFlight-.01),undefined)
 assert.equal(tick(.02),'sealed')
 assert.equal(tick(.2),undefined)
 assert.equal(route.hits,1)
 tick(.8)
 assert.equal(route.active,null)
 player.s=route.marks[1]-60
 assert.equal(tick(.01),'warn')
 assert.equal(route.active.side,-side)
 tick(vetoWindup)
 assert.equal(tick(4),'dodge') // braking well short of the expired mark
 assert.equal(route.dodges,1)
})

test('At 46 m/s every kart can dodge after release, while staying in the marked lane gets hit',()=>{
 for(const hz of [60,90,120])for(const id of teams.keys())for(const lane of [-1,0,1])for(const dodge of [false,true]){
  const {route,player}=setup(id),dt=1/hz
  player.speed=46;player.boost=2;player.x=lane*3.55
  assert.equal(stepBlockade(route,player,[player],dt),'warn')
  const target=player.x
  let released,signal
  for(let frame=0;frame<hz*2;frame++){
   const steering=dodge&&released!==undefined&&frame>=released+.15*hz&&frame<released+.51*hz?(lane===1?-1:1):0
   moveCar(player,steering,false,dt,30,false)
   signal=stepBlockade(route,player,[player],dt)
   assert.equal(route.active.x,target)
   if(signal==='throw')released=frame
   else if(signal)break
  }
  assert.ok(released>0)
  assert.equal(signal,dodge?'dodge':'sealed')
  assert.equal(player.ban,dodge?0:vetoLock)
  assert.equal(route.dodges,Number(dodge))
 }
})

test('Radar protects the whole blast, personal immunity and shields protect only their owner',()=>{
 for(const result of ['radar','immune','shield','sealed']){
  const {route,player,d,cars}=setup(),[other,finished,adjacent,distant]=cars
  player.bomb=0
  if(result!=='sealed')player.shield=4
  if(result==='immune')player.immune=1
  stepBlockade(route,player,cars,.01)
  stepBlockade(route,player,cars,vetoWindup)
  for(const c of [player,other,finished,adjacent,distant])Object.assign(c,{x:0,s:d})
  finished.finish=1;adjacent.x=3.55;distant.s+=9
  assert.equal(stepBlockade(route,player,cars,vetoFlight+.01,result==='radar'),result)
  assert.equal(player.shield,result==='radar'||result==='immune'?4:0)
  assert.equal(player.ban,result==='sealed'?3:0)
  assert.equal(player.bomb,0)
  assert.equal(other.ban,result==='radar'?0:3)
  assert.equal(route.active.caught,result==='radar'?0:1)
  assert.equal(route.deflected,result==='sealed'?0:1)
  assert.ok([finished,adjacent,distant].every(c=>!c.ban))
 }
})

test('No ammunition or energy is spent during the lock, steering and braking still work',()=>{
 for(const hz of [60,90,120]){
  const {player,cars}=setup(),shots=[],run=seasonRun(0,1007)
  run.gear[2]=true;run.level=1;run.charge=1
  player.boost=2
  assert.equal(interceptVeto(player),'sealed')
  assert.equal(player.boost,0)
  for(let i=0;i<3*hz;i++){
   assert.equal(shoot(player,cars,shots),undefined)
   assert.equal(canDeploy(run,player),false)
   assert.equal(deploy(run,player),false)
   moveCar(player,1,true,1/hz,30,false)
  }
  assert.equal(player.ban,0)
  assert.ok(player.x>0&&player.speed<10)
  assert.deepEqual([shots.length,player.bomb,run.charge,run.uses],[0,2,1,0])
  assert.ok(shoot(player,cars,shots))
  assert.ok(deploy(run,player))
  assert.equal(player.boost,3.2)
 }
})

test('Locked AI keeps its coins and ammo until the lock expires',()=>{
 const cars=raceGrid(0,0),ai=cars[0],shots=[]
 ai.coins=5;ai.fireAt=0
 interceptVeto(ai)
 const decide=()=>driveAI(ai,cars,[],shots,9,1/60,()=>.5)
 decide()
 assert.deepEqual([ai.coins,ai.boost,ai.bomb,shots.length,ai.fireAt],[5,0,2,0,0])
 for(const car of cars)moveCar(car,0,false,3,30,false)
 decide()
 assert.deepEqual([ai.coins,ai.boost,ai.bomb,shots.length],[0,2.5,1,1])
})

test('A hit cancels both charged and active drift jets and blocks recharging',()=>{
 for(const release of [false,true]){
  const {player}=setup()
  const drift=resetDrift(player)
  function hold(dir){
   for(let i=0;i<24;i++){
    driftStep(player,dir,false,1/60)
    moveCar(player,dir,false,1/60,30,false)
   }
  }
  hold(1)
  assert.ok(drift.level>0)
  if(release)assert.ok(driftStep(player,0,false,1/60))
  interceptVeto(player)
  assert.deepEqual([drift.level,drift.hold,drift.jet,player.boost],[0,0,0,0])
  hold(-1)
  assert.equal(driftStep(player,0,false,1/60),undefined)
  assert.equal(player.boost,0)
 }
})
