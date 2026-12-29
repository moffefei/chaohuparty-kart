import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {raceGrid,moveCar,teams} from './race.mjs'
import {blockadeRoute,stepBlockade} from './veto.mjs'
import {loadStamps,repeatDodge} from './checkpoints.mjs'

test('All ten stages have distinct chips and driving notes',()=>{
 const stages=JSON.parse(readFileSync(new URL('./stages.json',import.meta.url)))
 assert.equal(stages.length,10)
 assert.equal(new Set(stages.map(s=>s.chip)).size,10)
 assert.ok(stages.every(s=>s.rule&&s.chip))
})
test('Legacy collection reads only eligible numbers',()=>{
 assert.deepEqual([...loadStamps('[1,12,13]',12)],[1,12])
})
test('Only known stamps survive a local restore',()=>{
 assert.equal(loadStamps('!').size,0)
 assert.deepEqual([...loadStamps('[1,1,10,11,3.4,null,"3",0]')],[1,10])
})
test('The driving guide reruns live deterministic physics, not a chart snapshot',()=>{
 assert.deepEqual(repeatDodge({raceGrid,blockadeRoute,moveCar,stepBlockade,teams}),{pairs:90,hits:[0,72]})
})

import {supplyOf,startSupply,perks} from './checkpoints.mjs'
test('Exactly one starting perk per card, no out-of-range ids or ammo over cap',()=>{
 for(let id=1;id<=99;id++){
  const driver={coins:0,bomb:2,shield:0}
  assert.equal(startSupply(driver,id),perks[supplyOf(id)])
  assert.deepEqual(driver,[{coins:2,bomb:2,shield:0},{coins:0,bomb:3,shield:0},{coins:0,bomb:2,shield:6}][(id-1)%3])
 }
 const driver={coins:0,bomb:3,shield:0}
 for(const id of [null,0,100,4.5,'2',{}])assert.equal(startSupply(driver,id),undefined)
 startSupply(driver,2)
 assert.equal(driver.bomb,3)
})
test('Public release uses only stage tips, no film or production assets',()=>{
 const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
 assert.ok(JSON.parse(read('stages.json')).every(q=>Object.keys(q).sort().join(',')==='chip,rule'))
 assert.doesNotMatch(read('build.mjs')+read('template.html'),/assets\.clips|pit-comedy|stills\/|<video|assets\.pitPic/)
})
