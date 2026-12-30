// Shore wildlife uses fixed lake coordinates. A camera only picks the visible
// stretch of a clock-driven procession; switching players never advances it.
let lakeLife
function makeLakeLife(sessionPhase=Math.random()){
 const root=group(world),birds=[[],[],[]],jumps=[]
 const harbors=sights.filter(v=>v.harbor)
 const waterY=-.48,flocks=3*Math.ceil(length/396),spacing=length/flocks
 const noise=n=>{const x=Math.sin(n*39.17+13.01)*43758.54;return x-Math.floor(x)}
 function waterEdge(d){
  // Match landforms.profile in world metres (only road offsets are widened).
  const shore=shoreline(d)+2.6+baseAltitude(d)*.68
  const path=junctions.find(f=>d>=f.start&&d<=f.end)
  return path?Math.max(shore,roadOffset(shorePose(path,d).x)+(path.height?12:31)):shore
 }
 function overLake(p,d,x,y){
  const angle=yaw(d),centre=at(d)
  p.position.set(centre.x+x*Math.cos(angle),y,centre.z-x*Math.sin(angle))
  return angle
 }
 function flight(s,t,light){
  for(const row of birds)for(const bird of row)bird.visible=false
  const drift=76+t*8.4,first=Math.floor((s-drift)/spacing)
  for(let k=first;k<=first+2;k++){
   const ahead=k*spacing+drift-s
   if(ahead<1||ahead>spacing+33)continue
   const id=(k%flocks+flocks)%flocks
   const species=id%3,row=birds[species]
   const size=[2.86,3.14,2.63][species],rate=[2.84,1.89,3.79][species]
   const count=light?2:species===1?3:4
   for(let j=0;j<count;j++){
    const behind=Math.ceil(j/2)*5.5,side=j===0?0:j%2?1:-1
    const range=ahead-behind
    if(range<1)continue
    if(!row[j]){
     const b=row[j]=lakeBird(root,species)
     b.children[0].castShadow=false
    }
    const bird=row[j],d=wrap(k*spacing+drift-behind),phase=t*.72+id*2.4-j*.17
    const spread=side*(4.25+behind*.31)
    const x=waterEdge(d)+17.6+7.1*Math.sin(phase)+spread
    const harbor=harbors.find(v=>Math.abs(d-v.d)<108)
    const rise=harbor?21*(1-T.MathUtils.smoothstep(Math.abs(d-harbor.d),34,108)):0
    const y=baseAltitude(d)+9.6+rise+1.74*Math.sin(phase*.8)+.5*side+.52*j
    const az=overLake(bird,d,x,y)
    const lean=.41*Math.sin(phase)
    bird.rotation.set(.1*Math.cos(phase*.8),az-Math.atan2(5.11*Math.cos(phase),8.4),lean,'YXZ')
    const scale=size*(1-.05*j)*T.MathUtils.smoothstep(range,1,14)*(1-T.MathUtils.smoothstep(ahead,spacing,spacing+33))
    bird.scale.set(species===2?scale*.81:scale,scale*1.17,scale)
    bird.visible=true
    const effort=T.MathUtils.smoothstep(Math.sin(t*2.1+id+j*.59),-.72,.43)
    poseBird(bird,TAU*(t*rate+j*.32)+.3*Math.sin(phase),reduce?0:effort,lean,t)
   }
  }
 }

 // Pearl flanks and a warm dorsal stripe keep the fish legible against
 // reflections. One coloured mesh per fish, plus a hinged forked tail.
 const scales=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.32,metalness:.09})
 function fishPart(tail){
  const xyz=[],rgb=[],index=[]
  function point(x,y,z,c){
   xyz.push(x,y,z)
   const tint=new T.Color(c)
   rgb.push(tint.r,tint.g,tint.b)
   return xyz.length/3-1
  }
  function fin(color,...corners){
   const base=xyz.length/3
   for(const p of corners)point(...p,color)
   for(let k=1;k<corners.length-1;k++)index.push(base,base+k,base+k+1)
  }
  if(tail){
   for(const sign of [-1,1])fin(0xff7626,[.18,0,0],[-.37,.43*sign,0],[-1.31,.94*sign,0],[-.92,0,0])
  }else{
   const profile=[[-1.39,.12,0],[-.8,.43,.06],[-.24,.74,.09],[.53,.86,.1],[1.18,.71,.11],[1.77,.41,.03],[1.96,.07,-.04]]
   for(const [k,[x,r,y]] of profile.entries()){
    for(let n=0;n<16;n++){
     const a=n*pi/8,h=Math.sin(a)
     const c=h>.78?0x0687ba:h>.08?0x5eeaff:h>-.06?0xffce64:0xfaffff
     const j=point(x,y+r*h,.68*r*Math.cos(a),c)
     const next=n===15?j-15:j+1
     if(k)index.push(j-16,next-16,j,j,next-16,next)
    }
   }
   fin(0xff8928,[-1,.3,0],[-.78,1.26,0],[.82,.64,0])
   for(const h of [-1,1]){
    fin(0xff9e33,[.74,.07,h*.57],[-.42,-.77,h*.64],[-.09,-.1,h*.54])
    for(const [color,r,z] of [[0xffffff,.269,.49],[0x122044,.201,.505],[0xffffff,.066,.525]]){
     const x=r<.1?1.27:1.18,y=r<.1?.35:.26
     for(let n=0;n<12;n++){
      const a=n*pi/6,j=point(x+r*Math.cos(a),y+r*Math.sin(a),h*z,color)
      if(n>1)index.push(j-n,j-1,j)
     }
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(index);geo.computeVertexNormals()
  return geo
 }
 const bodyGeo=fishPart(false),tailGeo=fishPart(true)
 const ringGeo=new T.RingGeometry(.88,1,32),dropGeo=new T.IcosahedronGeometry(1,0)
 const splash=new T.MeshBasicMaterial({color:0xe0ffff}),drop=new T.Object3D()
 function jumper(){
  const frame=group(root),fish=new T.Mesh(bodyGeo,scales),tail=new T.Mesh(tailGeo,scales)
  tail.position.x=-1.33;fish.add(tail)
  const ripple=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xe0ffff,transparent:true,depthWrite:false}))
  ripple.rotation.x=-pi/2
  const drops=new T.InstancedMesh(dropGeo,splash,10)
  drops.frustumCulled=false
  frame.add(fish,ripple,drops)
  return {frame,fish,tail,ripple,drops}
 }
 function leap(slot,zone,age,height,run,direction,light){
  const {frame,fish,tail,ripple,drops}=slot
  const span=Math.sqrt(8*height/9.81),u=age/span
  frame.visible=true
  frame.position.copy(zone.point)
  frame.rotation.y=zone.angle+(direction?pi:0)
  fish.visible=u>-.09&&u<1.09
  fish.position.set((u-.5)*run,4*height*u*(1-u),0)
  fish.rotation.set(.22*Math.sin(age*12),0,Math.atan2(4*height*(1-2*u),run),'ZXY')
  tail.rotation.y=.56*Math.sin(age*16)
  const landing=age>span-.09
  const w=landing?age-span+.09:age
  ripple.visible=w>=0&&w<1.06
  drops.visible=w>=0&&w<.77
  if(!ripple.visible)return
  const x=run*(landing?.5:-.5),r=.52+3.02*w
  ripple.position.set(x,.047,0)
  ripple.scale.setScalar(r)
  ripple.material.opacity=1-T.MathUtils.smoothstep(w,.57,1.06)
  if(!drops.visible)return
  drops.count=light?5:10
  for(let n=0;n<drops.count;n++){
   const a=n*2.4,v=.72+noise(n)*.55,q=.18+3.23*w*v
   drop.position.set(x+q*Math.cos(a),w*(9.8*v-15.9*w),q*Math.sin(a))
   drop.scale.set(.18,.43,.18).multiplyScalar(1-w*.9)
   drop.rotation.z=-.57*Math.cos(a)
   drop.updateMatrix()
   drops.setMatrixAt(n,drop.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }

 // All cameras share one random phase for the session. Each pool then
 // varies its own launch time, angle and height using only the game clock.
 const zones=[]
 for(let n=0;n<Math.floor(length/67);n++){
  const d=67*n+54+(n?13*(noise(n)-.5):0)
  if(courseFeature(d,25)||crossing(d,24)||scenicClear(d)||sights.some(v=>!v.inland&&!v.exhibit&&Math.abs(v.d-d)<38))continue
  const edge=Math.max(waterEdge(d-9),waterEdge(d),waterEdge(d+9))
  const anchor=new T.Object3D(),angle=overLake(anchor,d,edge+9.1,waterY)-.65
  zones.push({d,angle,point:anchor.position,period:5.35+2.58*noise(n+18),phase:sessionPhase+(n?noise(n+7):.02)})
 }
 return function(s,time){
  const feature=courseFeature(wrap(s))
  root.visible=!feature||feature.id==='park'
  if(!root.visible)return
  const light=mobilePlay||splitActive||reduce
  flight(s,reduce?0:time,light)
  for(const obj of jumps)obj.frame.visible=false
  if(reduce)return
  let count=0
  for(const zone of zones){
   const range=wrap(zone.d-s)
   if(range<2||range>(light?101:152))continue
   // Start below the surface so the nose breaks through before the belly.
   const clock=time/zone.period+zone.phase,cycle=Math.floor(clock+.2/zone.period)
   const age=(clock-cycle)*zone.period
   const key=zone.d+cycle*37.3
   const height=4.81+1.72*noise(key),run=8+1.8*noise(key+1)
   if(age>Math.sqrt(8*height/9.81)+1.06)continue
   if(!jumps[count])jumps[count]=jumper()
   leap(jumps[count++],zone,age,height,run,noise(key+11)>.5,light)
  }
 }
}
export function lakeLifeFrame(s,time){
 if(!lakeLife)lakeLife=makeLakeLife()
 lakeLife(s,time)
}
