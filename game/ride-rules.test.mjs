import test from 'node:test'
import assert from 'node:assert/strict'
import {assistAim,cheerFor,coinStreak,relayTotals,runAlbum} from './ride-rules.mjs'
import {cruisePast,newTrip} from './itinerary.mjs'

test('one run, including old cards, models and a bell souvenir, is independent of history',()=>{
 const bag=runAlbum()
 assert.equal(bag.record(3,false),true)
 assert.equal(bag.record(3,true),false)
 for(const id of [25,26,23])bag.record(id,true)
 assert.deepEqual(bag.ids,[3,25,26,23])
 assert.equal(bag.newCount,3)
 assert.equal(bag.count,4)
 bag.clear()
 assert.equal(bag.count,0)
 assert.equal(bag.record(3,false),true)
 assert.equal(bag.newCount,0)
})

test('cruising never waits for the reader between pickups',()=>{
 const car=newTrip(),list=[{d:1},{d:2},{d:4}]
 for(let n=0;n<3;n++){
  assert.equal(cruisePast(car,list,1),n)
  assert.equal(car.paused,n===2)
  assert.equal(car.finished,n===2)
 }
})

test('the assistant only steers toward near chips or coins and always yields to the driver',()=>{
 const car={s:20,x:0},items=[{d:24,x:0,type:'bomb'},{d:27,x:3.55,type:'chip',used:true},{d:50,x:-3.55,type:'coin'}]
 assert.equal(assistAim(car,items,0),-1)
 assert.equal(assistAim(car,items,.7),.7)
 assert.equal(assistAim({...car,detour:{}},items,0),0)
 assert.equal(assistAim({...car,nudge:0},items,0),0)
 assert.equal(assistAim({...car,s:5},items,0),0)
})

test('five consecutive coins in the same row give one free jet, gaps, other lanes and locks break it',()=>{
 function run(rows,ban=0){
  const car={boost:0,streaks:0,coins:20,ban}
  for(const [d,x] of rows)coinStreak(car,{d,x})
  return car
 }
 const row=[10,16,22,28,34].map(d=>[d,0])
 const win=run(row)
 assert.equal(win.streaks,1)
 assert.equal(win.coins,20)
 assert.equal(win.boost,1.45)
 assert.equal(run([...row.slice(0,4),[38,0]]).streaks,0)
 assert.equal(run([...row.slice(0,4),[34,3.55]]).streaks,0)
 assert.equal(run(row,2).streaks,0)
})

test('relay cheer has a cooldown, cannot fire at the starting lights or after the finish, and preserves better boosts',()=>{
 const car={running:true,time:-.2,cheerAt:0,shield:9,boost:2.5}
 assert.equal(cheerFor(car),false)
 car.time=1
 assert.equal(cheerFor(car),true)
 assert.equal(car.shield,9)
 assert.equal(car.boost,2.5)
 car.time=8.99;car.shield=car.boost=0
 assert.equal(cheerFor(car),false)
 car.time=9
 assert.equal(cheerFor(car),true)
 assert.equal(car.shield,4)
 assert.equal(car.boost,1.8)
 car.done=true;car.time=27
 assert.equal(cheerFor(car),false)
 assert.deepEqual(relayTotals([{coins:11,streaks:2,time:33},{coins:3,streaks:0,time:45}]),{coins:14,streaks:2,time:78})
})
