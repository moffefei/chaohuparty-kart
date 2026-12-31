export const $=id=>document.getElementById(id),pi=Math.PI,TAU=pi*2,clamp=T.MathUtils.clamp
const canvas=$('view'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const blue=0x0062ff,navy=0x102044,orange=0xff7900,white=0xfffefa,black=0x192236,gold=0xffc21e
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const scale=4,road=new T.CatmullRomCurve3(map.centerline.map(([x,z])=>V(x*scale,0,z*scale)),true)
road.arcLengthDivisions=6400
// Keep rigid scenery outside the full asphalt + kerb, including both sides of a bend.
const kerb=7.05,clearEdge=roadOffset(kerb)+.25
// Roadside groups are modelled in metres. Move them out by the added half-width.
const vergeShift=roadOffset(kerb)-kerb
const length=road.getLength(), wrap=s=>(s%length+length)%length
const stops=map.gates.map(g=>length*g.fraction).concat(length)
function at(d,x=0,h=0) {
  const f=wrap(d)/length,p=road.getPointAt(f),t=road.getTangentAt(f)
  const lateral=roadOffset(x)
  p.x-=t.z*lateral;p.z+=t.x*lateral;p.y=altitude(d)+h
  return p
}
const yaw=d=>{const t=road.getTangentAt(wrap(d)/length);return Math.atan2(-t.x,-t.z)}
const world=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.07,950)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),gem=new T.DodecahedronGeometry(),pipe=new T.CylinderGeometry(1,1,1,24)
const plane=new T.PlaneGeometry()
const mats=new Map()
function paint(c,lit=true){
 if(c?.isMaterial)return c
 const k=String(c)+lit
 if(!mats.has(k))mats.set(k,lit?new T.MeshStandardMaterial({color:c,roughness:.72}):new T.MeshBasicMaterial({color:c}))
 return mats.get(k)
}
function set(parent,obj,x,y,z){obj.position.set(x,y,z);parent.add(obj);return obj}
function group(parent,x=0,y=0,z=0){return set(parent,new T.Group(),x,y,z)}
function mesh(p,g,m,x,y,z,w,h,d){
 const a=set(p,new T.Mesh(g,paint(m)),x,y,z);a.scale.set(w,h,d);return a
}
const box=(p,m,...a)=>mesh(p,cube,m,...a),orb=(p,m,...a)=>mesh(p,ball,m,...a)
function cylinder(p,m,x,y,z,r,h,axis='y'){
 const a=mesh(p,pipe,m,x,y,z,r,h,r)
 if(axis==='x')a.rotation.z=pi/2
 if(axis==='z')a.rotation.x=pi/2
 return a
}
export function rod(p,c,a,b,r){
 const u=V(...a),v=V(...b),m=u.clone().lerp(v,.5)
 const z=cylinder(p,c,m.x,m.y,m.z,r,u.distanceTo(v))
 z.quaternion.setFromUnitVectors(V(0,1,0),u.sub(v).normalize());return z
}
function locate(p,d,x=0,h=0){p.position.copy(at(d,x,h));p.rotation.y=yaw(d);return p}
function texture(fn,w=512,h=128,alpha=false){
 const cn=document.createElement('canvas');cn.width=w;cn.height=h;fn(cn.getContext('2d'),w,h)
 const tx=new T.CanvasTexture(cn);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 return new T.MeshBasicMaterial({map:tx,transparent:alpha,depthWrite:!alpha})
}
function label(str,bg,fg,size=76){
 return texture((c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.textBaseline='middle';c.textAlign='center';c.fillStyle=fg;c.font='italic 900 '+size+'px Arial, sans-serif';c.fillText(str,w/2,h/2+4,w-34)})
}
const shadow=texture((c,w)=>{const g=c.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'#071c38a0');g.addColorStop(.64,'#0c244650');g.addColorStop(1,'#11244800');c.fillStyle=g;c.fillRect(0,0,w,w)},128,128,true)
function shade(p,x,y,z,w,d){mesh(p,plane,shadow,x,y,z,w,d,1).rotation.x=-pi/2}
const bodyPaint=new T.MeshStandardMaterial({color:blue,metalness:.14,roughness:.29})
const metal=new T.MeshStandardMaterial({color:0xabb9cd,metalness:.25,roughness:.36})
export let logo,mark
let sun,trees,skyTex,renderer,sky,kart,caseMat
const wheels=[],items=[],chunks=[],flags=[]
const trackSections=map.gates.map(g=>label(String(g.episode).padStart(2,'0')+'   '+g.name,'#0062ff','#fff',65))
let seed=302
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function batch(p){
 const groups=new Map()
 p.updateMatrixWorld(true)
 p.traverse(o=>{if(o.isMesh){const key=o.geometry.uuid+o.material.uuid
 if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o)}})
 p.clear()
 for(const list of groups.values()){
  const m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  list.forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));m.castShadow=m.material.isMeshStandardMaterial||m.material===trees;p.add(m)
 }
}
function landscape(){
 world.background=new T.Color(0x9fdaff);world.fog=new T.FogExp2(0xc2e5ff,.0054)
 const hemi=new T.HemisphereLight(0xfff6ec,0x9bacd3,1.35)
 world.add(hemi)
 sun=new T.DirectionalLight(0xffe6c3,2.33)
 sun.castShadow=true
 const sz=innerWidth<800?1024:2048
 sun.shadow.mapSize.set(sz,sz)
 Object.assign(sun.shadow.camera,{left:-34,right:34,bottom:-34,top:34,near:1,far:146})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.04;sun.shadow.bias=-.00024;sun.shadow.radius=2.2
 world.add(sun,sun.target)
 renderer.shadowMap.enabled=!mobilePlay
 renderer.shadowMap.type=T.PCFShadowMap
 sky=group(world)
 // Close the sky above the old panorama. The horizon stays fixed, even
 // with the wider cockpit lens looking up a lift hill on a tall display.
 const cylinderSky=new T.CylinderGeometry(460,460,543,128,30,true)
 const {position:rim,uv:skyUV}=cylinderSky.attributes
 for(let i=0;i<rim.count;i++){
  const v=skyUV.getY(i)
  if(v<=.9)continue
  const a=(v-.9)*5*pi,r=Math.cos(a)
  rim.setXYZ(i,rim.getX(i)*r,543*.4+195*Math.sin(a),rim.getZ(i)*r)
 }
 cylinderSky.scale(-1,1,1)
 const clouds=new T.MeshBasicMaterial({map:skyTex,fog:false})
 clouds.onBeforeCompile=lightSky
 set(sky,new T.Mesh(cylinderSky,clouds),0,151,0)
 createSkyline()
 const water=lakeMaterial()
 const lake=mesh(world,courseWater(),water,0,-.48,0,1,1,1);lake.rotation.x=-pi/2
 const strips=[[-kerb,-6.2,.01,0xe1eafa],[-6.2,6.2,0,0x68758a],[6.2,kerb,.01,0xe1eafa]]
 for(const side of [-1,1])strips.push([side*5.81,side*5.94,.026,0xffffff])
 const steps=Math.ceil(length/2),verts=[],colors=[],uv=[],marks=[]
 for(let i=0;i<steps;i++){
  const a=i*length/steps,b=(i+1)*length/steps
  marks.push(verts.length/3)
  const row=strips.slice()
  if(i%2===0)row.push([-kerb,-6.2,.025,blue],[6.2,kerb,.025,blue])
  if(i%4===0)row.push([-1.84,-1.72,.024,0xcbdaef],[1.72,1.84,.024,0xcbdaef])
  featurePaving((a+b)/2,row)
  for(const [l,r,y,col] of row){
   const z=[at(a,l,y),at(b,l,y),at(a,r,y),at(b,r,y)],c=new T.Color(col)
   for(const j of [0,1,2,1,3,2]){
    verts.push(z[j].x,z[j].y,z[j].z);colors.push(c.r,c.g,c.b)
    uv.push(roadOffset(j<2?l:r)*.15,(j%2?b:a)*.15)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const asphalt=texture((c,w,h)=>{
  const a=c.createImageData(w,h)
  for(let i=0;i<a.data.length;i+=4){
   const n=194+random()*61
   a.data.set([n,n,n,255],i)
  }
  c.putImageData(a,0,0)
 },512,512)
 asphalt.map.wrapS=asphalt.map.wrapT=T.RepeatWrapping
 asphalt.vertexColors=true;asphalt.side=T.DoubleSide
 createShoreLight(asphalt,water,hemi)
 const pavement=new T.Mesh(geo,asphalt)
 world.add(pavement);marks.push(verts.length/3);roadWindow(pavement,marks)
 raiseTerrain();roadworks(steps);buildRiverSpans();buildFeatureModels()
 const board=label('合肥  •  AI 2026','#0062ff','#ffffff',72)
 const post=(6.2+kerb)/2
 const bend=new T.CatmullRomCurve3([[-post,1],[-post,4.5],[-6.14,5.96],[-4.74,7.01],[0,7.36],[4.74,7.01],[6.14,5.96],[post,4.5],[post,1]].map(([x,y])=>V(roadOffset(x),y,0)))
 const archShell=new T.TubeGeometry(bend,80,.52,18)
 for(let n=0;n<10;n++){
  const arch=locate(group(world),stops[n]+23)
  arch.add(new T.Mesh(archShell,paint(orange)))
  for(const j of [-1,1]){
   round(arch,bodyPaint,roadOffset(post)*j,.66,0,1.15,1.32,1.56,.27)
   for(let i=0;i<3;i++)cylinder(arch,white,roadOffset(post)*j,1.9+i*.65,0,.535,.25)
   cylinder(arch,metal,roadOffset(4.75)*j,7.99,0,.047,2.3)
   orb(arch,gold,roadOffset(4.75)*j,9.17,0,.115,.115,.115)
   for(let i=0;i<6;i++)for(let l=0;l<3;l++)box(arch,(l+i)%2?white:black,j*(roadOffset(4.75)+.15+.32*i),8.21+l*.32,.13*Math.sin(i),.325,.325,.11)
  }
  round(arch,white,0,7.36,0,8.82,2.34,1.23,.45)
  round(arch,paint(blue,false),0,7.36,.38,8.54,2.08,.62,.28)
  mesh(arch,plane,n?trackSections[n]:board,0,7.36,.698,7.21,1.75,1)
  for(const j of [-1,1])for(let i=0;i<3;i++)orb(arch,paint(0xffee9b,false),j*(3.25+i*.26),7.36,.72,.081,.081,.052)
  arch.rotation.order="YXZ";arch.rotation.x=incline(stops[n]+23)
  startChecks(arch,2,.027,0)
  arch.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.castShadow=true})
  flags.push(arch)
 }
}
const blockSize=88, blocks=Math.ceil(length/blockSize)
function section(n){
 const seasonal=onTrip||!!evo
 const base=n*blockSize,area=stops.findIndex(d=>d>base)-1
 const p=group(world)
 seed=n*5903+1771
 backdrop(p,base,n,area)
 for(let i=0;i<22;i++){
  const d=base+i*4;if(d>=length)break
  const g=locate(group(p),d)
  if(inBridge(d)||courseFeature(d,5))continue
  const junction=shoreHere(d,11),view=scenicClear(d)
  const turnout=!onTrip&&blockade?.marks.some(mark=>Math.abs(d-(mark-17))<9)
  const nearSign=onTrip&&visits.some(v=>Math.abs(d-(v.d+2))<9)
  if(!junction&&i%4===0&&!nearSign&&!turnout){
   const marker=group(g,roadOffset(7.45),0,0)
   cylinder(marker,white,0,1.45,0,.043,2.9)
   box(marker,paint(i%8?blue:orange,false),.24,2.52,0,.49,.90,.04).rotation.y=-.57
  }
  if(!seasonal&&i%5===1){
   for(let j=0;j<4;j++)shade(g,-roadOffset(6.9)+random()*1.2,.039+j*.0001,random()*6,4+random()*5,3+random()*2)
  }
  if(!junction){
   box(g,0xfaf3dd,roadOffset(8),.36,0,.18,.72,.22)
   box(g,0xe6ecf1,roadOffset(8),.73,0,.16,.16,4.25)
   box(g,orange,roadOffset(8),.75,0,.2,.18,.28)
  }
  // Reserve sight lines to both possible sides of the marshal platform.
  if(seasonal&&!turnout&&!junction&&!view)plantAvenue(g,d,nearSign)
  if(!seasonal&&!view&&i%4===2){
   for(let a=0;a<7;a++){
    const x=-(clearEdge+1.13+random()*2.1),z=random()*5
    mesh(g,gem,0x63a23c,x,.32,z,.54,.43,.6)
    for(let b=0;b<3;b++)mesh(g,gem,[0xff87ad,0xffc547,0xffffff][(a+b+n)%3],x+random()*.55,.58+random()*.24,z+random()*.32,.135,.16,.145)
   }
  }
  const clearing=(roadside(d)[2]<21&&i%4!==1)||view||turnout||(onTrip&&d<48)||sights.some(a=>d>a.d-40&&d<a.d+69)
  if(!clearing&&i%3===1){
   const offset=random()*3,h=seasonal?8+random()*5:9+random()*9
   // Include the width of the crossed tree planes, not just their trunks.
   const j=-Math.max((seasonal?15:10)+vergeShift+offset,clearEdge+h*.34)
   mesh(g,plane,trees,j,h*.485,0,h*.68,h,1).rotation.y=.47
   mesh(g,plane,trees,j,h*.485,0,h*.68,h,1).rotation.y=1.85
   mesh(g,plane,trees,j-7,h*.41,3,h*.71,h*.87,1).rotation.y=1.1
   mesh(g,plane,trees,j-21,h*.66,1,h*1.3,h*1.4,1).rotation.y=1.36
   shade(g,j+2,.037,0,9,7)
  }
  if(!seasonal&&!clearing&&i%2===0){
   const x=-(clearEdge+1.58+random()*3)
   mesh(g,hill,i%6===0?0x477f3b:0x78a734,x,.45,0,1.58,.9,2.8)
   for(let j=0;j<7;j++)mesh(g,gem,j%2?0xffd89a:0xffb6d1,x+.95,.88+random()*.38,random()*3,.18,.16,.18)
  }
  if(!junction&&!view&&i===6&&n%3===0&&!crossing(d,37)){
   const b=group(g,shoreline(d)+12+random()*26,-.58-g.position.y,0)
   orb(b,white,0,0,0,1,.6,3)
   cylinder(b,navy,0,3,0,.055,6)
   const sail=new T.BufferGeometry()
   sail.setAttribute('position',new T.Float32BufferAttribute([0,.65,0,0,6,0,0,.65,3],3))
   const m=paint(0xfffcdb,false);m.side=T.DoubleSide
   b.add(new T.Mesh(sail,m));b.rotation.y=random()*1.4
  }
  if(!seasonal&&!junction)for(let j=0;j<5;j++)mesh(g,gem,j%2?0x91b647:0x5da434,8.5+vergeShift+random()*2,.05,random()*4,.2,random()*.48+.1,.25)
 }
 if(!onTrip&&!courseFeature(base+36,14)&&!shoreHere(base+36,64)&&!scenicClear(base+36)&&!inBridge(base+36)&&n%2===1&&!sights.some(a=>Math.abs(a.d-base-36)<46))putSign(p,base+36,n%4===1?9.6:-9.6,n%5===0?sponsor:plates[ads[Math.floor(n/2)%ads.length][0]])
 batch(p);return p
}
function refreshSections(s,centres=[Math.floor(s/blockSize)]){
 const route=onTrip?null:blockade?.marks
 for(const chunk of chunks){
  if(centres.every(i=>Math.abs(chunk.n-i)>4)||chunk.route!==route||chunk.seasonal!==(onTrip||!!evo)){
   world.remove(chunk.p);chunk.p.traverse(o=>{if(o.isInstancedMesh){o.dispose();if(o.geometry.attributes.position.count===3)o.geometry.dispose()}});chunk.removed=true
  }
 }
 for(let j=chunks.length-1;j>=0;j--)if(chunks[j].removed)chunks.splice(j,1)
 for(const i of centres)for(let n=i-(onTrip?3:1);n<=i+3;n++)if(!chunks.some(c=>c.n===n))chunks.push({n,route,seasonal:onTrip||!!evo,p:section((n+blocks)%blocks)})
 showFlags(s)
}
function showFlags(s){
 flags.forEach((g,i)=>g.visible=!onTrip&&Math.min(wrap(stops[i]+23-s),wrap(s-stops[i]-23))<300)
}
function pickup(type){
 const root=group(world),g=type==='drone'?makeDronePickup(root):group(root)
 if(type==='drone'){
  shade(root,0,.045,0,3,2.25)
  return root
 }
 if(['bomb','monster','shield'].includes(type))tokenPickup(g,type)
 else if(type==='coin'){
  cylinder(g,0xff9c00,0,0,0,.47,.14,'z')
  for(const side of [-1,1]){
   cylinder(g,paint(gold,false),0,0,.09*side,.40,.045,'z')
   box(g,0xfff4ba,0,0,.12*side,.14,.54,.045)
  }
 }else if(type==='chip'){
  box(g,bodyPaint,0,0,0,1.35,1.35,.55)
  for(let j=-1;j<=1;j++)for(const k of [-1,1]){
   box(g,metal,k*.76,j*.42,0,.19,.19,.3)
   box(g,metal,j*.42,k*.76,0,.19,.19,.3)
  }
  box(g,white,0,0,.295,1.15,1.15,.04)
  root.userData.badge=mesh(g,plane,mark,0,0,.323,.98,.98,1)
 }else if(type==='block'){
  round(g,navy,0,0,0,2.12,1.04,.79,.17)
  mesh(g,plane,scenicLabel('429 限流','#a82715'),0,0,.41,1.94,.51,1)
  for(let j of [-1,1]){
   box(g,orange,0,j*.39,.389,1.8,.11,.035)
   orb(g,paint(0xffdf52,false),j*.71,.56,0,.13,.13,.13)
  }
 }else{
  if(type==='soft')orb(g,orange,0,0,0,.84,.66,.59)
  else box(g,0xf69c36,0,0,0,1.35,1.27,1.18)
  box(g,white,0,0,0,.27,1.3,1.2)
  mesh(g,plane,caseMat,0,0,.61,1.08,.54,1)
 }
 shade(root,0,.045,0,1.86,1.25)
 return root
}
const pool={}
export function prepare(){
 for(const a of items){a.obj.visible=false;pool[a.type].push(a.obj)}
 items.length=0
 function put(type,d,x,span){
  // Allow both neighbouring lanes to be used as escape routes.
  if((type==='monster'||type==='block')&&blockade?.marks.some(s=>d>s-56&&d<s+6))return
  pool[type]??=[]
  const obj=pool[type].pop()||pickup(type)
  if(type==='chip')obj.userData.badge.material=badges[chipKeys[state.stage]]
  locate(obj,d,x);obj.visible=false
  const item={type,d,x,obj,home:x,used:false}
  if(type==='drone')item.span=span
  items.push(item)
 }
 const base=stops[state.stage],len=stops[state.stage+1]-base
 const drone=droneLanes[state.stage]
 put('drone',drone.d,drone.x,drone.span)
 if(evo){
  // The ring is always at the end of the section. Choose its line or chase gold.
  for(const [i,g] of evo.gates.entries()){
   const other=lanes.filter(x=>x!==g.x)
   const bank=i<3||i%3===0?g.x:other[i%2]
   for(let j=0;j<5;j++)put('coin',g.d-36+j*5,bank)
   if(i>0){
    put(i%3===0?'shield':'bomb',g.d-55,other[1-i%2])
    put(i===1||i===4||i===9?'block':'monster',g.d-41,bank===g.x?other[0]:g.x)
   }
  }
  items.sort((a,b)=>a.d-b.d)
  preparePads(base,base+len,items,evo?.gates,blockade?.marks)
  placeFair(base,base+len)
  return
 }
 const cycle=[0,-3.55,3.55,0,3.55,-3.55]
 const total=Math.floor(len/92)
 for(let i=0;i<total;i++){
  let d=base+34+i*92,x=cycle[(i+state.stage)%6]
  for(let j=0;j<5;j++)put('coin',d+j*6,x)
  if(i===0||i===Math.floor(total*.55))put('chip',d+46,x)
  else if(i%2===1)put('block',d+44,x===0?-3.55:0)
  if(d+72<base+len){
   put('bomb',d+29,cycle[(i+state.stage+1)%6])
   put(i%3===1?'shield':'monster',d+68,cycle[(i+state.stage+2)%6])
  }
 }
 for(let i=0;i<3;i++){
  const d=base+len*[.24,.51,.81][i],x=state.stage===0&&i===2?-3.55:[-3.55,3.55,0][(state.stage+i)%3]
  for(const a of items)if(a.type!=='drone'&&Math.abs(a.d-d)<26){a.used=true;a.obj.visible=false}
  put(i===2?'soft':'box',d,x)
 }
 items.sort((a,b)=>a.d-b.d)
 preparePads(base,base+len,items,evo?.gates,blockade?.marks)
 if(!splitActive)placeFair(base,base+len)
}
let block=-1
function draw(){
 if(splitActive){drawSplit();return}
 if(onTrip){paintTrip();return}
 renderRaceView(state)
}
function renderRaceView(driver,shared=false){
 const {s,x,time,steer}=driver
 const cockpit=driver.cockpit&&!driver.drone
 const rear=shared?Math.min(...cars.map(c=>c.s)):s
 paintPads(rear,time,state.running&&!state.done)
 if(evo){
  const gates=evo.gates
  const m=1.31+11*(s-gates[0].d)/(gates.at(-1).d-gates[0].d)
  lightLakeside(clamp(m,1,12.8),Math.max(0,time))
 }
 if(!splitActive&&(Math.floor(s/blockSize)!==block||chunks[0]?.route!==blockade?.marks)){block=Math.floor(s/blockSize);refreshSections(s)}
 const path=driver.detour
 kart.position.copy(at(s,x));kart.rotation.set(incline(s),yaw(s),0,'YXZ')
 pilotShore(kart,driver)
 const hop=state.running&&!splitActive&&!driver.drone?fairHeight(kart,state,fair.flight):0
 kart.rotation.y-=steer*.13
 kart.rotation.z-=steer*.034
 carryKart(kart,driver,time)
 kart.userData.person.visible=!cockpit
 kart.userData.arm.visible=!splitActive&&state.power&&state.stage===0
 kart.userData.arm.rotation.z=reduce?0:.16*Math.sin(time*5)
 kart.userData.pose(steer)
 wheels.forEach(w=>w.rotation.x=-s/.43)
 const plume=jetProfile(driver,time,reduce)
 const surge=plume?.pull||0
 const ratio=camera.aspect
 const waterView=Math.max(featureMix(lakeRun,s,54),.72*featureMix(metroRun,s,32))
 const liftView=featureMix(parkRun,s,35)
 const offset=ratio<1?Math.min(1.9,(1-ratio)*3):0
 camera.near=.07
 camera.fov=(cockpit?74:55)+(ratio<1?10:0)+surge*5+waterView*9+liftView*6
 camera.updateProjectionMatrix()
 if(shared)framePack()
 else if(cockpit){
  // Centre the cockpit on the steering column even while turning.
  const narrow=clamp((.92-ratio)/.47,0,1)
  camera.position.set(0,1.91+narrow*.078,.181+narrow*.422).applyQuaternion(kart.quaternion).add(kart.position)
  camera.lookAt(V(0,-1.24+waterView*1.25+(path?.height?kart.rotation.x*16:incline(s)*16),-16).applyAxisAngle(V(0,1,0),kart.rotation.y).add(kart.position))
 }else{
  if(path){
   const pose=shorePose(path,s),up=pose.wing
   const dist=7.9+offset+up*(3.6+offset*.62)
   const angle=shoreAngle(path,s)
   const aim=V(0,1.13+offset*.12+up*.6,-10+up*5)
   const eye=V(0,4.65+offset*.22+up*(reduce?1.45:2.5),dist)
   const axis=V(0,1,0)
   camera.position.copy(eye.applyAxisAngle(axis,angle).add(kart.position))
   camera.lookAt(aim.applyAxisAngle(axis,angle).add(kart.position))
  }else{
   // Keep the car clear of the horizon on a crest and give the glass roof
   // space above it. Both camera anchors follow the actual surface.
   const crown=Math.max(0,altitude(s)-(altitude(s+10)+altitude(s-10))*.5)
   camera.position.copy(at(s-7.9-offset,x*.96,4.65+offset*.22+hop*.64-waterView*.45+liftView*(.6+crown)))
   const target=at(s+10,x*.96,1.13+offset*.12+hop*.55+waterView*1.4+liftView*.48)
   if(liftView>0||waterView>0){
    // On a concave ramp both anchors sit above the kart. Limit the upward
    // sightline so the rear tyres remain in frame, even in a quarter panel.
    const eye=camera.position,delta=kart.position.clone().sub(eye)
    const pitch=Math.atan2(delta.y+1,Math.hypot(delta.x,delta.z))
    const high=pitch+Math.atan(.42*Math.tan(camera.fov*pi/360))
    const limit=eye.y+Math.tan(high)*Math.hypot(target.x-eye.x,target.z-eye.z)
    target.y+=Math.min(0,limit-target.y)*Math.max(liftView,waterView)
   }
   camera.lookAt(target)
  }
 }
 // Keep the tips of long jets on-screen. Ease back along the sightline
 // as speed builds, with no lateral camera motion or cockpit displacement.
 if(!shared&&!cockpit&&state.running&&!driver.drone){
  const short=innerHeight<=520&&ratio>1.3
  const retreat=surge*(short?1.95:1.62)
  if(retreat)camera.position.addScaledVector(camera.getWorldDirection(V()),-retreat)
  if(short||ratio<1||surge){
   camera.projectionMatrix.elements[9]-=short?.208:ratio<1?.075:.044*surge
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
 }
 if(driver.drone&&!shared)frameDrone(driver,dronePose(driver.drone))
 if(!state.running)garageView()
 else if(!splitActive&&time<0&&!cockpit){
  const u=reduce?1:T.MathUtils.smootherstep(-time,.15,2.08)
  camera.position.lerp(at(s-24,0,24),u)
  const look=at(s+10,x*.96,1.13+offset*.12).lerp(at(s-3,0,0),u)
  camera.lookAt(look)
 }
 // In portrait, keep the throwing wing in frame without turning the
 // steering axis or following the bomb with the driver's eyes.
 const attack=blockade?.active
 if(attack&&!driver.drone&&ratio<.94&&!reduce&&!attack.result){
  const swing=T.MathUtils.smootherstep(attack.age,0,.38)*(1-T.MathUtils.smootherstep(attack.age,.75,1.17))
  camera.projectionMatrix.elements[8]+=swing*attack.side*.24
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 if(mobilePlay&&state.running&&!shared)frameLandscape(camera,kart.position,cockpit)
 showShore(rear,driver)
 driftArt(driver)
 blockadeArt(state.running&&!state.done&&!driver.drone?blockade:null)
 raceArt(rear,time,driver,shared);cityFrame(s)
 drawJets(driver,time,shared,plume)
 if(!splitActive){fairArt(s,time,state.running);evoArt(evo,s,time)}
 const anchor=shoreAt(path,s+(state.running?13:0))
 sun.target.position.copy(anchor)
 sun.position.copy(anchor).add(V(-37,52,28))
 if(!evo)waterLight.waveTime.value=reduce?0:time
 horizonFrame(s,evo,state.running)
 lakeLifeFrame(s,time)
 stageFeatureModels(s,time,shared)
 sky.position.copy(camera.position);renderCourse(s,!splitActive)
 for(const a of items){
  const l=a.d-rear, obj=a.obj
  obj.visible=state.running&&!a.used&&l<137&&l>-4&&(shared||driver.lastDrone!==a)&&(!splitActive||
    (shared?cars.some(c=>!c.finish&&c.s<a.d&&!c.picked.has(a)):!driver.picked.has(a)))
  if(!obj.visible)continue
  const g=obj.children[0]
  if(cockpit&&l<4.4&&Math.abs(a.x-x)<1.67){obj.visible=false;continue}
  if(a.type==='drone'){
   g.position.y=1.2
   poseDronePickup(g,time)
   continue
  }
  if(a.type==="monster")locate(obj,a.d,a.x)
  g.position.y=a.type==='block'?.54:1.18+(reduce?0:Math.sin(time*3+a.d)*.12)
  if(a.type==='coin'){
   const u=!splitActive&&!driver.drone&&fairPower(fair,'magnet',time)&&!path&&l<24?clamp(1-l/24,0,1)**2:0
   locate(obj,a.d,a.x+(x-a.x)*u)
   g.position.y+=u*(1-u)*4
  }
  if(!reduce&&a.type==='monster'){
   g.rotation.z=Math.sin(time*3.6+a.d)*.13
   g.position.y+=.18*Math.sin(time*6+a.d)
  }
  g.rotation.y=a.type==='coin'&&!reduce?time*2.6+a.d*.07:0
 }
 if(!shared){renderer.render(world,camera);return}
 // Compensate for the longer viewing distance when a wing and the main
 // road share a narrow screen. The next view keeps the course's own fog.
 const density=world.fog.density
 world.fog.density*=Math.min(1,45/sharedRig.d)
 kart.visible=!driver.finish
 try{renderer.render(world,camera)}
 finally{kart.visible=true;world.fog.density=density}
}
const mobilePlay=document.documentElement.hasAttribute('data-mobile')||location.pathname.endsWith('/mobile.html')||matchMedia('(any-pointer:coarse)').matches
const resolution=mobilePlay?mobileResolution():null
if(mobilePlay){
 document.documentElement.setAttribute('data-mobile','1')
 protectGameGestures($('game'))
}
function scenePixelRatio(w,h){
 if(mobilePlay)return mobilePixelRatio(w,h,devicePixelRatio,splitActive,resolution.level)
 return kart&&splitActive?Math.min(devicePixelRatio,1.4,Math.sqrt(1400000/(w*h))):Math.min(devicePixelRatio,1.75,Math.sqrt(2200000/(w*h)))
}
function adjustResolution(dt){
 if(!mobilePlay)return
 if(dt===0){
  resolution.restore()
 }else if(!resolution.sample(dt))return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(w&&h&&renderer&&!renderer.getContext().isContextLost()){
  const next=scenePixelRatio(w,h)
  if(renderer.getPixelRatio()!==next)renderer.setPixelRatio(next)
 }
}
export async function initScene(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 let width=0,height=0
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=scenePixelRatio(w,h)
  if(width===w&&height===h&&renderer.getPixelRatio()===ratio)return
  if(mobilePlay&&width&&(width>height)!==(w>h)){
   held.clear();clearPad()
  }
  width=w;height=h
  renderer.setDrawingBufferSize(w,h,ratio)
  camera.aspect=w/h;camera.updateProjectionMatrix()
  if(splitActive)fitSplitHud()
  if(ready)draw()
 }
 // Safari can finish rotation or change toolbar height after window.resize.
 // Observe the actual CSS box, including while scenery is still loading.
 if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas)
 window.addEventListener('resize',resize)
 window.addEventListener('pageshow',resize)
 window.visualViewport?.addEventListener('resize',resize)
 resize()
 const loader=new T.TextureLoader()
 const treeImg=await loader.loadAsync(assets.tree)
 treeImg.colorSpace=T.SRGBColorSpace
 trees=new T.MeshBasicMaterial({map:treeImg,side:T.DoubleSide,alphaTest:.53})
 skyTex=await loader.loadAsync(assets.lake)
 skyTex.colorSpace=T.SRGBColorSpace
 const panorama=document.createElement('canvas')
 panorama.width=512;panorama.height=256
 panorama.getContext('2d').drawImage(skyTex.image,0,0,512,256)
 const lightTex=new T.CanvasTexture(panorama)
 lightTex.colorSpace=T.SRGBColorSpace
 lightTex.mapping=T.EquirectangularReflectionMapping
 world.environment=lightTex;world.environmentIntensity=.43
 // Both the sky and its reflection blend the ends of the same panorama.
 skyTex.repeat.set(2,.78);skyTex.offset.set(.22,.172)
 ;[logo,mark]=await Promise.all([logoSrc,markSrc].map(async src=>{
  const tex=await loader.loadAsync(src);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return new T.MeshBasicMaterial({map:tex,transparent:true})
 }))

 caseMat=label('GO','#fff','#0062ff',99)
 await loadTeams();landscape();kart=vehicle();chooseLivery();fixtures();buildCity();buildShore()
 buildHefeiExhibits();buildHefeiDistricts()
 kart.traverse(o=>{
  if(o.isMesh&&o.material.isMeshStandardMaterial){
   o.castShadow=true;o.receiveShadow=true
  }
 })
 resize()
}
