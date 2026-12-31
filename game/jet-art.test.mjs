import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from 'three'
import {maxGrid,raceGrid} from './race.mjs'

const source=readFileSync(new URL('jet-art.mjs',import.meta.url),'utf8').replace(/^export /gm,'')
function setup(reduce=false){
 const world=new T.Group()
 const group=p=>{const child=new T.Group();p.add(child);return child}
 const cars=raceGrid(0,0,maxGrid)
 const kart=group(world),rivals=cars.map(()=>group(world))
 const state=Object.assign(cars[0],{running:true})
 const art=runInNewContext(source+`
 ;({jetProfile,makeImpact,render(shared=false,at=4){
   drawJets(state,at,shared,jetProfile(state,at,reduce))
   return jetPool
 }})`,{T,world,kart,rivals,cars,state,maxGrid,reduce,group,onTrip:false,
    evo:{gear:[false,false,true],active:1},camera:{aspect:1.6},innerHeight:900,
    pi:Math.PI,TAU:Math.PI*2,plane:new T.PlaneGeometry(),gem:new T.DodecahedronGeometry(),
    paint:()=>new T.MeshBasicMaterial(),texture:()=>new T.MeshBasicMaterial(),bombModel:group})
 return {state,cars,kart,rivals,...art}
}

test('ignition, both drift jets and coast-down retain their own size and colour',()=>{
 const {state,jetProfile}=setup()
 state.speed=44
 assert.equal(jetProfile(state,1),undefined)
 state.launch=1.35
 assert.ok(jetProfile(state,-.12).primed)
 assert.equal(jetProfile(state,0),undefined)
 state.boost=1
 const plain=jetProfile(state,1)
 state.drift={jet:1,jetLevel:1}
 const blue=jetProfile(state,1)
 state.drift.jetLevel=2
 const gold=jetProfile(state,1)
 assert.deepEqual([plain.style,blue.style,gold.style],[0,1,2])
 assert.ok(gold.reach>plain.reach&&plain.reach>blue.reach)
 state.boost=.05
 assert.ok(jetProfile(state,1).reach<blue.reach)
 for(const reason of ['hit','ban','drone','finish','done']){
  assert.equal(jetProfile({...state,[reason]:1},1),undefined)
 }
})

test('all exhausts including two extra wing outlets fit the pool and reset per viewport',()=>{
 const {render,state,cars,kart,rivals}=setup()
 for(const c of cars)Object.assign(c,{boost:2,speed:42})
 kart.position.set(14,2,-5)
 const {root,fire,params}=render(true)
 assert.equal(fire.count,maxGrid*2+2)
 assert.equal(root.children.length,3)
 for(const part of root.children){
  assert.ok(part.count<=part.instanceMatrix.count)
  assert.ok(part.instanceMatrix.array.every(Number.isFinite))
 }
 const port=new T.Matrix4()
 fire.getMatrixAt(0,port)
 assert.ok(Math.abs(port.elements[12]-13.494)<.001)
 const sample=params.array.slice()
 render(true)
 assert.deepEqual(params.array,sample)
 assert.ok(cars.every(c=>c.boost===2))
 for(const r of rivals)r.visible=false
 render()
 assert.equal(fire.count,4)
 state.cockpit=true
 render()
 assert.equal(root.visible,false)
 state.running=false
 render()
 assert.equal(root.visible,false)
})
test('reduced motion keeps a short, static, spark-free indicator and no camera kick',()=>{
 const {render,state,jetProfile}=setup(true)
 Object.assign(state,{boost:2,speed:46})
 const fx=render(),before=fx.params.array.slice()
 render(false,9)
 assert.deepEqual(before,fx.params.array)
 assert.equal(fx.root.children[2].count,0)
 assert.equal(jetProfile(state,4,true).pull,0)
})
test('a pooled fuse can become a shield wave and then an ordinary blast',()=>{
 const impact=setup().makeImpact(),[bomb,bits,wave]=impact.children
 impact.userData.pose(.2,false,false,false)
 assert.ok(bomb.visible&&!wave.visible&&bits.count===7)
 impact.userData.pose(.2,true,true,false)
 assert.ok(!bomb.visible&&wave.visible&&bits.count===26)
 const intercepted=wave.material.color.getHex()
 impact.userData.pose(.2,true,false,false)
 assert.notEqual(wave.material.color.getHex(),intercepted)
 const still=setup(true).makeImpact()
 still.userData.pose(.2,true,false,false)
 assert.equal(still.children[1].visible,false)
})
