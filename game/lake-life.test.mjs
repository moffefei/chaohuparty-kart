import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from 'three'
import {geographicTrack} from './geo/track.mjs'
import {sampleGrade} from './grade.mjs'
import {courseFeature,courseFeatures} from './course-features.mjs'
import {roadOffset} from './race.mjs'
import {shoreRoutes,shorePose} from './shore-route.mjs'

const map=geographicTrack(),length=map.lap
const stops=map.gates.map(g=>length*g.fraction).concat(length)
const junctions=shoreRoutes(stops)
const V=(...values)=>new T.Vector3(...values)
const wrap=d=>(d%length+length)%length
const baseAltitude=d=>sampleGrade(map.rows,d/length)*.01
const shoreline=d=>sampleGrade(map.rows,d/length,1)*.1
const crossing=(d,pad)=>map.spans.find(b=>Math.abs(d-b.d)<b.half+pad)
const code=['flight-bird','lake-life'].map(name=>readFileSync(new URL('./'+name+'.mjs',import.meta.url),'utf8').replace(/^export /gm,'')).join('\n')

// Straighten the route so we can read along-course and lateral distances
// directly from object transforms, retaining real grades, branches and spans.
function habitat(options={},phase=0){
 const world=new T.Group()
 const render=runInNewContext(code+'\nlakeLifeFrame',{T,world,V,wrap,baseAltitude,shoreline,length,courseFeature,crossing,junctions,
  roadOffset,shorePose,group:p=>{const g=new T.Group();p.add(g);return g},sights:[],scenicClear:()=>false,
  at:d=>V(0,0,-d),yaw:()=>0,white:0xfffefa,pi:Math.PI,TAU:2*Math.PI,clamp:T.MathUtils.clamp,
  splitActive:false,mobilePlay:false,reduce:false,Math:Object.assign(Object.create(Math),{random:()=>phase}),...options})
 return (s,t)=>{
  render(s,t)
  const root=world.children[0]
  const visible=root.visible?root.children.filter(o=>o.visible):[]
  return {birds:visible.filter(o=>o.userData.rig),pools:visible.filter(o=>!o.userData.rig)}
 }
}

test('each stage has flocks and leaping fish beyond the bank and branches, with no tunnel wildlife',()=>{
 const view=habitat(),species=new Set()
 const clear=(d,x)=>{
  assert(x>shoreline(d)+2.6+baseAltitude(d)*.68)
  for(const f of junctions)if(d>=f.start&&d<=f.end)assert(x>roadOffset(shorePose(f,d).x)+12)
 }
 for(const f of courseFeatures.filter(f=>f.id!=='park')){
  assert.deepEqual(view((f.start+f.end)/2,2),{birds:[],pools:[]})
 }
 for(const [i,s] of stops.slice(0,-1).entries()){
  let flocks=0,jumps=0
  for(let d=s;d<stops[i+1];d+=47){
   for(let t=0;t<7;t+=1.5){
    const {birds,pools}=view(d,t)
    for(const b of birds){
     clear(-b.position.z,b.position.x)
     species.add(b.children[0].geometry.uuid)
     flocks++
    }
    for(const pool of pools){
     const site=-pool.position.z
     assert(!courseFeature(site,25)&&!crossing(site,24))
     clear(site,pool.position.x-8)
     assert.equal(pool.position.y,-.48)
     const body=pool.children[0]
     if(body.visible&&body.position.y>0)jumps++
    }
   }
  }
  assert(flocks>0&&jumps>0,'stage '+(i+1))
 }
 assert.equal(species.size,3)
})

test('a paused viewport recovers the same flight pose, jump, spray and expanding ripple',()=>{
 const view=habitat({splitActive:true})
 function snapshot(t){
  const {birds,pools}=view(12,t)
  const [fish,ring,drops]=pools[0].children
  assert(fish.visible&&ring.visible&&drops.visible)
  return {
   wings:birds.map(b=>b.userData.rig.wings[0].shoulder.quaternion.toArray()),
   body:fish.position.toArray(),tail:fish.children[0].rotation.y,
   radius:ring.scale.x,spray:Array.from(drops.instanceMatrix.array)
  }
 }
 const frozen=snapshot(.17)
 view(6818,27)
 view(2988,88)
 assert.deepEqual(snapshot(.17),frozen)
 const next=snapshot(.35)
 assert.notDeepEqual(next.wings,frozen.wings)
 assert(next.radius>frozen.radius&&next.body[1]>frozen.body[1])
 assert.notEqual(next.tail,frozen.tail)
 assert.notDeepEqual(next.spray,frozen.spray)
 let splash=false
 for(let t=1.5;t<3;t+=.05){
  const pool=view(12,t).pools[0]
  if(!pool)continue
  const [fish,ring,drops]=pool.children
  if(ring.visible&&drops.visible&&ring.position.x>0&&fish.rotation.z<0)splash=true
 }
 assert(splash)
})

test('reduced motion keeps a still glide and hides jumps, mobile limits the flock',()=>{
 const view=habitat({reduce:true})
 function snapshot(t){
  const {birds,pools}=view(12,t)
  assert.equal(pools.length,0)
  return birds.map(b=>[...b.position.toArray(),...b.userData.rig.wings[1].hand.quaternion.toArray()])
 }
 assert.deepEqual(snapshot(1),snapshot(65))
 const mobile=habitat({mobilePlay:true})
 assert.equal(mobile(12,.18).birds.length,2)
 assert.equal(mobile(12,.18).pools[0].children[2].count,5)
 assert.doesNotThrow(()=>mobile(12,7200))
})

test('the same game clock starts a different jump sequence in a new session',()=>{
 const first=habitat({},0),second=habitat({},.8)
 const near=view=>view(12,.22).pools.filter(p=>-p.position.z<80)
 assert.equal(near(first).length,1)
 assert.equal(near(second).length,0)
 assert.equal(near(first).length,1)
})
