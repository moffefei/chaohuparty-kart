import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {cardRank,cardRanks,cardSeries,tourSeed,nextCollectible,routeToCard} from './card-rules.mjs'
import {validateCards} from './validate-cards.mjs'
const read=name=>fs.readFileSync(new URL(name,import.meta.url))
const cards=['foundations','products','startups','lake'].flatMap(k=>JSON.parse(read('cards99/'+k+'.json')))
test('99 authored lessons, 84 illustrated fronts and 15 credited photographs',()=>{
 validateCards(cards)
 for(const k of ['summary','detail','title','tip'])assert.equal(new Set(cards.map(c=>c[k])).size,99)
 assert.deepEqual(Array.from(new Set(cards.map(c=>cardSeries(c.id)))).map(series=>cards.filter(c=>cardSeries(c.id)===series).length),[36,24,24,15])
 assert.equal(new Set(cards.slice(84).map(c=>read('cards99/photos/'+c.photo).toString('base64'))).size,15)
 for(let k=1;k<=84;k+=12)assert.equal(read('cards99/art/'+k+'.webp').toString('ascii',8,12),'WEBP')
})
test('Five print runs, each series includes all five rarities',()=>{
 assert.deepEqual(cardRanks.map(rank=>cards.filter(c=>cardRank(c.id)===rank).length),[5,10,18,27,39])
 for(const k of [1,37,61,85])assert.equal(new Set(cards.filter(c=>cardSeries(c.id)===cardSeries(k)).map(c=>cardRank(c.id))).size,5)
})
test('A first ride has 42 different stops and includes every landscape',()=>{
 const route=JSON.parse(read('model-year.json')).flatMap(m=>m.events).map((_,i)=>tourSeed(i))
 assert.equal(new Set(route).size,42)
 assert.deepEqual(route.filter(id=>id>84),cards.slice(84).map(c=>c.id))
 assert.ok(route.every(id=>id>22&&id<100))
})
test('All 99 unlock without duplicates, even on one single repeated stage',()=>{
 for(let seed=1;seed<=99;seed++){
  const owned=new Set()
  for(let i=0;i<99;i++){
   const id=nextCollectible(seed,owned,new Set())
   assert.ok(!owned.has(id)&&id>=1&&id<=99)
   owned.add(id)
  }
  assert.equal(nextCollectible(seed,owned,new Set()),seed)
  assert.notEqual(nextCollectible(seed,owned,new Set([seed])),seed)
 }
})
test('Every sealed card has an accurate unlock route with a fresh or partial save',()=>{
 for(const c of cards)for(let offset=0;offset<8;offset++){
  const owned=new Set(cards.filter(k=>k.id!==c.id&&offset&&k.id%offset===0).map(k=>k.id))
  const {mode,index,times}=routeToCard(c.id,owned)
  const seed=mode==='sprint'?index+1:mode==='annual'?index+11:tourSeed(index)
  assert.ok(times>=1&&times<=2)
  for(let n=1;n<=times;n++){
   const id=nextCollectible(seed,owned,new Set())
   assert.equal(id===c.id,n===times)
   owned.add(id)
  }
 }
})
