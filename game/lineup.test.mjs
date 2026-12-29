import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {maxGrid,teams,raceGrid,startSlot,opponentOrder,shuffledField,primeLaunch,startJet,moveCar,fieldSize} from './race.mjs'
import {padFamily,readPad,stickValue,repeatDirection} from './controller.mjs'

test('All 15 selectable teams have offline SVGs and a full performance profile',()=>{
 assert.equal(teams.length,15)
 assert.equal(new Set(teams.map(t=>t[0])).size,teams.length)
 for(const [id,,,...stats] of teams){
  assert.match(readFileSync(new URL('logos/'+id+'.svg',import.meta.url),'utf8'),/<svg/)
  assert.equal(stats.reduce((a,b)=>a+b),12)
 }
})
test('Every size and player produces a staggered, unique grid with the chosen opponents',()=>{
 for(const id of teams.keys())for(let n=1;n<=10;n++){
  const picks=shuffledField(id,()=>.47)
  const grid=raceGrid(id,125,n,picks)
  assert.equal(grid.length,n)
  assert.equal(grid[startSlot(n)].id,id)
  assert.deepEqual(grid.filter(c=>c.id!==id).map(c=>c.id),picks.slice(0,n-1))
  assert.equal(new Set(grid.map(c=>c.id)).size,n)
  grid.forEach((c,i)=>{
   assert.equal(c.grid,i+1)
   assert.equal(c.x,[-3.55,0,3.55][c.col])
   if(i)assert(c.s<grid[i-1].s)
  })
  for(const c of grid){
   moveCar(c,0,false,1/60,30,false)
   assert(Number.isFinite(c.speed))
  }
 }
})
test('Corrupt stored keys and repeated selections cannot add extra cars or duplicate the driver',()=>{
 assert.equal(maxGrid,10)
 for(const v of [11,105,Infinity,NaN,1.7,'2'])assert.equal(fieldSize(v),10)
 assert.equal(fieldSize(-1),1)
 assert.deepEqual(opponentOrder(13,[13,0,0,15,-1,2,'3',7]).slice(0,3),[0,2,7])
 assert.equal(raceGrid(11,0,700).length,10)
 assert.equal(raceGrid(14,0,1)[0].x,0)
 assert.throws(()=>raceGrid(-1,0),RangeError)
})
test('One free launch per countdown, with a narrower perfect window',()=>{
 for(const [time,duration] of [[-1.02,0],[-1,.75],[-.351,.75],[-.35,1.35],[-.05,1.35],[0,0]]){
  const c={...raceGrid(12,0,1)[0],time,coins:4}
  assert.equal(primeLaunch(c),!!duration)
  assert.equal(c.speed,0)
  assert.equal(primeLaunch(c),false)
  c.time=0
  assert.equal(startJet(c),!!duration)
  assert.equal(c.boost,duration)
  assert.equal(c.coins,4)
 }
})
test('Switch and Xbox keep A for confirmation; analogue dead zone ignores drift',()=>{
 assert.equal(padFamily('Xbox Wireless Controller'),'xbox')
 for(const name of ['Vendor: 057e','Joy-Con (L+R)','Pro Controller','Nintendo Switch'])assert.equal(padFamily(name),'switch')
 assert.equal(padFamily('Generic','switch'),'switch')
 assert.equal(stickValue(-.16),0)
 assert.equal(stickValue(-1),-1)
 assert.equal(stickValue(NaN),0)
 for(const family of ['switch','xbox']){
  const buttons=Array.from({length:17},()=>({value:0}))
  const accept=family==='switch'?1:0
  buttons[accept].value=1;buttons[6].value=.32
  const read=()=>readPad({axes:[.63,0],buttons},family)
  const p=read()
  assert(p.ok&&!p.back&&p.brake&&p.x>0&&p.x<1)
  buttons[accept].value=0;buttons[1-accept].value=1;buttons[14].value=1
  assert(read().back&&!read().ok&&read().x===-1)
 }
})
test('Manual RT/ZR delivers continuous throttle while A still activates launch and boost',()=>{
 for(const family of ['xbox','switch']){
  const buttons=Array.from({length:17},()=>({value:0,pressed:false}))
  const device={axes:[.6,0],buttons},confirm=family==='switch'?1:0
  const read=()=>readPad(device,family,true)
  for(const value of [0,.2,.5,.71,1,.23,0]){
   buttons[7]={value,pressed:value>.5}
   const input=read()
   assert.equal(input.throttle,value)
   assert.equal(input.gas,false)
   assert.equal(input.ok,false)
   assert.equal(input.x,stickValue(.6))
  }
  buttons[7]={value:.65,pressed:true}
  buttons[confirm].pressed=true
  buttons[6].value=.3
  const input=read()
  assert.equal(input.throttle,.65)
  assert.ok(input.ok&&input.brake&&!input.gas)
  buttons[7]={pressed:true}
  assert.equal(read().throttle,1)
  buttons[7]={value:NaN}
  assert.equal(read().throttle,0)
  buttons[7]={value:1.2}
  assert.equal(read().throttle,1)
  buttons[7]=undefined
  assert.equal(read().throttle,0)
 }
})
test('Automatic throttle preserves the existing RT/ZR boost threshold and digital press',()=>{
 for(const [trigger,active] of [[{value:.5},false],[{value:.51},true],[{pressed:true},true],[{value:0},false]]){
  const device={axes:[],buttons:{7:trigger}}
  const input=readPad(device,'xbox')
  assert.deepEqual(input,readPad(device,'xbox',false))
  assert.equal(input.throttle,0)
  assert.equal(input.gas,active)
 }
})
test('Stick menu repeat waits, resets on release and reverses immediately',()=>{
 const nav={}
 assert(repeatDirection(nav,'right',0))
 assert(!repeatDirection(nav,'right',180))
 assert(repeatDirection(nav,'right',340))
 assert(repeatDirection(nav,'left',350))
 assert(!repeatDirection(nav,'',360))
 assert(repeatDirection(nav,'left',365))
})

test('a phone accelerator controls pace and never doubles as the boost key',()=>{
 const phone={phone:true,axes:[0,0],buttons:Array.from({length:17},()=>({value:0}))}
 phone.buttons[7].value=.82
 for(const manual of [false,true]){
  const p=readPad(phone,'xbox',manual)
  assert.equal(p.throttle,manual?.82:0)
  assert.equal(p.gas,false)
  assert.equal(p.ok,false)
  phone.buttons[0].value=1
  assert.equal(readPad(phone,'xbox',manual).ok,true)
  phone.buttons[0].value=0
 }
})
