import {RoundedBoxGeometry} from 'radius'
const round=(p,m,x,y,z,w,h,d,r=.04)=>set(p,new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),paint(m)),x,y,z)
function tube(p,points,r,m){
 const q=new T.CatmullRomCurve3(points.map(a=>V(...a)))
 return set(p,new T.Mesh(new T.TubeGeometry(q,Math.min(90,points.length*5),r,10),paint(m)),0,0,0)
}
function ring(p,m,x,y,z,r,b){
 return set(p,new T.Mesh(new T.TorusGeometry(r,b,10,48),paint(m)),x,y,z)
}
// Driver space is kart-local. Only the helmet and torso disappear in the cockpit.
// Sweep both sleeves in one buffer, so the cloth bends continuously over the elbow.
function drivingArms(k,helm,trim,near){
 const profile=near?[
  // distance along the two bones (1 = elbow, 2 = wrist), radius, fabric
  [-.26,.016,0],[-.22,.083,0],[-.12,.145,0],[0,.169,0],[.14,.171,0],
  [.25,.168,0],[.265,.168,1],[.38,.166,1],[.395,.164,0],[.61,.155,0],
  [.74,.155,0],[.81,.144,0],[.87,.158,0],[1,.154,0],[1.14,.153,0],
  [1.23,.149,0],[1.29,.139,0],[1.35,.144,0],[1.58,.132,0],
  [1.67,.127,0],[1.71,.121,0],[1.73,.123,2],[1.77,.126,2],
  [1.78,.125,1],[1.87,.117,1],[1.88,.115,2],[1.955,.106,2],[2,.093,2],[2.045,.07,2]
 ]:[[-.21,.025,0],[0,.17,0],[.34,.17,0],[.82,.151,0],[1,.16,0],
   [1.19,.151,0],[1.7,.124,0],[1.75,.124,1],[1.92,.11,1],[2.05,.08,2]]
 const sides=near?20:10,rows=profile.length
 const geo=new T.BufferGeometry(),ix=[]
 const position=new T.BufferAttribute(new Float32Array(2*rows*sides*3),3).setUsage(T.DynamicDrawUsage)
 const colors=new T.BufferAttribute(new Float32Array(position.array.length),3)
 const cloth=[new T.Color(0xf8f6ef),trim.color,new T.Color(0x172536)]
 for(let a=0;a<2;a++)for(let i=1;i<rows;i++)for(let j=0;j<sides;j++){
  const start=(a*rows+i-1)*sides,u=start+j,v=start+(j+1)%sides
  ix.push(u,v,u+sides,v,v+sides,u+sides)
 }
 geo.setIndex(ix);geo.setAttribute('position',position);geo.setAttribute('color',colors)
 geo.boundingSphere=new T.Sphere(V(0,1.25,-.4),1.24)
 const sleeves=set(k,new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.81})),0,0,0)
 sleeves.name='driver-sleeves'
 const shoulder=V(),elbow=V(),wrist=V(),axis=V(),pole=V(),center=V(),tangent=V(),u=V(),v=V(),joint=V()
 const upper=.477,lower=.553
 const section=profile.map(()=>V())
 const circle=Array.from({length:sides},(_,j)=>[Math.cos(TAU*j/sides),Math.sin(TAU*j/sides)])
 let prevAngle
 const prevColor=new T.Color(-1,-1,-1)
 return function pose(steer){
  helm.rotation.z=-steer*.38
  if(!prevColor.equals(trim.color)){
   prevColor.copy(trim.color)
   for(let a=0;a<2;a++)for(let i=0;i<rows;i++)for(let j=0;j<sides;j++){
    const [t,,band]=profile[i]
    const seam=a?j:(sides-j)%sides
    const m=cloth[near&&t>.14&&t<1.71&&seam>=1&&seam<=2?1:band]
    colors.setXYZ((a*rows+i)*sides+j,m.r,m.g,m.b)
   }
   colors.needsUpdate=true
  }
  if(prevAngle===helm.rotation.z)return
  prevAngle=helm.rotation.z
  helm.updateMatrix()
  for(let a=0;a<2;a++){
   const sign=a?1:-1
   shoulder.set(.468*sign,1.355,-.046)
   wrist.set(.426*sign,.025,.114).applyMatrix4(helm.matrix)
   // Two-bone IK. Project the outward/down pole onto the elbow circle.
   axis.subVectors(wrist,shoulder)
   const span=axis.length(),along=(span*span+upper*upper-lower*lower)/(2*span)
   axis.normalize()
   pole.set(.91*sign,-.78,0);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)))
   // Round the change of direction over a short quadratic section at the joint.
   for(let i=0;i<rows;i++){
    const t=profile[i][0],s=section[i]
    if(t<=.75)s.lerpVectors(shoulder,elbow,t)
    else if(t>=1.25)s.lerpVectors(elbow,wrist,t-1)
    else{
     const f=(t-.75)*2
     s.lerpVectors(shoulder,elbow,.75).lerp(elbow,f)
     joint.lerpVectors(elbow,wrist,.25*f)
     s.lerp(joint,f)
    }
   }
   u.set(0,1,0)
   for(let i=0;i<rows;i++){
    center.copy(section[i])
    tangent.subVectors(section[Math.min(i+1,rows-1)],section[Math.max(i-1,0)]).normalize()
    v.crossVectors(tangent,u).normalize();u.crossVectors(v,tangent).normalize()
    const radius=profile[i][1]
    for(let j=0;j<sides;j++){
     const du=circle[j][0]*radius,dv=circle[j][1]*radius
     position.setXYZ((a*rows+i)*sides+j,center.x+du*u.x+dv*v.x,center.y+du*u.y+dv*v.y,center.z+du*u.z+dv*v.z)
    }
   }
  }
  position.needsUpdate=true
  geo.computeVertexNormals()
 }
}
function steeringGear(k,trim,near){
 const helm=group(k,0,1.165,-.925)
 helm.rotation.x=-.21
 const leather=paint(0x182332),silk=paint(0xfffbef)
 rod(k,leather,[0,1.165,-.944],[0,.74,-1.25],.061)
 ring(helm,leather,0,0,0,.397,.055)
 if(near){
  ring(helm,metal,0,0,-.033,.399,.028)
  for(const h of [-1,1]){
   round(helm,metal,h*.223,0,0,.31,.087,.058,.017).rotation.z=h*.24
   round(helm,orange,h*.178,.354,0,.043,.128,.134,.016).rotation.z=-h*.48
   const glove=group(helm,h*.388,.063,0)
   glove.rotation.z=h*.16
   // Grip curves around the rim. Fingers fold toward the far side, thumb inboard.
   round(glove,leather,0,0,0,.198,.247,.187,.082)
   round(glove,silk,h*.011,0,.045,.202,.242,.187,.084)
   for(let j=0;j<4;j++){
    const y=(1.5-j)*.052
    orb(glove,silk,h*.015,y,-.058,.09,.031,.066)
   }
   orb(glove,silk,-h*.073,.048,.057,.055,.091,.059).rotation.z=-h*.39
   round(glove,trim,h*.007,.013,.136,.118,.066,.017,.008).rotation.z=h*.15
   round(glove,leather,h*.004,.07,.129,.116,.012,.014,.006).rotation.z=h*.15
  }
  round(helm,metal,0,-.23,0,.086,.32,.062,.018)
  cylinder(helm,metal,0,0,.032,.171,.076,'z')
  ring(helm,trim,0,0,.074,.151,.012)
  cylinder(helm,white,0,0,.077,.143,.035,'z')
 }else{
  box(helm,metal,0,0,0,.76,.073,.045)
  cylinder(helm,trim,0,0,.025,.14,.085,'z')
  const mitts=new T.InstancedMesh(ball,silk,4)
  for(let i=0;i<2;i++){
   const h=i?1:-1
   mitts.setMatrixAt(i,new T.Matrix4().makeScale(.116,.141,.136).setPosition(h*.388,.063,.016))
   mitts.setMatrixAt(i+2,new T.Matrix4().makeScale(.05,.084,.061).setPosition(h*.304,.103,.068))
  }
  helm.add(mitts)
 }
 const pose=drivingArms(k,helm,trim,near)
 pose(0)
 return {helm,pose}
}
export function vehicle(){
 const k=group(world)
 const hood=bodyPaint.clone()
 const enamel=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const rubber=enamel(0x16181e,.06,.66),tyreWall=enamel(0x282931,.12,.55)
 const alloy=enamel(0xd5e2f1,.79,.21),copper=enamel(0xfa8336,.62,.23),ivory=enamel(0xfff8e9,.04,.23)
 const dark=enamel(0x273343,.44,.29),visor=enamel(0x142035,.63,.09)
 const lacquer=enamel(0x004fe8,.36,.14)
 shade(k,0,.056,0,4.35,5)
 shade(k,0,.06,0,3.85,4.3)
 round(k,rubber,0,.30,0,1.85,.27,3.23,.11)
 round(k,lacquer,0,.48,0,1.74,.35,3.25,.16)
 round(k,hood,0,.38,-1.52,2.7,.34,.63,.16)
 round(k,ivory,0,.53,-1.51,2.55,.08,.5,.04)
 round(k,hood,0,.631,-1.363,1.03,.54,.746,.2).rotation.x=-.16
 round(k,ivory,0,.714,-1.363,.42,.38,.728,.16).rotation.x=-.16
 round(k,orange,0,.727,-1.363,.16,.37,.70,.078).rotation.x=-.16
 const profile=[[.26,-.353],[.36,-.358],[.434,-.35],[.466,-.333],[.485,-.30],[.496,-.245]]
 for(let j=-1;j<=1;j++)profile.push([.503,j*.145-.013],[.481,j*.145-.007],[.481,j*.145+.007],[.503,j*.145+.013])
 profile.push([.496,.245],[.485,.30],[.466,.333],[.434,.35],[.36,.358],[.26,.353])
 const tread=new T.LatheGeometry(profile.map(([r,a])=>new T.Vector2(r,a)),64)
 const rim=new T.LatheGeometry([[.01,-.32],[.24,-.33],[.28,-.37],[.3,-.36],[.3,.36],[.28,.37],[.24,.33],[.01,.32]].map(([r,a])=>new T.Vector2(r,a)),48)
 const tireInk=texture((c,w,h)=>{
   c.fillStyle='#1f2531';c.fillRect(0,0,w,h)
   c.fillStyle='#657188';c.font='bold italic 28px Arial';c.fillText('RACING    •    2026',12,40)
 },280,56)
 for(const h of [-1,1]){
  round(k,lacquer,h*1.02,.58,0,.63,.55,1.21,.22)
  round(k,ivory,h*1.24,.58,0,.2,.31,.98,.1)
  round(k,copper,h*1.34,.51,0,.03,.09,.84)
  for(const z of [-1.13,1.04]){
   const x=h*(z<0?1.07:1.21)
   const w=group(k,x,.505,z)
   wheels.push(w)
   set(w,new T.Mesh(tread,rubber),0,0,0).rotation.z=pi/2
   set(w,new T.Mesh(rim,alloy),0,0,0).rotation.z=pi/2
   for(let r of [.34,.425])ring(w,tyreWall,h*.354,0,0,r,.009).rotation.y=pi/2
   cylinder(w,dark,h*.348,0,0,.243,.035,'x')
   cylinder(w,copper,h*.37,0,0,.112,.06,'x')
   for(let j=0;j<5;j++)box(w,alloy,h*.38,0,0,.025,.44,.032).rotation.x=pi*j/5
   mesh(w,plane,tireInk,h*.373,.37,0,.35,.07,1).rotation.y=h*pi/2
   if(z<0)w.scale.set(.79,.88,.88)
   shade(k,x,.064,z,1.6,1.94)
   cylinder(k,dark,x*.55,.47,z,.095,1.2,'x')
  }
  tube(k,[[h*.77,.34,-.92],[h*.9,.37,.2],[h*.8,.47,1.49],[h*.49,.53,1.64]],.056,alloy)
  tube(k,[[h*.4,.42,1.05],[h*.56,.87,1.1],[h*.81,1.31,1.32]],.052,dark)
  tube(k,[[h*.86,.46,1],[h*.82,.94,1.25],[h*.82,1.25,1.31]],.035,alloy)
  // Coil-over dampers and side supports.
  const spring=group(k,h*.64,.55,1.48);spring.rotation.z=h*.3
  cylinder(spring,alloy,0,0,0,.037,.59)
  tube(spring,Array.from({length:72},(_,j)=>[.081*Math.cos(j*.55),j*.005-.16,.081*Math.sin(j*.55)]),.018,orange)
  const exhaust=group(k,h*.47,.56,1.53)
  exhaust.rotation.x=-.075;exhaust.rotation.y=h*.1
  cylinder(exhaust,copper,0,0,0,.19,.67,'z')
  for(const z of [-.28,-.07,.19,.29])ring(exhaust,alloy,0,0,z,.185,.022)
  cylinder(exhaust,0x431e1c,0,0,.34,.176,.024,'z')
  ring(exhaust,copper,0,0,.36,.185,.023)
  ring(exhaust,paint(0xff7619,false),0,0,.364,.138,.015)
  cylinder(exhaust,0x281815,0,0,.36,.112,.01,'z')
  flames.push(orb(exhaust,paint(0xffba18,false),0,0,.56,.135,.135,.39))
  round(k,dark,h*.591,1,1.177,.4,.14,.16)
  round(k,paint(0xff3821,false),h*.591,1.02,1.257,.345,.060,.04)
 }
 round(k,dark,0,.783,1.15,.99,.56,.72,.12)
 for(let i=0;i<7;i++)round(k,metal,0,.57+i*.056,1.505,.55,.025,.22,.012)
 round(k,ivory,0,1.003,1.18,.665,.3,.94,.098)
 round(k,copper,0,1.033,1.18,.136,.28,.96,.06)
 for(let j of [-1,1])cylinder(k,alloy,j*.19,1.164,1.32,.045,.034)
 round(k,ivory,0,1.42,1.37,2.29,.49,.21,.056)
 const wing=mesh(k,plane,logo,0,1.417,1.48,1.965,.48,1)
 for(const j of [-1,1]){
  round(k,lacquer,j*1.137,1.445,1.34,.104,.63,.62,.05)
  for(let z of [-.12,.12])cylinder(k,metal,j*1.196,1.44,1.32+z,.029,.016,'x')
 }
 rod(k,dark,[-.98,.72,.95],[-1.30,2.06,1.16],.019)
 const pennant=new T.BufferGeometry()
 pennant.setAttribute('position',new T.Float32BufferAttribute([-1.29,2.05,1.16,-1.23,1.77,1.135,-1.73,1.86,1.26],3))
 k.add(new T.Mesh(pennant,new T.MeshBasicMaterial({color:orange,side:T.DoubleSide})))
 const arm=group(k,.72,.92,.12)
 rod(arm,orange,[.1,0,.3],[.65,1.18,.25],.094)
 cylinder(arm,navy,.65,1.18,.25,.175,.22,'z')
 rod(arm,orange,[.65,1.18,.25],[1.28,.92,0],.086)
 for(let i of [-1,1])rod(arm,metal,[1.28,.92,0],[1.28+i*.18,.59,0],.058)
 const person=group(k)
 round(person,ivory,0,1.14,0,1.16,.99,.83,.39)
 for(const h of [-1,1]){
  tube(person,[[.36*h,1.48,.28],[h*.33,1.29,.41],[h*.32,.99,.42]],.047,lacquer)
  tube(person,[[.33*h,1.46,.28],[h*.28,1.29,.41],[h*.27,.99,.42]],.012,copper)
 }
 cylinder(person,dark,0,1.52,0,.406,.17)
 const helmet=group(person,0,2.006,0)
 const shell=new T.SphereGeometry(1,64,48)
 mesh(helmet,shell,ivory,0,0,0,.625,.621,.639)
 mesh(helmet,shell,visor,0,0,-.188,.637,.377,.526)
 for(const h of [-1,1]){
  for(const [x,width,m] of [[.285,.043,lacquer],[.35,.012,orange]]){
   const g=new T.SphereGeometry(.643,64,5,0,TAU,Math.acos((h*x+width)/.643),Math.acos((h*x-width)/.643)-Math.acos((h*x+width)/.643))
   const stripe=mesh(helmet,g,m,0,0,0,.978,.975,1);stripe.rotation.z=-pi/2
  }
  for(let j=0;j<3;j++)orb(helmet,rubber,h*(.145+j*.086),.33,-.48+j*.019,.027,.053,.025)
  cylinder(helmet,dark,h*.595,-.048,-.07,.173,.105,'x')
  cylinder(helmet,copper,h*.656,-.048,-.07,.121,.025,'x')
  cylinder(helmet,alloy,h*.67,-.048,-.07,.078,.025,'x')
 }
 const patch=new T.PlaneGeometry(.53,.53,16,16)
 const xyz=patch.attributes.position
 for(let j=0;j<xyz.count;j++)xyz.setZ(j,.646*Math.sqrt(1-(xyz.getX(j)/.625)**2-(xyz.getY(j)/.621)**2))
 const decal=set(helmet,new T.Mesh(patch,mark),0,0,0)
 const {helm,pose}=steeringGear(k,lacquer,true)
 const wheelLogo=mesh(helm,plane,mark,0,0,.098,.271,.271,1)
 const nose=mesh(k,plane,logo,0,.56,-1.868,1.65,.406,1);nose.rotation.y=pi
 const plate=round(k,ivory,0,.919,-1.376,.596,.052,.562,.024);plate.rotation.x=-.16
 const frontLogo=mesh(k,plane,mark,0,.951,-1.376,.50,.50,1);frontLogo.rotation.set(-pi/2-.16,0,pi)
 const fin=enamel(blue,.2,.25)
 for(const j of [-1,1]){
  round(k,fin,1.26*j,.757,-.018,.244,.405,1.11,.12)
  // Numbered side pods, wheel vents and sill bars.
  const decalSide=mesh(k,plane,sponsor,1.393*j,.74,-.012,.94,.235,1)
  decalSide.rotation.y=j*pi/2
  for(let n=0;n<6;n++)box(k,dark,j*1.349,.52,-.39+n*.15,.026,.12,.056).rotation.x=.34
  tube(k,[[j*.91,.5,-1.3],[j*1.28,.29,-.69],[j*1.42,.26,0],[j*1.16,.31,.74]],.046,alloy)
  round(k,fin,1.12*j,.589,-1.624,.17,.32,.52,.076)
 }
 k.userData={person,helm,pose,arm,hood,lacquer,wing,decal,nose,frontLogo,wheelLogo,fin};return k
}
