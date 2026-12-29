import test from 'node:test'
import assert from 'node:assert/strict'
import {crossPad,padSeconds,planPads,preparePads} from './pads.mjs'
import {seasonRun} from './evolution.mjs'
import {blockadeRoute} from './veto.mjs'
import {moveCar,raceGrid} from './race.mjs'

test('Compute strips follow one lane, clear the start and finish, and stay visible one at a time',()=>{
 const from=13781,to=15584
 const pads=planPads(from,to)
 assert.deepEqual(pads[0],{d:from+69,x:0})
 assert.equal(new Set(pads.map(p=>p.x)).size,3)
 for(const [i,p] of pads.entries()){
  assert.ok([0,-3.55,3.55].includes(p.x))
  assert.ok(p.d>=from+55&&p.d<=to-65)
  if(i)assert.equal(p.d-pads[i-1].d,205)
 }
 assert.deepEqual(planPads(0,85),[])
 assert.deepEqual(planPads(0,300,[],[],[95,160,225,290]),[])
})

test('Compute strips stay out of gates, incoming blockade warnings, packages and traps',()=>{
 const gates=seasonRun(0,1008.5).gates
 const items=[{type:'box',d:156,x:0},{type:'block',d:361,x:-3.55},{type:'monster',d:566,x:3.55}]
 for(const rnd of [0,.99]){
  const marks=blockadeRoute(0,1008.5,gates,()=>rnd).marks
  const pads=planPads(0,1008.5,items,gates,marks)
  assert.ok(pads.length>=3)
  for(const [i,p] of pads.entries()){
   if(i)assert.ok(p.d-pads[i-1].d>155)
   assert.ok(gates.every(g=>Math.abs(g.d-p.d)>=15))
   assert.ok(marks.every(m=>p.d<m-60||p.d>m+11))
   assert.ok(items.every(o=>Math.abs(o.d-p.d)>8))
  }
 }
})

test('Compute strips pay every driver once, including after contact, then reset on restart',()=>{
 preparePads(0,1008)
 const cars=raceGrid(0,0)
 for(const c of cars){
  Object.assign(c,{s:69,x:0,coins:4,bomb:1})
  assert.equal(crossPad(c,68,false),true)
  assert.equal(c.boost,padSeconds)
  assert.equal(c.coins,4)
  assert.equal(c.bomb,1)
  c.boost=0
  assert.equal(crossPad(c,68,false),false)
 }
 preparePads(0,1008)
 assert.equal(crossPad(cars[0],68,false),true)
})

test('No pad stacking, braking shortcuts, off-lane claims or sealed boosts',()=>{
 preparePads(0,1008)
 for(const mods of [{ban:2},{hit:.8},{finish:1},{x:1.55},{x:-3.55},{braking:true},{boost:2.5}]){
  const c={s:70,x:0,boost:0,...mods}
  assert.equal(crossPad(c,68,c.braking),false)
  assert.equal(c.boost,mods.boost??0)
 }
 const c={s:68,x:0,boost:.3}
 assert.equal(crossPad(c,69,false),false)
 c.s=69.2
 assert.equal(crossPad(c,68,false),true)
 assert.equal(c.boost,padSeconds)
})

test('Fast cars trigger the same strip once at different simulation frequencies',()=>{
 preparePads(0,1008)
 for(const hz of [30,60,90,120]){
  const c=raceGrid(0,0).find(c=>c.id===0)
  Object.assign(c,{s:60,x:0,speed:44})
  let bursts=0
  for(let i=0;i<hz;i++){
   const before=c.s
   moveCar(c,0,false,1/hz,30,false)
   if(crossPad(c,before,false))bursts++
  }
  assert.equal(bursts,1)
  assert.ok(c.boost>0&&c.speed>45)
 }
})
