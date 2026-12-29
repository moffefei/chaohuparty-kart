import test from 'node:test'
import assert from 'node:assert/strict'
import {seatDevices,splitLayout} from './split-controls.mjs'

const pad=(index,id='Xbox Wireless Controller')=>({index,id,mapping:'standard',connected:true})
const seatIndexes=(seats,list)=>seatDevices(seats,list).map(d=>d?.index)

test('identical controllers keep their seats across holes and reassignment',()=>{
 const seats=[pad(0),pad(2),pad(3),pad(6)]
 const list=[pad(0),null,null,pad(3),null,null,pad(6)]
 assert.deepEqual(seatIndexes(seats,list),[0,undefined,3,6])
 list[1]=pad(1)
 assert.deepEqual(seatIndexes(seats,list),[0,1,3,6])
 assert.equal(seats[1].index,2)
})
test('unassigned seats do not take a returning model from its previous player',()=>{
 const seats=[{},pad(2,'Switch'),pad(3)]
 const list=[pad(0,'Switch'),pad(1),null,pad(3)]
 assert.deepEqual(seatIndexes(seats,list),[1,0,3])
})
test('keyboard frees its previous pad and only standard connected devices count',()=>{
 const seats=[{...pad(0),keyboard:true},{},{},{}]
 const list=[pad(0),{...pad(1),connected:false},{...pad(2),mapping:''},pad(3)]
 assert.deepEqual(seatIndexes(seats,list),[undefined,0,3,undefined])
})
test('two seats adapt to orientation, three seats reserve a timing panel, four fill the screen',()=>{
 for(const [w,h] of [[1365,767],[769,1025],[391,843],[568,320]])for(const n of [2,3,4]){
  const cells=splitLayout(n,w,h)
  assert.equal(cells.length,n===2?2:4)
  assert.equal(cells.reduce((a,c)=>a+c.width*c.height,0),w*h)
  assert.equal(cells[1].top===0,n>2||w>h)
  for(const [i,a] of cells.entries()){
   assert.ok(a.width>0&&a.height>0&&a.left>=0&&a.top>=0&&a.left+a.width<=w&&a.top+a.height<=h)
   for(const b of cells.slice(i+1))assert.ok(a.left+a.width<=b.left||a.top+a.height<=b.top||b.left+b.width<=a.left)
  }
 }
})
