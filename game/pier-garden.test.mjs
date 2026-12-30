import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {geographicTrack} from './geo/track.mjs'
import {roadOffset,raceGrid,moveCar,teams} from './race.mjs'
import {shoreRoutes,shorePose,shoreTarget,passJunction} from './shore-route.mjs'
import {pierSite,fishingView} from './pier-rules.mjs'
import {newTrip,cruisePast,cruisePaces} from './itinerary.mjs'

const map=geographicTrack()
const stops=map.gates.map(g=>g.fraction*map.lap).concat(map.lap)
const piers=shoreRoutes(stops).filter(f=>!f.height)

test('each garden gives at least eight seconds at cruise and every kart can collect every ring',()=>{
 for(const f of piers){
  assert(f.span>=8*30&&f.rings.length>=4,f.name)
  for(const id of teams.keys()){
   const [c]=raceGrid(id,0,1)
   Object.assign(c,{s:f.start-.1,x:3.55,speed:46,boost:2.5,piers:0,goldRings:0})
   // Follow the same steering aids as a bot, starting with a full boost.
   for(let i=0;i<1200&&c.s<f.end;i++){
    const from=c.s,aim=shoreTarget(c,f)??c.x
    moveCar(c,T.MathUtils.clamp((aim-c.x)*.92,-1,1),false,1/60,30,false)
    passJunction(c,from,f)
   }
   assert(c.s>=f.end&&c.piers===1&&c.detour===null,f.name)
   assert.equal(c.goldRings,f.rings.length,f.name)
  }
 }
})

test('garden islands leave a clear road and a clear view of the fishing bay',()=>{
 for(const f of piers){
  const {sites,d}=pierSite(f)
  assert.equal(fishingView(d-f.start),0)
  assert.equal(fishingView(d-f.end),0)
  assert.equal(fishingView(0),1)
  assert(sites.some(([,side])=>side===1)&&sites.some(([,side])=>side===-1))
  for(const [u,side] of sites){
   const along=f.start+u*f.span
   // A landward island needs space for both carriageways and its own diameter.
   if(side<0)assert(roadOffset(shorePose(f,along).x)>roadOffset(7.05+6.12)+15,f.name)
   else assert(Math.abs(along-d)>18,f.name)
  }
 }
})

// Exercise the actual rod, bobber and fish using the same shared scope as
// the offline build. Only canvas painting is stubbed.
function fishingScene(){
 const scripts=['course-features','grade','scene','kart','tour-vehicles','drone-spots','shore-art',
  'pier-rules','pier-pavilion','pier-angler','pier-garden']
 const source=scripts.map(name=>readFileSync(new URL('./'+name+'.mjs',import.meta.url),'utf8')
  .replace(/^export /gm,'').replace(/^import .*$/gm,'')).join('\n')
 const ctx={createRadialGradient:()=>({addColorStop(){}}),fillRect(){},fillText(){},beginPath(){},
  moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},stroke(){},fill(){}}
 const document={createElement:()=>({getContext:()=>ctx}),getElementById(){},documentElement:{hasAttribute:()=>false}}
 return runInNewContext(source+'\n;({makePierGarden,showFishing,routeArts,touringView,at,shoreline,baseAltitude})',
  {T,RoundedBoxGeometry,map,document,matchMedia:()=>({matches:false}),location:{pathname:''},
   roadOffset,shoreRoutes,shorePose,wood:0x853824,visits:[],onTrip:true,journey:newTrip(),cruisePaces})
}

test('on high and low banks the bobber starts on open water, the fish escapes and the hook comes back empty',()=>{
 const scene=fishingScene()
 for(const f of [piers[0],piers.at(-1)]){
  const garden=scene.makePierGarden(new T.Group(),f),{d,kit}=garden
  scene.routeArts.push({f,garden})
  const {float,fish,speech}=kit.tackle
  scene.showFishing(garden,d-65)
  const point=float.getWorldPosition(new T.Vector3())
  assert(Math.abs(point.y+.48)<.25)
  const centre=scene.at(d),out=scene.at(d,1).sub(centre).normalize()
  assert(point.sub(centre).dot(out)>scene.shoreline(d)+2.6+scene.baseAltitude(d)*.68)
  assert(!fish.visible&&!speech.visible)
  const rest=kit.handle.rotation.x
  let lifted=false,escaped=false
  for(let gap=64;gap>=0;gap--){
   scene.showFishing(garden,d-gap)
   if(kit.handle.rotation.x<rest-.5)lifted=true
   if(fish.visible&&fish.position.y>0){
    assert(lifted)
    escaped=true
   }
   if(speech.visible)assert(escaped)
  }
  assert(escaped)
  assert(!fish.visible&&speech.visible&&kit.sweat.visible&&float.position.y>0)
  for(const rate of cruisePaces.keys()){
   const run={...newTrip(),s:d,rate}
   assert.equal(scene.touringView(run),cruisePaces[rate]>1?0:1)
   assert.equal(scene.touringView({...run,front:true}),0)
  }
 }
})

test('coasting at a fishing bay changes travel speed only, and a pause freezes clock and tailwind',()=>{
 const run={...newTrip(),wind:4},stops=[{d:100}]
 cruisePast(run,stops,1,.5)
 assert.equal(run.s,16.5)
 assert.equal(run.time,1)
 assert.equal(run.wind,3)
 run.paused=true
 const snapshot={...run}
 assert.equal(cruisePast(run,stops,20,.5),-1)
 assert.deepEqual(run,snapshot)
 run.paused=false
 assert.equal(cruisePast(run,stops,20,.5),0)
 assert.equal(run.s,100)
})
