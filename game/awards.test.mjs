import test from 'node:test'
import assert from 'node:assert/strict'
import {awardsFor} from './awards.mjs'

test('individual podium follows the driver, with no medals inferred for unfinished cars',()=>{
 for(const [i,title] of ['冠军！','亚军！','季军！','第 4 名完赛'].entries()){
  const order=Array.from({length:5},(_,j)=>({finish:j<=i?j+1:0}))
  const player=order[i],plan=awardsFor(order,player,'solo')
  assert.equal(plan.title,title)
  assert.equal(plan.rank,i+1)
  assert.deepEqual(plan.drivers,[player])
 }
})

test('time trials and relay handovers celebrate without assigning a podium place',()=>{
 const car={finish:1,clock:38.7}
 const timer=awardsFor([car],car,'solo')
 assert.equal(timer.mode,'time')
 assert.equal(timer.rank,0)
 const leg=awardsFor([car],car,'relay',2,false)
 assert.equal(leg.title,'第 2 棒完成！')
 assert.equal(leg.rank,0)
 assert.equal(awardsFor([car],car,'relay',3,true).title,'全家到站！')
})

test('two to four local drivers keep seat numbers and use real finishes, without reordering cars',()=>{
 for(const count of [2,3,4]){
  const cars=Object.freeze(Array.from({length:count},(_,i)=>({grid:i+1,finish:count-i})))
  const plan=awardsFor(cars,cars[0],'local')
  assert.equal(plan.title,'P'+count+' 夺冠！')
  assert.deepEqual(plan.drivers,[...cars].reverse().slice(0,3))
 }
})
