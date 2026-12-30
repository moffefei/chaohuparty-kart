// A shared, small kit of lakeside plants and garden structures. Each
// planting is a rigid miniature. The water lilies sit at lake level, while
// the trees and lanterns use the local deck height even on the high bank.
const pierModels=new Map()
const pierPetals=[0xff829d,0xffcf38,0xfff3e5,0xff9840,0xff4932,0xffc433]
const pierLeaves=[0xffbfd0,0x92cc49,0x4f994f,0xffbb33,0xed4b20,0x87bf39]
const pierSprig=new T.IcosahedronGeometry(1)
function gardenCopy(key,parent,make){
 let model=pierModels.get(key)
 if(!model){
  model=new T.Group()
  make(model)
  packTourParts(model,true)
  pierModels.set(key,model)
 }
 const copy=model.clone()
 parent.add(copy)
 return copy
}

function gardenTree(p,kind){
 const willow=kind===1||kind===5,pine=kind===2
 const leaf=pierLeaves[kind],shade=[0xee6588,0x498626,0x16694e,0xdf6425,0x9f2724,0x43805b][kind]
 const bark=pine?0x56362a:0x744225
 const trunk=(a,b,r)=>rod(p,bark,a,b,r)
 trunk([0,-.23,0],[.36,2.1,.12],.355)
 trunk([.31,1.8,.1],[-.23,4.86,-.22],.254)
 for(let i=0;i<6;i++){
  const a=i*2.4,x=Math.cos(a)*(i===5?.24:2.18),z=Math.sin(a)*(i===5?.24:1.92)
  const y=3.91+i*(pine?.66:.49)
  trunk([.15,2.23+i*.45,.1],[x*.82,y-.17,z*.83],.175)
  const w=i===5?2.42:1.97,h=pine?.72:willow?1.44:1.6
  mesh(p,gem,shade,x,y-.31,z,w,h,w*.9).rotation.y=a
  mesh(p,gem,leaf,x+.14,y+.23,z,w*.96,h*.89,w*.92).rotation.y=a+.8
  if(willow){
   // Tapered drooping branches with alternating green tips.
   for(let j=0;j<6;j++){
    const angle=a+(j-2.5)*.46
    const dx=Math.cos(angle),dz=Math.sin(angle),fall=2.3+Math.sin(i*8+j*4)*1.12
    for(let n=0;n<3;n++){
     const r=1.31+.22*n
     const twig=mesh(p,pierSprig,n===2?0xbddb43:n===1?0x84bb2c:0x589834,x+r*dx,y-(n+.48)*fall/3,z+r*dz,.18-.03*n,fall*.266,.151)
     twig.rotation.z=dx*.23;twig.rotation.x=-dz*.23
    }
   }
  }else if(!pine)for(let j=0;j<9;j++){
   const r=1.67,angle=a+j*2.4
   mesh(p,pierSprig,j%3?pierPetals[kind]:kind===0?0xffefef:0xffcf56,x+r*Math.cos(angle),y+.54+.52*Math.sin(j*4),z+r*Math.sin(angle),.48,.44,.46)
  }
 }
}

function gardenBed(p,kind){
 const rim=0xffecc6
 box(p,0x81452d,0,.19,0,.94,.65,3.91)
 box(p,rim,0,.52,0,1.05,.15,4.04)
 box(p,0xc08242,0,.18,0,.98,.14,3.96)
 for(let i=0;i<8;i++){
  const z=i*.47-1.65
  mesh(p,gem,i%2?0x52982c:0x7ead25,.03,.63,z,.58,.45+.13*Math.cos(i*4),.58)
  for(let j=0;j<3;j++){
   const x=(j-1)*.36,y=1+.14*Math.sin(i+j)
   const c=j===0&&i%2?0xfff5e4:i%3===0?0xffb617:pierPetals[kind]
   mesh(p,pierSprig,c,x,y,z+.12*Math.cos(i*5+j),.214,.227,.208)
  }
 }
}

function gardenLamp(p,kind){
 const post=0x823722
 mesh(p,pierDrum,0xe3d7ba,0,.31,0,.37,.7,.37)
 mesh(p,pierDrum,post,0,2.12,0,.136,3.24,.136)
 mesh(p,pierDrum,0xffc444,0,3.8,0,.192,.25,.192)
 box(p,post,0,3.48,0,.21,.2,2.9)
 for(const sign of [-1,1]){
  rod(p,post,[0,2.68,0],[0,3.45,.8*sign],.085)
  pierLantern(p,0,3.41,sign*1.02,pierGlaze[kind%3].light)
 }
}

function gardenLotus(p){
 for(let i=0;i<19;i++){
  const r=Math.sqrt(i)*.96,x=r*Math.cos(i*2.4),z=r*Math.sin(i*2.4)
  const pad=mesh(p,pierDrum,[0x198465,0x65a343,0x459e4d][i%3],x,.08+.029*(i%3),z,1.06,.082,.95)
  pad.rotation.x=.052*Math.sin(i*3)
  if(i%4)continue
  rod(p,0x237a4e,[x,-.12,z],[x,.69,z],.048)
  for(let j=0;j<8;j++){
   const a=j*pi/4,b=group(p,x,.68,z)
   b.rotation.y=a
   mesh(b,pierSprig,j%2?0xff8ab2:0xffd3d7,0,.15,.307,.19,.17,.425).rotation.x=-.62
  }
  mesh(p,gem,0xffd649,x,.94,z,.211,.136,.211)
 }
}

function gardenReeds(p){
 for(let i=0;i<20;i++){
  const x=.67*Math.cos(i*1.76),z=i*.217-2.1,y=1.13+.54*Math.sin(i*7.5)
  const tip=x+.27*Math.sin(i*5)
  const stem=mesh(p,pierHex,0x708932,(x+tip)/2,y*.5-.06,z,.044,y+.16,.044)
  stem.rotation.z=Math.atan2(x-tip,y)
  mesh(p,pierSprig,i%2?0xffe0aa:0xf8b55f,tip,y+.18,z,.108,.32,.11)
  mesh(p,pierSprig,i%2?0x589346:0x9bb53c,x,.35,z,.139,.85,.11).rotation.z=.65*Math.cos(i*8)
 }
}

function gardenRocks(p){
 for(let i=0;i<11;i++){
  const a=i*2.4,r=i===0?0:1.42+(i%3)*.54
  const h=i<3?3.81-i*.81:1.36/(i%3+1)
  const o=mesh(p,gem,[0x7b847e,0xa5aaa0,0x879799][i%3],Math.sin(a)*r,h*.44-.2,Math.cos(a)*r,1.2,h,1.03)
  o.rotation.set(.17*Math.sin(i),a,.28)
 }
 for(let i=0;i<8;i++)mesh(p,gem,i%2?0x487d27:0x7ea73e,2.46*Math.sin(i),.45,2.35*Math.cos(i),1.16,.84,1.29)
}

// The stone arch runs out over the water, connecting two islands without
// crossing the wooden race route. Short voussoirs follow the arch tangent.
function gardenFootbridge(p){
 const ash=0xa0a9a6,stone=0xe2ddc8,ivory=0xfff3d6
 const crown=x=>3.55*(1-(x/11)**2)
 for(let i=-11;i<11;i++){
  const a=crown(i),b=crown(i+1)
  const row=group(p,i+.5,(a+b)/2,0)
  row.rotation.z=Math.atan2(b-a,1)
  const run=Math.hypot(1,b-a)
  box(row,i%2?ash:0x959e9a,0,-.68,0,run*1.06,1.39,3.06)
  box(row,ivory,0,-.12,0,run+.06,.29,3.52)
  for(const s of [-1,1]){
   box(row,i%2?stone:0xcfcab9,0,-1.03,s*1.57,run*.942,.62,.17)
   box(row,stone,0,.88,s*1.52,run+.05,.18,.196)
   box(row,stone,0,.36,s*1.52,run+.05,.16,.18)
   if(i%2){
    box(p,ivory,i,a+.57,s*1.52,.27,1.21,.27)
    mesh(p,gem,i%5?ivory:gold,i,a+1.31,s*1.52,.227,.254,.227)
   }
  }
 }
 for(const side of [-1,1]){
  box(p,ash,side*10,-3.43,0,3.64,6.57,3)
  box(p,stone,side*10,.06,0,3.69,.19,3.71)
 }
}
function gardenIslet(p){
 mesh(p,pierDrum,0x747976,0,-3.12,0,3.23,5.92,4.18)
 mesh(p,gem,0x85a835,0,-.18,0,3.65,.94,4.72)
 for(let i=0;i<11;i++){
  const a=i*TAU/11,x=3.16*Math.sin(a),z=3.91*Math.cos(a)
  mesh(p,gem,i%3?0x8c918b:0xb6b7aa,x,-1,z,1.08,1.25,.98)
  mesh(p,gem,i%3?0x5c9932:0x90b237,x*.95,.28,z*.93,1,.6+.23*Math.sin(i*2),1.21)
  for(const k of [-1,1])mesh(p,pierSprig,i%2?0xffe68b:0xfffbdb,x*.93+k*.36,.83+.16*k,z*.95,.226,.213,.286)
 }
}

// Timber fishing bay with its own struts under the decking.
function fishingBay(p){
 for(let j=0;j<14;j++){
  box(p,j%2?0xb77b42:0xc99253,-.16,-.125,(j-6.5)*.47,7.55,.24,.455)
  for(const x of [-3.3,3.3])mesh(p,pierDrum,0x59372a,x,.002,(j-6.5)*.47,.052,.024,.052)
 }
 for(const z of [-2.89,2.89]){
  box(p,wood,-.15,-.33,z,7.57,.38,.36)
  for(const x of [-2.95,2.95]){
   mesh(p,pierDrum,wood,x,-3.38,z,.29,7.62,.29)
   for(const h of [.14,.31])mesh(p,pierDrum,0xd7ab6b,x,h,z,.31,.106,.31)
  }
 }
 for(const x of [-2.9,0,2.9])box(p,0xa0592f,x,-.09,-3.06,.25,1.98,.22)
 box(p,wood,0,.89,-3.06,6.29,.186,.229)
}


// Place installations on the same cross-section as the deck. A tree or
// an island is measured in world metres, the driving lanes in road units.
function gardenBase(p,f,d,offset){
 const pose=shorePose(f,d)
 const g=locate(group(p),d,pose.x,pose.y+.055)
 g.translateX(offset)
 return g
}
function gardenIsland(g,kind,type,side){
 const moss=kind===1?0x8bb939:0x81ae39,rock=type==='rock'
 const deck=group(g)
 deck.rotation.y=-side*.66
 // Two stone ledges outline a small island. The path and stepping
 // stones go right up to the open doors of each pavilion.
 const foot=(r,y,h,c)=>mesh(g,pierDrum,c,0,y,0,r,h,r*1.39)
 foot(6.95,-3.65,6.43,0x717879)
 foot(7.12,-.46,.36,0xa6a59d)
 foot(6.94,-.198,.347,moss)
 for(let i=0;i<19;i++){
  const a=i*TAU/19,px=Math.sin(a),pz=Math.cos(a)
  mesh(g,gem,i%2?0x8d9291:0x96958b,px*6.51,-.6,pz*9.42,1.32,.93+Math.sin(7*a)*.24,1.72)
  if(px*side<-.6&&Math.abs(pz)<.35)continue
  mesh(g,gem,i%3?0x4e902d:0x9abe2a,px*6.11,.52,pz*8.64,.96,1+.41*Math.cos(6*a),1.56)
  for(let j=0;j<3;j++)mesh(g,pierSprig,j?pierPetals[kind]:0xffeea7,px*6.11+.5*Math.sin(i+j),1.39+.37*Math.cos(6*a),pz*8.64+j*.36,.32,.27,.39)
 }
 if(rock)gardenCopy('rock',deck,gardenRocks).scale.set(1.23,1.32,1.17)
 else{
  const hall=type==='hall',make=hall?pierPavilion:pierMoonGate
  gardenCopy(type+kind%3,deck,o=>make(o,kind%3))
  for(let i=0;i<7;i++){
   const tile=box(g,0xe8ce98,-side*(3.5+i*.758),.071,Math.sin(i*.71)*.45,1.17,.144,2.87)
   tile.rotation.y=Math.sin(i*.46)*.16
  }
  if(!hall)for(let i=-2;i<=5;i++)box(deck,0xffe9c0,0,.033,i*.76,2.54,.11,.698)
 }
 for(const j of [-1,1]){
  const treeKind=j===1?kind:(kind===2?1:2)
  const tree=gardenCopy('tree'+treeKind,g,o=>gardenTree(o,treeKind))
  tree.position.set(side*(j===1?2.19:3.16),0,j*6.78)
  tree.rotation.y=j*.72
  tree.scale.setScalar(j<0?1.14:.87)
 }
}

function makePierGarden(root,f){
 const {d,theme,sites}=pierSite(f)
 // Keep the batches local. A single shared bounding sphere for the
 // whole pier would render hundreds of plants behind a rider.
 const beds=Array.from({length:Math.ceil(f.span/120)},()=>group(root))
 const section=t=>beds[Math.floor((t-f.start)/120)]
 const clear=t=>Math.abs(t-d)>16&&!visits.some(v=>Math.abs(t-v.d-2)<6)
 // A rolling line of lanterns and planters on staggered posts. Leave
 // the outside of the approach bare so the float and line read clearly.
 for(let i=0,t=f.start+20;t<f.end-19;i++,t+=8){
  const x=shorePose(f,t).x
  for(const sign of [-1,1]){
   if(sign<0&&x<15.6)continue
   if(sign>0&&(!clear(t)||t<d&&t>d-51))continue
   const lamp=(i+(sign<0?2:0))%5===1
   if(sign>0&&sites.some(([u,j])=>j===sign&&Math.abs(f.start+f.span*u-t)<4.7))continue
   const side=gardenBase(section(t),f,t,sign*(lamp?9.73:9.08))
   side.rotation.y=shoreAngle(f,t)
   if(lamp)gardenCopy('lamp'+theme%3,side,g=>gardenLamp(g,theme))
   else if((i+theme)%4!==0)gardenCopy('flowers'+theme,side,g=>gardenBed(g,theme))
  }
 }
 for(const [u,sign,type] of sites){
  const t=f.start+u*f.span
  const g=gardenBase(section(t),f,t,sign*17.25)
  gardenIsland(g,theme,type,sign)
  if(sign>0&&type===(theme===2?'gate':'hall')){
   const crossing=group(g,4.2,0,4.3)
   crossing.rotation.y=-.68
   gardenCopy('bridge',crossing,gardenFootbridge).position.x=11
   const bank=group(crossing,23.3,0,0)
   gardenCopy('islet',bank,gardenIslet).scale.setScalar(1.42)
   gardenCopy('tree'+theme,bank,o=>gardenTree(o,theme)).position.x=1.26
   gardenCopy('rock',bank,gardenRocks).position.z=2.2
  }
 }
 // Individual tree groups break up the island silhouettes, leaving
 // deliberate patches of open water between them.
 for(let n=0,t=f.start+33;t<f.end-24;t+=19,n++){
  const side=(n+theme)%3===0?-1:1
  if(side<0&&shorePose(f,t).x<24)continue
  if(side>0&&(!clear(t)||t<d&&t>d-52))continue
  if(sites.some(([u,j])=>side===j&&Math.abs(f.start+u*f.span-t)<17))continue
  const patch=gardenBase(section(t),f,t,side*(14.5+1.53*Math.sin(n)))
  const treeKind=n%3?theme:(theme===1?2:1)
  gardenCopy('islet',patch,gardenIslet)
  if(n%3===1)gardenCopy('rock',patch,gardenRocks).scale.setScalar(.85)
  const tree=gardenCopy('tree'+treeKind,patch,o=>gardenTree(o,treeKind))
  tree.position.set(side*.84,.24,1.15)
  tree.rotation.y=n
  tree.scale.setScalar(1.04+.21*Math.sin(n*4))
 }
 for(let i=0,t=f.start+46;t<f.end-34;t+=11.6,i++){
  const x=roadOffset(shorePose(f,t).x)
  if(x+12<shoreline(t)+7||Math.abs(t-d+4)<13)continue
  const lilies=gardenBase(section(t),f,t,13.68+3.67*(i%3))
  lilies.position.y=-.48
  const bed=gardenCopy('lotus',lilies,gardenLotus)
  bed.rotation.y=i*.819
  bed.scale.setScalar(.88+.29*Math.cos(i*2.8))
  if(i%2||theme===1||theme===5){
   const reeds=gardenCopy('reed',lilies,gardenReeds)
   reeds.position.x=-1.92
   reeds.rotation.y=.7*Math.cos(i)
  }
 }
 const pier=placeShore(group(section(d)),f,d,0,.055).translateX(13.34)
 gardenCopy('bay',pier,fishingBay)
 // The angler and the water must not inherit the transforms baked by batch.
 const stage=group(root)
 stage.position.copy(pier.position)
 stage.rotation.copy(pier.rotation)
 const kit=makePierAngler(stage,theme,-.48-stage.position.y)
 for(const still of beds)batch(still)
 return {d,stage,kit}
}


// The cue follows the viewer's approach, not a wall-clock loop. A slow
// ride and a fast kart both reach the empty-hook beat before passing it.
function showFishing(garden,s,driver){
 const {stage,d,kit}=garden,gap=d-s
 stage.visible=gap<132&&gap> -51
 if(!stage.visible)return
 const t=onTrip?journey?.time||0:driver.time
 // Narrow racing views lose the bank sooner. Start the scene farther
 // up the boardwalk instead of moving the player's steering camera.
 const lead=onTrip?0:clamp((1-camera.aspect)*55,0,34)
 posePierAngler(kit,fishingPhase(gap-lead,onTrip),t)
}

function touringView(run){
 if(!run||run.front||reduce||cruisePaces[run.rate]>1)return 0
 const section=routeArts.find(a=>a.garden&&run.s>=a.f.start&&run.s<=a.f.end)
 return section?fishingView(section.garden.d-run.s):0
}

// At touring speeds glide along the rail for the punchline. Never turn
// a racing camera, the manual reverse view or a high-speed tour.
function frameFishing(f,s){
 const {garden}=routeArts.find(a=>a.f===f)
 if(!garden)return
 const gap=garden.d-s
 const k=touringView(journey)
 if(!k)return
 const {stage}=garden
 const portrait=camera.aspect<1
 const near=shoreEase((30-gap)/26)
 const bank=Math.max(0,-garden.kit.tackle.waterY-1.75)
 const distance=portrait?Math.max(17.9,10.48/camera.aspect):14.2
 const reach=distance+(1-near)*(portrait?3.2:3.9+bank*1.6)
 const eye=V((portrait?-.49:-.57)*reach,5.34+1.2*(1-near)+(portrait?1.4:0),.86*reach)
 const target=portrait?V(.72,3.16,3.34):V(0,2.54-(1-near)*(.86+bank*.37),2.48)
 const old=camera.getWorldDirection(V()).multiplyScalar(14).add(camera.position)
 camera.position.lerp(eye.applyQuaternion(stage.quaternion).add(stage.position),k)
 camera.lookAt(old.lerp(target.applyQuaternion(stage.quaternion).add(stage.position),k))
 camera.near=.1
 camera.fov+=((portrait?60:51)-camera.fov)*k
 camera.updateProjectionMatrix()
}
