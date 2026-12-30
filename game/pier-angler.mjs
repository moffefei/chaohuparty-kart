// A miniature fishing platform faces +Z. The roadside audience approaches
// from the left. The open creel, hat and reel all read from that side.
const pierPunchlines=['空军了！','鱼呢？','又跑了！','饵没了！','差一点！','又空军！']
const anglerSigh=[]
export function makePierAngler(parent,variant=0,waterY=-1.45){
 const root=group(parent),camp=group(root),hip=group(root,0,1.35,-.55)
 const vest=group(hip),head=group(hip,0,2.14,0),face=group(head)
 const ink=0x152442,cream=0xfff6d8,skin=0xffae79,hair=0x49282a,red=0xff4d24
 const suit=[0x008998,0x075fbb,0x337a57][variant%3],coat=0xff790b
 const bead=new T.SphereGeometry(1,12,8),oval=(p,m,...a)=>mesh(p,bead,m,...a)
 const disc=(p,m,x,y,z,r,h)=>mesh(p,new T.CylinderGeometry(1,1,1,12),m,x,y,z,r,h,r)
 const cap=(p,m,x,y,z,w,h,d,r)=>set(p,new T.Mesh(new RoundedBoxGeometry(w,h,d,1,r),paint(m)),x,y,z)
 const hoop=(p,m,x,y,z,r,b)=>mesh(p,new T.TorusGeometry(r,b,6,22),m,x,y,z,1,1,1)
 // Cross-legged folding chair, rolled trousers and wellies.
 shade(root,-.12,.04,.3,4.7,4.2)
 cap(camp,ink,0,1.09,-.53,1.93,.25,1.6,.115)
 cap(camp,suit,0,1.64,-1.35,1.92,.84,.18,.08).rotation.x=-.2
 for(const h of [-1,1]){
  const x=h*.83,k=h*.44
  for(const j of [-1,1]){
   rod(camp,cream,[x,.075,-.53+j*.69],[x,1.12,-.53-j*.69],.07)
   oval(camp,ink,x,.09,-.53+j*.69,.145,.09,.13)
  }
  rod(camp,ink,[x,.16,-1.16],[x,2.12,-1.45],.066)
  oval(camp,gold,x,.59,-.53,.103,.103,.103)
  oval(camp,ink,k,1.32,.08,.414,.372,.82)
  disc(camp,ink,k,.97,.66,.278,.65)
  disc(camp,suit,k,.577,.73,.31,.66)
  disc(camp,cream,k,.86,.73,.33,.09)
  oval(camp,gold,k,.32,.91,.37,.29,.55)
  oval(camp,ink,k,.145,.91,.39,.135,.58)
  // A padded life jacket with reflective trim and front pockets.
  oval(vest,coat,h*.39,.73,.21,.447,.757,.52)
  cap(vest,cream,h*.44,.94,.655,.49,.122,.063,.03)
  cap(vest,0xcf3419,h*.397,.55,.715,.519,.4,.15,.061)
  cap(vest,gold,h*.397,.66,.77,.565,.2,.105,.043)
  oval(vest,ink,h*.397,.64,.837,.053,.053,.021)
 }
 oval(vest,suit,0,.699,-.084,.84,.811,.718)
 oval(vest,ink,0,.32,0,.88,.142,.77)
 cap(vest,gold,0,.337,.744,.357,.211,.108,.04)
 oval(vest,cream,0,1.197,0,.763,.246,.637)
 // A genuinely empty, open bucket with a folded handle.
 const tub=group(camp,-1.99,0,.55)
 const shell=new T.CylinderGeometry(.714,.552,1.17,24,1,true)
 mesh(tub,shell,0xe73923,0,.63,0,1,1,1)
 // A recessed lining keeps the back of the open bucket visible after
 // the station props are baked into a single front-facing colour mesh.
 const lining=shell.clone(),idx=lining.index.array
 for(let i=0;i<idx.length;i+=3){
  const v=idx[i]
  idx[i]=idx[i+1];idx[i+1]=v
 }
 lining.computeVertexNormals()
 mesh(tub,lining,0x902b20,0,.63,0,.973,1,.973)
 disc(tub,0x6d3328,0,.086,0,.56,.12)
 hoop(tub,cream,0,1.206,0,.72,.068).rotation.x=pi/2
 hoop(tub,gold,0,.348,0,.591,.058).rotation.x=pi/2
 tube(tub,[[0,.982,-.69],[-.667,.8,-.44],[-.79,.7,0],[-.667,.8,.44],[0,.982,.69]],.043,ink)
 oval(tub,cream,-.647,.73,0,.051,.316,.29)
 oval(tub,red,-.698,.73,0,.046,.204,.175)
 shade(root,-1.99,.045,.55,2,2)
 // Big cheeks and a waxed moustache below an angler's sun hat.
 oval(face,hair,0,.08,-.18,1.04,1,.954)
 orb(face,skin,0,0,.081,1.01,.953,.96)
 const eyes=group(head),brows=[]
 for(const h of [-1,1]){
  oval(face,skin,h*.995,-.083,.026,.225,.27,.226)
  oval(face,0xeb7757,h*1.041,-.085,.154,.117,.159,.116)
  oval(face,0xff8261,h*.642,-.234,.782,.185,.106,.047).rotation.y=h*.62
  oval(face,hair,h*.19,-.28,.98,.265,.119,.109).rotation.z=-h*.26
  const eye=group(eyes,h*.379,.072,.966)
  eye.rotation.y=h*.396
  oval(eye,cream,0,0,0,.246,.313,.101)
  oval(eye,ink,-.026,0,.069,.166,.228,.117)
  oval(eye,white,-.084,.084,.175,.066,.074,.025)
  const brow=oval(head,hair,h*.427,.435,.861,.247,.068,.082)
  brows.push(brow)
 }
 oval(face,0xff8957,0,-.117,1.034,.189,.161,.166)
 const mouth=oval(head,0x642130,0,-.504,.883,.183,.127,.067)
 const hat=group(face,0,.668,-.066)
 hat.rotation.x=-.15
 const straw=[0xffbf32,0xff7945,0xffe998,0xffcc50,0xfc6326,0xffc439][variant]
 oval(hat,straw,0,0,0,1.42,.133,1.332)
 oval(hat,straw,0,.265,0,1.026,.585,.973)
 disc(hat,suit,0,.222,0,1.032,.228)
 disc(hat,cream,0,.36,0,1.01,.066)
 cylinder(hat,suit,0,.406,.969,.273,.144,'z')
 oval(hat,cream,0,.4,1.053,.145,.089,.045)
 oval(hat,cream,-.144,.401,1.053,.048,.111,.04)
 // Two hands on the same handle, the near one behind the spinning reel.
 const handle=group(root),arms=[]
 cylinder(handle,ink,0,0,0,.119,1.56,'z')
 for(const z of [-.762,.604,.727])cylinder(handle,gold,0,0,z,.145,.079,'z')
 rod(handle,ink,[0,0,0],[0,-.3,0],.061)
 cylinder(handle,gold,0,-.323,0,.206,.452,'x')
 cylinder(handle,ink,-.232,-.323,0,.128,.055,'x')
 for(const h of [-1,1]){
  const wrist=V(h*.088,0,h*.357)
  oval(handle,cream,...wrist.toArray(),.232,.24,.231)
  oval(handle,skin,h*.14,.124,h*.357+.125,.117,.119,.145)
  const sleeve=group(root),fore=group(root)
  oval(sleeve,suit,0,0,0,.313,.741,.311)
  oval(fore,suit,0,0,0,.235,.729,.229)
  disc(fore,cream,0,.326,0,.206,.184)
  for(const part of [sleeve,fore])packTourParts(part,true)
  arms.push({h,wrist,sleeve,fore,elbow:oval(root,suit,0,0,0,.25,.25,.25)})
 }
 const sweat=group(head,-1.19,.21,.457)
 oval(sweat,0x00bfff,0,0,0,.194,.228,.194)
 mesh(sweat,new T.ConeGeometry(.192,.443,10),0x00bfff,0,.27,0,1,1,1)
 oval(sweat,white,-.117,.061,.114,.048,.083,.056)
 for(const part of [camp,vest,face,eyes,sweat,handle])packTourParts(part,true)
 const tackle=pierTackle(root,waterY,variant)
 return {root,hip,head,eyes,brows,mouth,arms,sweat,handle,tackle}
}

function pierTackle(root,waterY,variant){
 const ink=0x152442,yolk=0xffc613,red=0xff4722,ivory=0xfffbea
 // Tapered rod and line share a single dynamic instance buffer.
 const spans=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),paint(white),13)
 spans.frustumCulled=false
 spans.instanceMatrix.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<spans.count;i++)spans.setColorAt(i,new T.Color(i>=11?0xffffff:i%4===1?yolk:ink))
 root.add(spans)
 const float=group(root),hook=group(float)
 cylinder(float,ink,0,.141,0,.044,.85)
 orb(float,red,0,.156,0,.173,.317,.173)
 orb(float,ivory,0,.026,0,.173,.17,.173)
 cylinder(float,yolk,0,.542,0,.081,.215)
 cylinder(hook,ink,0,-.342,0,.027,.439)
 tube(hook,[[0,-.51,0],[0,-.884,0],[0,-.951,.212],[0,-.8,.312],[0,-.704,.258]],.041,gold)
 packTourParts(float,true)
 // Little silver carp with a forked vermilion tail, already off the hook.
 const fish=group(root),body=group(fish),tail=group(fish,-.94,0,0)
 orb(body,[0x009cae,0xffaf13,0x3c85d3,0x21bfad,0xff8b23,0x009cae][variant],0,0,0,1.202,.667,.507)
 orb(body,ivory,.038,-.208,0,1.075,.479,.482)
 orb(body,red,-.196,.519,0,.438,.293,.114).rotation.z=-.33
 for(const h of [-1,1]){
  orb(body,red,-.24,-.25,h*.461,.37,.164,.111).rotation.z=.29
  orb(body,white,.582,.051,h*.391,.235,.248,.108)
  orb(body,ink,.66,.056,h*.466,.152,.176,.081)
  orb(body,white,.711,.142,h*.521,.053,.057,.046)
  orb(tail,red,-.311,h*.255,0,.493,.205,.096).rotation.z=-h*.693
 }
 orb(body,red,1.137,-.093,0,.154,.124,.193)
 for(const part of [body,tail])packTourParts(part,true)
 const splashes=[0,1].map(()=>{
  const p=group(root)
  const mist=group(p)
  for(let i=0;i<11;i++){
   const a=TAU*i/11
   const drop=group(mist)
   drop.rotation.y=a
   orb(drop,i%3?white:0x2adaff,0,1.13+Math.cos(5*a)*.72,1.27,.109,.379,.109).rotation.x=.58
  }
  packTourParts(mist,true)
  const wake=ring(p,paint(0xbaffff,false),0,.067,0,1,.056)
  wake.rotation.x=-pi/2
  return {p,mist,wake}
 })
 anglerSigh[variant]??=texture(c=>{
  c.lineJoin='round'
  c.lineWidth=16;c.strokeStyle='#102449';c.fillStyle='#ffde55'
  c.beginPath()
  c.moveTo(153,15);c.quadraticCurveTo(21,15,21,109)
  c.quadraticCurveTo(21,202,159,202)
  c.lineTo(184,202);c.lineTo(134,242);c.lineTo(261,202)
  c.lineTo(388,202);c.quadraticCurveTo(491,202,491,108)
  c.quadraticCurveTo(491,15,388,15)
  c.closePath();c.stroke();c.fill()
  c.fillStyle='#102449';c.font='900 115px sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText(pierPunchlines[variant],280,115,397)
 },512,256,true)
 // Hold the bubble ahead of the rod as the empty hook swings back.
 const speech=mesh(root,plane,anglerSigh[variant],-1.44,6.03,2.31,1,1,1)
 speech.rotation.y=-.61
 return {spans,float,fish,tail,splashes,speech,waterY}
}

// Pose in local coordinates, independent of draw order and player count.
// Use the same hand positions to solve bent elbows and anchor the rod.
const pierUp=V(0,1,0),pierLink=new T.Object3D(),pierDelta=V()
function setPierLink(o,a,b,r=1){
 pierDelta.subVectors(b,a)
 o.scale.set(r,pierDelta.length(),r)
 o.position.copy(a).lerp(b,.5)
 o.quaternion.setFromUnitVectors(pierUp,pierDelta.normalize())
}
export function posePierAngler(kit,u,time){
 const {hip,head,eyes,brows,mouth,arms,sweat,handle,tackle}=kit
 const {spans,float,fish,tail,splashes,speech,waterY}=tackle
 if(reduce){u=.98;time=0}
 const k=(from,to)=>T.MathUtils.smoothstep(u,from,to)
 const bite=k(.204,.3)-k(.39,.511)
 const jerk=k(.358,.526),tug=jerk-k(.726,.944)
 const miss=k(.67,.832),sigh=k(.785,.96)
 const bob=Math.sin(time*3.56)*.031*(1-jerk)
 hip.rotation.x=.144+.146*bite-.458*tug+.233*sigh+bob
 head.rotation.set(.127-.291*bite+.172*tug+.074*sigh,-.264-.35*tug-1.026*miss,.074*bite-.14*sigh,'YXZ')
 eyes.scale.y=1+.165*bite-.48*sigh
 for(const [i,b] of brows.entries()){
  b.position.y=.4+.092*bite-.046*sigh
  b.rotation.z=(i?1:-1)*(.145+.36*bite-.69*miss)
 }
 mouth.scale.set(.138+.083*miss,.059+.122*bite+.128*tug,.095)
 sweat.visible=miss>.001
 sweat.position.y=.238-.72*sigh
 sweat.scale.setScalar(miss*1.155)
 const bubble=k(.774,.883)
 speech.visible=bubble>.001
 speech.scale.set(4.09*bubble,2.045*bubble,1)
 handle.position.set(.158,2.18+.661*tug-.143*sigh,.737-.34*tug+.145*bite)
 handle.rotation.x=-.188+.186*bite-1.038*tug-.455*miss-bob
 for(const {h,wrist,sleeve,fore,elbow} of arms){
  const shoulder=V(h*.692,1.01,.084).applyQuaternion(hip.quaternion).add(hip.position)
  const palm=wrist.clone().applyQuaternion(handle.quaternion).add(handle.position)
  // Reach diagonally when the pole bucks, with elbows tucked outwards.
  const e=elbow.position.copy(shoulder).lerp(palm,.49)
  e.x+=h*(.491-.236*tug);e.y-=.408-.088*tug
  setPierLink(sleeve,shoulder,e)
  setPierLink(fore,e,palm)
 }
 // Integrate the local bend down the pole, conserving segment length.
 const p=V(0,0,.66).applyQuaternion(handle.quaternion).add(handle.position)
 const q=V(),load=k(.233,.426)-k(.444,.59)
 for(let i=0;i<11;i++){
  const f=i/10,a=-handle.rotation.x-f*f*(.203+1.12*load)+.06*f*tug*Math.sin(62*u)
  q.set(0,.452*Math.sin(a),.452*Math.cos(a)).add(p)
  setPierLink(pierLink,p,q,.077-.047*f)
  spans.setMatrixAt(i,pierLink.matrix.compose(pierLink.position,pierLink.quaternion,pierLink.scale))
  p.copy(q)
 }
 const escaped=k(.466,.611),swing=escaped*Math.sin(19*u-9.66)*(1-.65*sigh)
 float.position.set(.158,waterY+.102-.29*bite+.136*bite*Math.sin(143*u)+bob,6.81)
 float.position.lerp(q.copy(p).add(V(0,-3.146,.776*swing+.324)),escaped)
 float.rotation.x=.24*swing
 const knot=V(0,.625,0).applyQuaternion(float.quaternion).add(float.position)
 const mid=q.copy(p).lerp(knot,.5)
 mid.z+=escaped*.265*swing
 for(let i=0;i<2;i++){
  setPierLink(pierLink,i?mid:p,i?knot:mid,.026)
  spans.setMatrixAt(11+i,pierLink.matrix.compose(pierLink.position,pierLink.quaternion,pierLink.scale))
 }
 spans.instanceMatrix.needsUpdate=true
 const leap=clamp((u-.507)/.237,0,1)
 fish.visible=leap>0&&leap<1
 if(fish.visible){
  fish.position.set(-1.74+4.81*leap,waterY-.98+(3.22-waterY)*4*leap*(1-leap),7.15+.58*leap)
  fish.rotation.set(-.18,-.424,1.21*(1-2*leap),'YXZ')
  tail.rotation.y=.86*Math.sin(19*leap)
 }
 for(const [j,{p,mist,wake}] of splashes.entries()){
  const f=clamp((u-(j?.707:.456))/.192,0,1)
  p.visible=f>0&&f<1
  p.position.set(j?3.07:-.604,waterY,j?7.73:6.78)
  const radius=.27+1.56*f
  wake.scale.setScalar(radius)
  mist.scale.set(radius,Math.sin(pi*f)*(j?1.17:1.43),radius)
 }
}
