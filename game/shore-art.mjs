// These miniatures follow the order of the lakeshore, not real-world
// distances. Background and gameplay share one set of station coordinates.
const lakeViews=[
 [0,313,'marsh','滨湖国家森林公园'],[0,936,'cafe','西胡村 · 湖景咖啡'],
 [1,298,'ridge','四顶山'],[1,396,'cafes','小洱海 · 湖岸咖啡街'],
 [6,358,'peak','银屏山'],[8,350,'reeds','马尾河湿地公园']
].map(([i,p,type,name])=>({d:stops[i]+p,type,name}))
const junctions=shoreRoutes(stops)
const droneLanes=droneSpots(stops,junctions)
function shoreHere(s,pad=0){
 return junctions.find(f=>s>=f.start-pad&&s<=f.end+pad&&(!onTrip||!f.height))
}
export function scenicClear(s){
 return lakeViews.some(v=>v.type==='cafes'?Math.abs(s-v.d)<82:s>v.d-68&&s<v.d+34)
}
export function byLake(s){
 const v=lakeViews.find(v=>v.type==='cafes'?s>v.d-78&&s<v.d+66:s>v.d-68&&s<v.d+17)
 if(v)return v.name
 return shoreHere(s)?.name??crossing(s,33)?.name
}
function shoreAt(f,d,x=0,h=0){
 if(!f)return at(d,x,h)
 const pos=shorePose(f,d)
 return at(d,x+pos.x,h+pos.y)
}
function shoreAngle(f,d){
 if(!f)return yaw(d)
 const tangent=shoreAt(f,d-1).sub(shoreAt(f,d+1))
 return Math.atan2(tangent.x,tangent.z)
}
function placeShore(model,f,d,x=0,h=0){
 model.position.copy(shoreAt(f,d,x,h))
 model.rotation.y=shoreAngle(f,d)
 return model
}

function jettyDeck(p,f){
 // Variable cross section follows the same sampled curve as the kart.
 // At the junction, the pale centre lines fan out from the right lane.
 const points=[],tints=[],ambers=0xffb629
 function face(a,b,c,d,col){
  const color=new T.Color(col)
  for(const v of [a,b,c,b,d,c]){points.push(v.x,v.y,v.z);tints.push(color.r,color.g,color.b)}
 }
 const fly=!!f.height
 function cross(d){
  const pose=shorePose(f,d),q=Math.min(d-f.start,f.end-d)
  const half=6.12
  const edge=Math.max(-half,Math.max(1.85,6.1*shoreEase(q/18))-pose.x)
  const y=pose.y+.048
  const pt=(x,h=0)=>at(d,pose.x+x,y+h)
  return [pt(edge,-.42),pt(edge),pt(edge+.21),pt(edge+.4),pt(5.72),pt(5.91),pt(half),pt(half,-.42)]
 }
 const launch=f.span*(f.stage===0 ? .305 : .284)
 const panels=Math.ceil(f.span/.68)
 for(let j=0;j<panels;j++){
  const d=f.start+f.span*j/panels,next=f.start+f.span*(j+1)/panels
  if(fly&&Math.min(d-f.start,f.end-next)>launch)continue
  const a=cross(d),b=cross(next)
  const color=fly?(j%4===0?0x167da9:0x136599):[0xcf9758,0xd39f68,0xd8a66f,0xd69c65,0xdba76e][j%5]
  const strip=[navy,j%8<4?white:ambers,navy,color,navy,j%8<4?white:ambers,navy]
  for(let k=0;k<7;k++)face(a[k],b[k],a[k+1],b[k+1],strip[k])
  if(!fly&&j%2===0){
   const c=cross(d+.024)
   face(a[3],c[3],a[4],c[4],0x92562d)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 p.add(new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86})))
 // Pilings and rails are outside the driving envelope, including the
 // inner edge where the two paths are still physically joined.
 for(let i=5;i<f.span-4;i+=4){
  const d=f.start+i,pos=shorePose(f,d)
  if(fly&&Math.min(i,f.span-i)>launch)continue
  for(const x of [-6.49,6.49]){
   if(pos.x+x<7.85)continue
   const pole=at(d,pos.x+x,pos.y)
   cylinder(p,fly?navy:wood,pole.x,(pole.y-.4)/2,pole.z,.16,pole.y+2.18)
   cylinder(p,fly?orange:gold,pole.x,pole.y+.93,pole.z,.195,.18)
   const next=d+4,v=shorePose(f,next)
   if(next>f.end-4||v.x+x<7.85||fly&&Math.min(next-f.start,f.end-next)>launch)continue
   const pt=at(next,v.x+x,v.y)
   for(const level of [.38,.83])rod(p,level>.5?white:0x99725c,[pole.x,pole.y+level,pole.z],[pt.x,pt.y+level,pt.z],level>.5?.079:.044)
  }
 }
 // Point into the right lane on entry, then back along the shared lane
 // on exit. The chevrons follow the curved deck even on steep banks.
 for(const exit of [false,true])for(const i of [-18,-12,-6,6,12,18,24]){
  const d=(exit?f.end:f.start)+i
  const onDeck=d>f.start&&d<f.end
  const stripe=placeShore(group(p),f,d,3.55,onDeck?.145:.07)
  const ink=paint(exit?0x52ffe5:i<0?0xffb920:white,false)
  for(const side of [-1,1])box(stripe,ink,side*.59,0,0,1.54,.022,.32).rotation.y=side*-.6
 }
}
const routeArts=[]
export function buildShore(){
 function onBank(parent,d){
  const o=locate(group(parent),d)
  if(courseFeature(d)===metroRun)o.position.y=baseAltitude(d)
  return o
 }
 for(const v of lakeViews){
  const p=group(world)
  if(v.type==='cafes')lakeCafes(p,v.d)
  else lakeAttraction(v.type,group(onBank(p,v.d),-vergeShift))
  // A low woodland backdrop frames the glades. Leave the opening on the
  // near bank clear for riders; the paths and benches run parallel to it.
  if(v.type==='cafe'||v.type==='marsh'||v.type==='reeds'){
   for(let i=-11;i<=11;i++){
    const tall=10+Math.cos(i*5.4)*2.14,base=onBank(p,v.d+i*4.6).translateX(-45-5.7*Math.cos(i*3.4))
    mesh(base,hill,0x5c994c,0,.01,0,11,2.25,8)
    for(const angle of [.37,1.82])mesh(base,plane,trees,0,tall*.62,0,tall*1.2,tall*1.38,1).rotation.y=angle
   }
   for(let i=0;i<42;i++){
    const b=onBank(p,v.d-42+i*2).translateX(-8.16-vergeShift)
    box(b,0xb67944,0,.012,0,1.55,.055,2.03)
    box(b,0xffdfb5,.32,.055,0,.055,.022,1.99)
    if(i<10||i>30){
     for(let j=0;j<4;j++){
      mesh(b,gem,i%3===1?0x4e8536:0x6e9932,-2-j*.87,.34,j*.38,.91,.51,.96)
      for(let l=0;l<3;l++)mesh(b,gem,[0xffad56,0xffebe4,0xf76e44][(j+l)%3],-1.68-j*.88,.85,j*.34-.44*l,.16,.11,.165)
     }
     if(i%5===2&&i!==7){
      cylinder(b,wood,-3,1.98,0,.17,3.96)
      mesh(b,hill,0x629235,-3,4.3,0,2.36,2.94,2.52)
      mesh(b,hill,0x84ad3a,-2.6,5.23,.25,1.8,2.41,1.92)
     }
    }
   }
  }
  if(v.type!=='cafes')plaque(onBank(p,v.d-23),v.name,-10.45-vergeShift,0)
  batch(p);p.visible=false;sights.push({p,d:v.d})
 }
 for(const f of junctions){
  const root=group(world),race=group(root),roadside=group(root)
  jettyDeck(roadside,f)
  const board=locate(group(race),f.start-13,10.93)
  board.rotation.y-=.52
  for(const j of [-1,1])box(board,navy,2*j,1.79,0,.14,3.58,.17)
  box(board,white,0,3.41,0,6.4,2.02,.18)
  mesh(board,plane,label(f.name+'  ↗',f.height?'#0053bf':'#006559','#ffffff',72),0,3.41,.12,6.14,1.79,1)
  batch(roadside);batch(race)
  if(!f.height)for(const part of roadside.children)if(part.material.vertexColors)part.receiveShadow=true
  const pickup=f.height?locate(makeWingPickup(race),f.start,3.55,1.65):null
  const rings=f.rings.map(({d,x})=>{
   const obj=placeShore(group(race),f,d,x,f.height?2.58:2.02)
   const radius=f.height?3.42:2.46
   ring(obj,paint(0xe57607,false),0,0,0,radius,.21)
   ring(obj,paint(0xffdd36,false),0,0,.107,radius,.163)
   ring(obj,paint(0xfff5c4,false),0,0,.165,radius-.07,.061)
   for(let j=0;j<8;j++){
    const a=j*pi/4
    mesh(obj,gem,paint(white,false),Math.cos(a)*radius,Math.sin(a)*radius,.28,.12,.12,.12)
   }
   return obj
  })
  const garden=f.height?null:makePierGarden(root,f)
  root.visible=false;routeArts.push({root,f,race,pickup,rings,garden})
 }
}
export function showShore(s,driver=state){
 for(const {root,f,race,pickup,rings,garden} of routeArts){
  root.visible=(onTrip?!f.height:state.running)&&s>f.start-229&&s<f.end+123
  if(!root.visible)continue
  race.visible=!onTrip
  if(garden)showFishing(garden,s,driver)
  if(onTrip)continue
  if(pickup){
   pickup.visible=s<f.start-(driver.cockpit?3.4:0)
   pickup.position.y=altitude(f.start)+1.65+(reduce?0:.11*Math.sin(state.time*4))
  }
  for(const [i,o] of rings.entries())o.visible=s<f.rings[i].d-(driver.cockpit?1:0)
 }
}
export function pilotShore(model,c,bot=false){
 const f=c.detour,kit=model.userData
 if(!f?.height&&kit.parafoil)kit.parafoil.visible=false
 if(kit.groundShadows)for(const patch of kit.groundShadows)patch.visible=true
 if(!f)return
 const pose=shorePose(f,c.s)
 placeShore(model,f,c.s,c.x,.06)
 if(f.height){
  const wing=kit.parafoil??=makeCanopy(model,bot)
  if(!kit.groundShadows){
   kit.groundShadows=[]
   model.traverse(o=>{if(o.material===shadow)kit.groundShadows.push(o)})
  }
  if(pose.y>1)for(const patch of kit.groundShadows)patch.visible=false
  poseCanopy(wing,bot||!c.cockpit?pose.wing:0,c.steer,state.time)
  if(!reduce){
   const rise=shorePose(f,c.s+1).y-shorePose(f,c.s-1).y
   model.rotation.x=incline(c.s)+clamp(rise*.31,-.16,.15)
   model.rotation.z=-c.steer*pose.wing*.14
  }
 }
}
