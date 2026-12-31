import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {frameLandscape,landscapeFov,mobilePixelRatio,mobileResolution} from './mobile-view.mjs'

test('iPhone landscape keeps the 16:9 horizontal field without squashing the image',()=>{
 for(const fov of [52,53,55,64,74,79]){
  for(const aspect of [430/932,1,4/3,16/9])assert.equal(landscapeFov(fov,aspect),fov)
  for(const height of [430,366,320]){
   const aspect=932/height
   const sweep=Math.tan(landscapeFov(fov,aspect)*Math.PI/360)*aspect
   assert.ok(Math.abs(sweep-Math.tan(fov*Math.PI/360)*16/9)<1e-12)
  }
 }
})

test('the kart stays framed after narrowing the lens, including off-axis views',()=>{
 const camera=new PerspectiveCamera(55,932/320,.07,500)
 camera.position.set(3,4.65,7.9)
 camera.lookAt(0,1.13,-10)
 camera.projectionMatrix.elements[9]=-.208
 camera.updateMatrixWorld()
 const kart=new Vector3(.3,0,0)
 const before=kart.clone().project(camera)
 frameLandscape(camera,kart)
 camera.updateMatrixWorld()
 const after=kart.clone().project(camera)
 assert.ok(Math.hypot(before.x-after.x,before.y-after.y)<1e-10)
 const m=camera.projectionMatrix.elements
 assert.ok(Math.abs(m[5]/m[0]-932/320)<1e-10)
 assert.ok(after.clone().unproject(camera).distanceTo(kart)<1e-10)
})

test('touch screens use their pixel density within a device-wide budget',()=>{
 for(const [w,h] of [[430,932],[932,430],[932,366],[932,320],[1024,1366]]){
  const single=mobilePixelRatio(w,h,3,false),split=mobilePixelRatio(w,h,3,true)
  assert.ok(single<=3&&single>split)
  if(w===932||h===932)assert.ok(single>2.6)
  assert.ok(Math.floor(w*single)*Math.floor(h*single)<=2800000)
  assert.ok(Math.floor(w*split)*Math.floor(h*split)<=1800000)
  assert.equal(single,mobilePixelRatio(h,w,3,false))
 }
 assert.equal(mobilePixelRatio(390,844,1,false),1)
 assert.equal(mobilePixelRatio(320,568,4,false),3)
})

test('resolution reacts to sustained slow play and recovers without 30 fps oscillation',()=>{
 const control=mobileResolution()
 const play=(seconds,fps)=>{
  for(let i=0;i<seconds*fps;i++)control.sample(1/fps)
  return control.level
 }
 assert.equal(play(9,30),0)
 assert.equal(play(1.8,20),0)
 assert.equal(control.sample(3),false)
 assert.equal(play(1.8,20),0)
 assert.equal(play(1,20),1)
 assert.equal(play(8,20),2)
 assert.equal(play(9,30),2)
 assert.equal(play(5,60),2)
 assert.equal(play(2,60),1)
 assert.equal(play(7,60),0)
 assert.equal(play(3,20),1)
 control.restore()
 assert.equal(control.level,0)
})
