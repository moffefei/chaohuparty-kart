export const chipKeys=['openclaw','deepseek','gemini','claude','jimeng','qwen','doubao','codex','kimi','minimax']
const badges={},plates={},adSigns=[],rivals=[],bursts=[]
let sponsor,bombSign,shieldSign,finishLine
export const cssColor=n=>'#'+n.toString(16).padStart(6,'0')
export async function loadTeams(){
 await Promise.all([...teams,...ads,['deepmind','Google DeepMind'],['bytedance','字节跳动']].map(async ([key,name])=>{
  const img=new Image()
  img.src=assets.icons[key]
  try{await img.decode()}catch{}
  const emblem=(c,x,y,size)=>{
   if(img.naturalWidth)c.drawImage(img,x,y,size,size)
   else {c.fillStyle='#0f172a';c.font='bold '+size+'px Arial';c.fillText(name[0],x,y+size)}
  }
  badges[key]=texture((c,w)=>emblem(c,5,5,w-10),256,256,true)
  plates[key]=texture((c,w,h)=>{
   c.fillStyle='white';c.fillRect(0,0,w,h)
   emblem(c,20,12,h-24);c.fillStyle='#0c2140';c.font='italic 900 76px Arial, sans-serif'
   c.textAlign='center';c.textBaseline='middle';c.fillText(name,318,69,324)
  })
 }))
 sponsor=texture((c,w,h)=>{
  c.fillStyle='white';c.fillRect(0,0,w,h)
  c.drawImage(logo.map.image,5,-28,422,181)
  c.fillStyle='#0062ff';for(let i=0;i<3;i++)for(let j=0;j<5;j++)if((i+j)%2===0)c.fillRect(436+i*22,9+j*22,22,22)
 })
 bombSign=label('TOKEN','#ff4631','#fff',99)
 shieldSign=label('SAFE','#00c5af','#092344',99)
}
export function chooseLivery(id=chosen){
 const [key,,color]=teams[id]
 const m=kart.userData
 m.lacquer.color.setHex(color)
 m.hood.color.setHex(color)
 m.decal.material=badges[key];m.frontLogo.material=badges[key];m.wheelLogo.material=badges[key]
 m.nose.material=plates[key];m.wing.material=plates[key]
 m.fin.color.setHex(color)
}
const tyreProfile=new T.LatheGeometry([[.267,-.357],[.41,-.356],[.47,-.325],[.5,-.25],[.5,-.14],[.477,-.136],[.477,-.105],[.5,-.1],[.5,.1],[.477,.107],[.477,.136],[.5,.14],[.5,.25],[.47,.325],[.41,.356],[.267,.357]].map(([r,a])=>new T.Vector2(r,a)),28)
function botBody(id){
 const [key,,color]=teams[id]
 const k=group(world),p=group(k),body=new T.MeshStandardMaterial({color,metalness:.28,roughness:.21})
 shade(p,0,.05,0,4.28,4.8)
 box(p,black,0,.38,0,1.95,.35,3.25)
 round(p,body,0,.512,0,2.04,.34,2.88,.15)
 for(let j=0;j<5;j++)box(p,metal,0,.42+j*.086,1.49,.56,.05,.16)
 box(p,white,0,.72,-1.35,1.01,.4,.68)
 box(p,body,0,.43,-1.6,2.52,.36,.42)
 for(const j of [-1,1]){
  round(p,body,j*1.03,.6,0,.64,.56,1.25,.21)
  mesh(p,plane,sponsor,j*1.355,.63,0,.95,.23,1).rotation.y=j*pi/2
  for(const z of [-1.09,1.04]){
   const tyre=mesh(p,tyreProfile,0x171d28,j*1.18,.5,z,1,1,1)
   tyre.rotation.z=pi/2
   cylinder(p,metal,j*1.53,.5,z,.27,.06,'x')
   cylinder(p,body,j*1.58,.5,z,.15,.05,'x')
  }
  cylinder(p,black,j*.55,.56,1.53,.21,.52,'z')
  cylinder(p,paint(orange,false),j*.55,.56,1.8,.146,.04,'z')
  for(let z of [-1.09,1.04]){
   for(let a=0;a<5;a++)box(p,white,j*1.564,.5,z,.025,.44,.053).rotation.x=pi*a/5
  }
  cylinder(p,metal,j*.55,.56,1.73,.238,.065,'z')
  cylinder(p,black,j*.55,.56,1.84,.098,.02,'z')
  rod(p,metal,[j*.49,.62,1.47],[j*.89,1.27,1.3],.05)
  box(p,black,j*.69,1.09,1.31,.09,.69,.1)
  box(p,body,j*1.15,1.46,1.26,.14,.64,.67)
  box(p,paint(0xff3035,false),j*.78,.87,1.51,.45,.12,.08)
  cylinder(p,body,j*.64,2,0,.163,.1,'x')
 }
 round(p,white,0,1.44,1.3,2.25,.53,.26)
 mesh(p,plane,plates[key],0,1.44,1.44,2.07,.515,1)
 round(p,white,0,1.11,0,1.22,.97,.87,.34)
 for(const j of [-1,1]){
  rod(p,body,[j*.36,1.47,.42],[j*.29,.92,.45],.065)
  orb(p,body,j*.22,2.04,0,.099,.623,.643)
  cylinder(p,metal,j*.664,2,0,.11,.043,'x')
  rod(p,orange,[j*.67,.6,1.55],[j*.82,1.22,1.36],.075)
 }

 orb(p,white,0,2.05,0,.645,.636,.65)
 orb(p,navy,0,2.055,-.22,.65,.375,.53)
 mesh(p,plane,badges[key],0,2.1,.658,.66,.66,1)
 batch(p)
 k.scale.setScalar(.91)
 const nameplate=mesh(k,plane,plates[key],0,3.43,0,3.27,.82,1)
 k.userData={nameplate,guard:guard(k),...steeringGear(k,body,false)}
 return k
}
function guard(root){
 return mesh(root,ball,new T.MeshBasicMaterial({color:0x30ffe4,transparent:true,opacity:.27,depthWrite:false}),0,1.1,0,2.02,1.88,2.26)
}
export function gridMarks(field,player){
 const p=group(world)
 for(const car of field){
  const m=locate(group(p),car.s,car.x)
  m.rotation.order="YXZ";m.rotation.x=incline(car.s)
  if(splitActive||car===player){
   for(const j of [-1,1])box(m,paint(gold,false),j*1.59,.067,0,.105,.038,4.56)
   box(m,paint(gold,false),0,.066,2.25,3.23,.02,.13)
  }
  for(const j of [-1,1])box(m,white,j*1.57,.044,-1.47,.09,.02,1.1)
  box(m,splitActive||car===player?gold:white,0,.044,-2.01,3.23,.02,.13)
 }
 batch(p)
 return p
}
function putSign(root,d,x,mat){
 const p=locate(group(root),d,x)
 p.rotation.y+=x>0?-.84:.84
 for(const a of [-1,1])box(p,black,a*1.8,1.25,0,.16,2.5,.18)
 box(p,navy,0,2.65,0,5.81,1.73,.18)
 mesh(p,plane,mat,0,2.65,.104,5.56,1.41,1)
}
// Preserve square chequers and the original gap to the road edges.
function startChecks(root,rows,y,z){
 const across=Math.round(roadOffset(12)/.5)
 for(let j=0;j<rows;j++)for(let i=0;i<across;i++){
  box(root,paint((i+j)%2?white:navy,false),(i+.5-across/2)*.5,y,z+j*.5,.5,.015,.5)
 }
}
export function fixtures(){
 for(let i=0;i<teams.length;i++)rivals.push(botBody(i))
 kart.userData.guard=guard(kart)
 for(const [i,d] of stops.slice(0,-1).entries()){
  const p=group(world)
  putSign(p,d+16,9.4,sponsor)
  putSign(p,d+54,-9.6,plates[ads[i%ads.length][0]])
  if(!crossing(d+197,12)&&!shoreHere(d+197,52))putSign(p,d+197,9.3,plates[teams[i][0]])
  batch(p);adSigns.push({p,d})
 }
 finishLine=group(world)
 startChecks(finishLine,3,.049,-.5)
 const post=roadOffset(6.5)
 for(const j of [-1,1])box(finishLine,blue,j*post,2.75,0,.34,5.5,.34)
 box(finishLine,blue,0,5.5,-.18,post*2+.34,.38,.32)
 mesh(finishLine,plane,label('FINISH','#0062ff','white',114),0,5.6,0,7.7,1.72,1)
}
function bombModel(root){
 const p=group(root)
 orb(p,0x242643,0,0,0,.7,.7,.7)
 cylinder(p,0xf0552b,0,.68,0,.235,.26)
 rod(p,0xfeb121,[0,.73,0],[.26,1.06,0],.057)
 orb(p,paint(0xffe740,false),.26,1.06,0,.155,.155,.155)
 ring(p,paint(0xff5d28,false),0,.02,0,.68,.046).rotation.x=pi/2
 mesh(p,plane,bombSign,0,0,.717,1.34,.39,1)
 return p
}
function monster(root){
 const p=group(root)
 orb(p,0x7325c7,0,0,0,1.1,.76,.72)
 for(const side of [-1,1]){
  const h=side
  mesh(p,new T.ConeGeometry(.31,.81,8),0xff7655,.75*h,.65,0,1,1,1).rotation.z=-h*.52
  orb(p,white,.39*h,.16,.63,.315,.272,.145)
  orb(p,navy,.32*h,.15,.77,.116,.14,.052)
  box(p,0x341058,.39*h,.425,.741,.62,.112,.12).rotation.z=h*.38
  for(let j=0;j<3;j++)orb(p,0x602bb6,h*(.43+j*.31),-.52,-.32+j*.32,.19,.26,.18)
 }
 box(p,black,0,-.26,.677,.68,.2,.08)
 for(const j of [-1,1])box(p,white,j*.21,-.27,.736,.115,.18,.075)
 mesh(p,plane,scenicLabel('幻觉怪','#541088'),0,1.54,0,2.56,.68,1)
}
export function tokenPickup(root,type){
 if(type==='monster'){monster(root);return}
 if(type==='bomb'){bombModel(root);return}
 const p=group(root)
 mesh(p,gem,0x08c3b4,0,0,0,.84,.97,.83)
 ring(p,paint(0x88ffe7,false),0,0,0,.86,.061)
 mesh(p,plane,shieldSign,0,0,.795,1.29,.4,1)
}
const effectPool=[]
function effect(){
 const p=group(world)
 bombModel(p)
 for(let i=0;i<12;i++)mesh(p,gem,paint(i%2?gold:0xff4017,false),0,0,0,.18,.18,.18)
 return p
}
export function raceArt(s,time,driver=state,shared=false){
 const moving=state.running
 for(const car of rivals)car.visible=false
 if(moving)for(const c of cars){
  if(c===driver||c.finish||c.s-s<(time<0&&!splitActive?-25:-4.7)||c.s-s>155)continue
  if(!shared&&driver.drone&&c.s<s-2)continue
  const k=rivals[c.id]
  k.visible=true;k.rotation.set(incline(c.s),0,0,'YXZ');locate(k,c.s,c.x);pilotShore(k,c,true)
  if(!splitActive&&!c.drone)fairHeight(k,c,c.fairLift)
  k.rotation.y-=c.steer*.17;k.rotation.z-=c.steer*.07
  carryKart(k,c,time)
  k.userData.pose(c.steer)
  if(c.hit&&!reduce)k.rotation.y+=TAU*c.hit
  k.userData.guard.visible=c.shield>0
  const tag=k.userData.nameplate
  tag.visible=!shared&&!c.drone&&!c.detour?.height&&time>=0&&c.s-s<52&&c.s>s+12&&!blockade?.active
  tag.quaternion.copy(k.quaternion).invert().multiply(camera.quaternion)
 }
 kart.userData.guard.visible=moving&&driver.shield>0&&!driver.cockpit
 if(driver.hit&&!reduce&&!driver.cockpit)kart.rotation.y+=TAU*driver.hit
 for(const a of adSigns)a.p.visible=Math.abs(a.d-s)<330
 finishLine.visible=moving&&goal-s<255
 let count=0
 for(const b of [...shots,...bursts]){
  if(Math.abs(s-b.s)>104)continue
  const p=effectPool[count]??(effectPool[count]=effect());count++
  p.visible=true
  const boom=b.blast!=null
  const f=boom?b.blast/.43:b.t/b.life
  if(driver.cockpit&&b.s-s<1.5){p.visible=false;continue}
  placeShore(p,b.route,b.s,b.x,boom?1.5:1.5+3.1*Math.sin(pi*f)+(b.fromHeight||0)*(1-f))
  p.children[0].visible=!boom
  for(let i=1;i<=12;i++){
   const o=p.children[i];o.visible=boom
   if(boom){
    o.position.set(Math.cos(i*2.4)*f*3.3,(i%4-.9)*f*1.9,Math.sin(i*2.4)*f*3.3)
    o.scale.setScalar((driver.cockpit?.205:.42)*(1-f))
   }
  }
 }
 for(let i=count;i<effectPool.length;i++)effectPool[i].visible=false
}
export function garageView(){
 const rect=$('showcar').getBoundingClientRect()
 const w=innerWidth,h=innerHeight
 const fov=39
 const dist=Math.max(3.93*h/Math.max(1,rect.height),5.68*h/Math.max(1,rect.width))/.725
 // A compact portrait preview can place the eye behind the trees.
 camera.fov=fov;camera.near=Math.max(.07,dist-4.35);camera.updateProjectionMatrix()
 const p=at(state.s,0,1.18),r=yaw(state.s)
 const offset=V(-.72,.237,-.618).normalize().multiplyScalar(dist).applyAxisAngle(V(0,1,0),r)
 camera.position.copy(p).add(offset);camera.lookAt(p)
 camera.projectionMatrix.elements[8]=1-(rect.left*2+rect.width)/w
 camera.projectionMatrix.elements[9]=(rect.top*2+rect.height)/h-1
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}
