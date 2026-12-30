import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from 'three'
import {roadOffset} from './race.mjs'
import {courseFeatures} from './course-features.mjs'

// Exercise the same shared scope as the inline build, on a straight tunnel
// with the road at y=0 so the glass and water limits are easy to inspect.
const {start,end}=courseFeatures.find(f=>f.id==='lake')
const code=readFileSync(new URL('./chaohusaurus.mjs',import.meta.url),'utf8').replace(/^export /gm,'')
function habitat(){
 const root=new T.Group(),clock={value:0}
 const V=(...args)=>new T.Vector3(...args)
 const frame=runInNewContext(code+`
  const span=end-start
  makeChaohusaurus(root,start,end,clock,chaohuBays(start,span/Math.round(span/21)))
 `,{T,V,pi:Math.PI,TAU:2*Math.PI,clamp:T.MathUtils.clamp,root,start,end,clock,
   roadOffset,yaw:()=>0,at:(d,x,h)=>V(roadOffset(x),h,-d)})
 return {root,clock,frame}
}

test('above-glass and side swimmers stay in the submerged tunnel, including at the loop seam',()=>{
 const {root,clock,frame}=habitat()
 let families=0,side=0
 for(let i=0;i<500;i++){
  clock.value=i/4
  for(let s=start;s<=end;s+=96){
   frame(s,0)
   for(const child of root.children){
    if(!child.visible)continue
    const {x,y,z}=child.position
    assert(-z>start+100&&-z<end-100)
    if(y>10.76){
     assert(y-2.65*child.scale.x>10.76&&y+1.8*child.scale.x<19.9)
     families++
    }else{
     assert(Math.abs(x)-3*child.scale.x>11.42)
     side++
    }
   }
  }
 }
 assert(families>0&&side>0)
})

test('each camera restores the family pose, respecting cutaways and a stopped clock',()=>{
 const {root,clock,frame}=habitat()
 const poses=()=>root.children.filter(o=>o.visible&&o.position.y>11)
   .map(o=>[o.scale.x,...o.position.toArray(),...o.quaternion.toArray()])
 clock.value=11
 frame(2900,0)
 const view=poses()
 assert(view.some(([size])=>size>=1)&&view.some(([size])=>size<1))
 frame(2900,2945)
 assert(poses().length<view.length)
 frame(3200,0)
 assert.deepEqual(poses(),[])
 frame(2900,0)
 assert.deepEqual(poses(),view)
 clock.value+=.2
 frame(2900,0)
 assert.notDeepEqual(poses(),view)
})
