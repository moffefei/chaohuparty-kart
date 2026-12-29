import assert from 'node:assert/strict'
import test from 'node:test'
import {teams,raceGrid,roadOffset,driveAI,shoot,lockOn,fly,impact,moveCar,separate} from './race.mjs'
test('Every selection occupies P5 on a staggered 3/3/3/1 grid',()=>{
 for(const [id] of teams.entries()){
  const cars=raceGrid(id,0)
  assert.equal(cars.length,10)
  assert.equal(new Set(cars.map(c=>c.id)).size,10)
  assert.equal(cars[4].id,id)
  assert.equal(cars[4].x,0)
  assert.deepEqual(cars.map(c=>c.x),[-3.55,0,3.55,-3.55,0,3.55,-3.55,0,3.55,0])
  assert.ok(cars.every((c,i)=>i===0||c.s<cars[i-1].s))
 }
})
test('Lane spacing grows by half, but a gap wider than the karts remains passable',()=>{
 const [left,centre,right]=raceGrid(0,0)
 assert.deepEqual([left,centre,right].map(c=>Number(roadOffset(c.x).toFixed(3))),[-5.325,0,5.325])
 right.s=centre.s
 right.x=2.3
 separate([centre,right])
 assert.equal(centre.x,0)
 assert.equal(right.x,2.3)
 right.x=1.9
 separate([centre,right])
 const clearance=roadOffset(right.x-centre.x)
 assert.ok(clearance>=3&&clearance<3.1)
})
test('Bomb targets ahead first, cannot fire twice, and targets behind from the lead',()=>{
 const cars=raceGrid(0,0),driver=cars[4],shots=[]
 assert.equal(lockOn(driver,cars),cars[1])
 const b=shoot(driver,cars,shots)
 assert.equal(driver.bomb,1)
 assert.equal(shoot(driver,cars,shots),undefined)
 assert.ok(shoot(cars[0],cars,shots).end<cars[0].s)
 assert.equal(fly(b,b.life/2,cars,()=>{}),false)
 assert.equal(fly(b,b.life/2,cars,()=>{}),true)
 assert.equal(driver.kills,1);assert.equal(driver.hit,0)
 assert.ok(cars[1].hit>0)
})
test('Lateral dodge, shield absorption, invulnerability and recovery',()=>{
 const [a,b]=raceGrid(2,0)
 b.s=a.s-20;b.x=a.x
 const shot=shoot(b,[a,b],[])
 a.x+=3.55
 fly(shot,shot.life,[a,b],()=>assert.fail('dodged'))
 a.shield=9
 assert.equal(impact(a,1),'block');assert.equal(a.shield,0)
 assert.equal(impact(a,1),'miss')
 for(let i=0;i<100;i++)moveCar(a,0,false,1/60,30,false)
 assert.equal(impact(a,1),'hit')
 assert.ok(a.speed<18)
 for(let i=0;i<180;i++)moveCar(a,0,false,1/60,30,false)
 assert.ok(a.speed>27);assert.equal(a.hit,0)
})
test('CPU launches on same rules and cars stay on track',()=>{
 const cars=raceGrid(8,0),shots=[]
 driveAI(cars[0],cars,[],shots,12,.1,()=>.6)
 assert.equal(shots.length,1)
 for(let i=0;i<120;i++){
  for(const c of cars)moveCar(c,1,false,1/60,30,true)
  separate(cars)
  assert.ok(cars.every(c=>Math.abs(c.x)<=4.5))
 }
})
test('a kart clearing another in mid-air is not shoved sideways until landing',()=>{
 const a={s:22,x:0,jumpHeight:3},b={s:22,x:.1}
 separate([a,b])
 assert.equal(a.x,0)
 a.jumpHeight=0
 separate([a,b])
 assert.ok(a.x<0&&b.x>.1)
})
