import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {roadOffset} from './race.mjs'
import {courseFeatures,courseHeight} from './course-features.mjs'

const station=courseFeatures.find(f=>f.id==='metro')
const code=readFileSync(new URL('./metro.mjs',import.meta.url),'utf8').replace(/^export /gm,'')

// In the offline build the scene helpers share scope with makeMetro. Use the
// actual models and race clock on a straight segment, without a GPU or canvas.
function metro(reduce=false){
 const group=p=>{const g=new T.Group();p.add(g);return g}
 const texture=()=>new T.MeshBasicMaterial()
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 function mesh(p,g,m,x,y,z,w,h,d){
  const obj=new T.Mesh(g,m.isMaterial?m:texture())
  obj.position.set(x,y,z);obj.scale.set(w,h,d);p.add(obj)
  return obj
 }
 const baseAltitude=()=>1,altitude=d=>courseHeight(d,baseAltitude())
 const {root,frame}=runInNewContext(code+'\nmakeMetro(station)',{
  station,reduce,T,RoundedBoxGeometry,pi:Math.PI,plane,texture,cube,mesh,
  box:(p,m,...args)=>mesh(p,cube,m,...args),group,
  roadOffset,baseAltitude,altitude,incline:()=>0,yaw:()=>0,
  at:(d,x=0)=>new T.Vector3(roadOffset(x),altitude(d),-d),
  camera:{position:{y:20}},road:{getTangentAt:()=>new T.Vector3(0,0,-1)},wrap:d=>d,length:1000
 })
 const train=root.children.find(o=>o.isInstancedMesh&&o.geometry instanceof RoundedBoxGeometry)
 const pose=(t,open=false)=>{
  frame(470,t,open)
  const m=new T.Matrix4()
  return Array.from({length:train.count},(_,i)=>{
   train.getMatrixAt(i,m)
   return new T.Vector3().setFromMatrixPosition(m)
  }).sort((a,b)=>b.z-a.z)
 }
 return pose
}

test('the metro remains underground, clear of all lanes, and continuous across departures',()=>{
 const pose=metro(),{start,end,ramp,floor}=station
 let previous=pose(0)
 assert.equal(previous.length,6)
 for(let tick=1;tick<=960;tick++){
  const cars=pose(tick/60)
  assert(cars.length>=6)
  for(const [i,{x,y,z}] of cars.entries()){
   assert(x+1.8<-roadOffset(7.05))
   assert(y-2.6>floor&&y+2.1<0)
   assert(-z>start&&-z<end)
   if(i)assert(cars[i-1].z-z>10.8)
   if(-z>=start+ramp&&-z<=end-ramp){
    assert(previous.some(p=>Math.abs(z-p.z-16/60)<.0001))
   }
  }
  previous=cars
 }
})

test('split passes, shared camera cutaways, pause and reduced motion preserve train poses',()=>{
 const pose=metro(),still=metro(true),first=pose(1)
 assert.deepEqual(pose(1,true),first)
 assert.notDeepEqual(pose(2),first)
 assert.deepEqual(pose(9),first)
 assert.deepEqual(still(0),still(1,true))
})
