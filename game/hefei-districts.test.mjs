import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from 'three'
import {geographicTrack} from './geo/track.mjs'
import {roadOffset} from './race.mjs'
import {shoreRoutes} from './shore-route.mjs'
import {hefeiStops} from './hefei-exhibits.mjs'
import {courseFeature} from './course-features.mjs'

// Run the actual shared-scope scene builders. Only the canvas drawing
// operations are stubbed: all transforms and instance matrices are real.
const scripts=['course-features','grade','scene','hefei','hefei-science','hefei-nature','hefei-food','hefei-exhibits','hefei-districts','horizon']
const source=scripts.map(name=>readFileSync(new URL('./'+name+'.mjs',import.meta.url),'utf8').replace(/^export /gm,'')).join('\n')
const gradient={addColorStop(){}}
const ctx={createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,fillRect(){},fillText(){},
 beginPath(){},moveTo(){},lineTo(){},fill(){},ellipse(){},rotate(){},translate(){}}
const document={createElement:()=>({getContext:()=>ctx}),getElementById(){},documentElement:{hasAttribute:()=>false}}
const scene=runInNewContext(source+`
 buildHefeiDistricts()
 ;({at,yaw,stops,sights,clearEdge,crossing,hefeiScience,hefeiNature,hefeiFood,lakeDay})
`,{T,roadOffset,map:geographicTrack(),document,location:{pathname:''},matchMedia:()=>({matches:false}),Path2D:class{}})

test('districts keep the road, both routes, exhibits, bridges and tunnel openings clear',()=>{
 const {sights,stops,at,yaw,clearEdge,crossing}=scene
 const routes=shoreRoutes(stops)
 for(const {p,d} of sights){
  assert(!crossing(d,40)&&!courseFeature(d,40))
  assert(hefeiStops.every(({offset},i)=>Math.abs(stops[i]+offset-d)>52))
  assert(!p.visible&&p.children.every(m=>m.isInstancedMesh))
  // Project both the district and the curved edges of the carriageway
  // into the same local frame, including roofs at the top of tall buildings.
  const frame=new T.Matrix4().makeRotationY(yaw(d)).setPosition(at(d)).invert()
  const bounds=new T.Box3(),transform=new T.Matrix4()
  for(const m of p.children){
   m.geometry.computeBoundingBox()
   for(let j=0;j<m.count;j++){
    m.getMatrixAt(j,transform)
    bounds.union(m.geometry.boundingBox.clone().applyMatrix4(transform.premultiply(frame)))
   }
  }
  const {min,max}=bounds
  assert(min.z>=-40&&max.z<=40)
  if(min.x>0)assert(!routes.some(f=>d>f.start-50&&d<f.end+50))
  for(let z=-46;z<=46;z++){
   const {x}=at(d+z).applyMatrix4(frame)
   assert(min.x>x+clearEdge||max.x<x-clearEdge,'district at '+d+' overlaps a bend')
  }
 }
 assert.equal(new Set(sights.map(({d})=>stops.findIndex(s=>s>d)-1)).size,10)
})

test('the ten exhibits fit on their platforms and are clear of junctions and tunnels',()=>{
 const routes=shoreRoutes(scene.stops)
 assert.equal(hefeiStops.length,10)
 for(const [i,{offset}] of hefeiStops.entries()){
  const d=scene.stops[i]+offset
  assert(offset>=100&&d<scene.stops[i+1]-64)
  assert(!scene.crossing(d,30)&&!courseFeature(d,35))
  assert(routes.every(f=>d<f.start-40||d>f.end+40))
  const p=new T.Group()
  const build=i<3?scene.hefeiScience:[5,8,9].includes(i)?scene.hefeiFood:scene.hefeiNature
  build(i,p)
  const bounds=new T.Box3().setFromObject(p,true)
  // The rocks below the peony are embedded in the 2.89-unit plinth.
  assert(bounds.min.y>=-2.89&&bounds.max.y>=10&&bounds.max.y<=13)
  const v=new T.Vector3()
  p.traverse(o=>{
   if(!o.isMesh)return
   const points=o.geometry.attributes.position
   for(let j=0;j<points.count;j++){
    v.fromBufferAttribute(points,j).applyMatrix4(o.matrixWorld)
    assert(Math.hypot(v.x,v.z)<=6.6)
   }
  })
 }
})

test('a lap opens in the east, clears to daylight, and ends in the west for each camera',()=>{
 const dawn=scene.lakeDay(0),dusk=scene.lakeDay(1)
 assert(dawn.x>0&&dusk.x<0)
 assert.equal(dawn.glow,1)
 assert.equal(dusk.glow,1)
 assert.equal(scene.lakeDay(.5).glow,0)
 assert.deepEqual(dawn,scene.lakeDay(0))
 let last=dawn
 for(let i=1;i<=1000;i++){
  const current=scene.lakeDay(i/1000)
  assert(Math.abs(current.glow-last.glow)<.01)
  assert(Math.abs(Math.hypot(current.x,current.z)-1)<.00001)
  last=current
 }
})
