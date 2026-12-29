import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {seasonRun,crossMonth,canDeploy,deploy,assistCoin,sweepHazards,relayReach} from './evolution.mjs'

const readRows=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url),'utf8'))
function crossNext(run,car,offset=0){
 const g=run.gates[run.index]
 car.s=g.d
 car.x=g.x+offset
 return crossMonth(run,car)
}

test('A gate resolves once at its line. Missed gold cards break the chain and never equip on replay',()=>{
 const r=seasonRun(0,1007),car={s:0,x:0,bomb:0,time:0}
 for(const g of r.gates){
  assert.ok(g.d>car.s&&g.d<1007)
  assert.equal(crossMonth(r,car),undefined)
  assert.equal(g.passed,false)
  const miss=g.month===6
  assert.equal(crossNext(r,car,miss?1.96:0),g)
  assert.ok(g.passed)
  assert.equal(g.taken,!miss)
  assert.equal(r.index,g.month)
  if(miss)assert.equal(r.chain,0)
  car.x=g.x
  assert.equal(crossMonth(r,car),undefined)
 }
 assert.equal(r.collected,11)
 assert.equal(r.best,6)
 assert.equal(r.charge,3)
 assert.equal(car.bomb,3)
 assert.equal(r.level,2)
 assert.deepEqual(r.gear,[true,false,true])
 const replay=seasonRun(0,1007)
 assert.ok(replay.gates.every(g=>!g.passed&&!g.taken))
 assert.deepEqual(replay.gear,[false,false,false])
 assert.equal(replay.charge,0)
 assert.equal(replay.collected,0)
 assert.equal(canDeploy(replay,car),false)
})

test('Each hit gives one charge up to three. Gold cards install gear on contact without firing it',()=>{
 const r=seasonRun(0,1007),car={bomb:0,coins:2,time:1}
 for(const g of r.gates){
  crossNext(r,car)
  assert.equal(r.charge,Math.min(3,g.month))
  assert.equal(r.chain,g.month)
  assert.equal(r.collected,g.month)
  assert.equal(car.bomb,Math.min(3,Math.floor(g.month/3)))
  assert.equal(car.coins,2)
  assert.equal(r.coupon,g.month>=5)
  assert.equal(relayReach(r,3.55),g.month>=7)
  assert.equal(relayReach(r,7.1),false)
  assert.deepEqual(r.gear,[g.month>=3,g.month>=6,g.month>=11])
  assert.equal(r.level,r.gear.filter(Boolean).length)
  assert.equal(canDeploy(r,car),g.month>=3)
  assert.equal(r.active,0)
  assert.equal(r.uses,0)
 }
})

test('Missing every card leaves all gear, bonuses and charge unavailable',()=>{
 const r=seasonRun(0,1007),car={time:1,bomb:0}
 for(const g of r.gates){
  const passed=crossNext(r,car,g.x>0?-3.55:3.55)
  assert.equal(passed.taken,false)
 }
 assert.equal(r.index,12)
 assert.equal(r.collected,0)
 assert.equal(r.charge,0)
 assert.equal(r.level,0)
 assert.equal(car.bomb,0)
 assert.equal(r.coupon,false)
 assert.equal(relayReach(r,4),false)
 assert.equal(deploy(r,car),false)
})

test('A single gold card works alone. Steering, charge in use and the collision boundary are respected',()=>{
 const r=seasonRun(0,1007),car={time:1,bomb:0,boost:0,nudge:3.55}
 crossNext(r,car,3.55)
 crossNext(r,car,3.55)
 assert.ok(crossNext(r,car,-1.95).taken)
 assert.equal(r.charge,1)
 assert.ok(deploy(r,car))
 assert.equal(r.charge,0)
 assert.equal(r.active,3.2)
 assert.ok(assistCoin(r,4))
 assert.equal(crossNext(r,car,-3.55).taken,false)
 assert.equal(r.charge,0)
 assert.equal(r.chain,0)
 crossNext(r,car)
 crossNext(r,car)
 assert.equal(r.active,3.2)
 assert.equal(car.nudge,3.55)
 assert.equal(deploy(r,car),false)
 assert.equal(r.charge,2)
})

test('Only equipped modules fire together. No duplicate activations or interceptions',()=>{
 const r=seasonRun(0,1007),car={time:2,boost:0,bomb:1}
 assert.equal(deploy(r,car),false)
 while(r.index<3)crossNext(r,car)
 assert.equal(assistCoin(r,4),false)
 assert.ok(deploy(r,car))
 assert.equal(r.charge,2)
 assert.equal(car.boost,0)
 assert.equal(assistCoin(r,1),false)
 assert.ok(assistCoin(r,4))
 const obstacles=[{type:'monster',d:18},{type:'monster',d:20},{type:'block',d:15}]
 const shots=[{owner:car,s:0},{aim:car,s:-12},{aim:car,s:16},{aim:{},s:8}]
 car.s=0
 sweepHazards(r,car,obstacles,shots,()=>assert.fail())
 r.active=0
 while(r.index<6)crossNext(r,car)
 assert.ok(deploy(r,car))
 car.s=0
 sweepHazards(r,car,obstacles,shots,()=>{})
 sweepHazards(r,car,obstacles,shots,()=>assert.fail())
 assert.equal(r.saved,2)
 assert.equal(shots.length,3)
 assert.deepEqual(obstacles.map(o=>!!o.used),[true,false,false])
 r.active=0
 while(r.index<11)crossNext(r,car)
 car.hit=1
 assert.equal(deploy(r,car),false)
 car.hit=0
 assert.ok(deploy(r,car))
 assert.equal(car.boost,3.2)
 assert.equal(r.sprints,1)
 assert.equal(deploy(r,car),false)
 assert.equal(r.charge,2)
 r.active=0
 car.finish=1
 assert.equal(deploy(r,car),false)
})

test('Twelve dated monthly records cite their sources',()=>{
 const rows=readRows('./months.json')
 assert.equal(rows.length,12)
 rows.forEach(({month,title,date,links,fact},i)=>{
  assert.equal(month,i+1)
  assert.ok(date&&title&&fact&&links.length)
  for(const {url,label} of links)assert.ok(label&&url.startsWith('https://')&&new URL(url).hostname,url)
 })
})

test('Radio carries one sourced bulletin per month across all four topics, without interactive fields',()=>{
 const bulletins=readRows('./dispatches.json')
 assert.equal(bulletins.length,12)
 assert.deepEqual(new Set(bulletins.map(row=>row.topic)),new Set(['算力','模型','应用','开放性']))
 for(const [i,row] of bulletins.entries()){
  assert.deepEqual(Object.keys(row).sort(),['date','fact','month','source','title','topic','url'])
  assert.equal(row.month,i+1)
  assert.equal(new Date(row.date).getUTCMonth(),i)
  assert.match(row.date,/^2026-\d\d-\d\d$/)
  assert.equal(new URL(row.url).protocol,'https:')
  assert.ok(row.fact&&row.title&&row.source)
 }
})
