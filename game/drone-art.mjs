// Kart-local coordinates, looking down -Z. Lift from the two front bumper
// fins and the rear wing so the bridle stays clear of the driver's helmet.
const droneEyes=[[-1.1,.69,-1.56],[1.1,.69,-1.56],[-.98,1.68,1.37],[.98,1.68,1.37]]
// The frame and propellers share one regular hexagon. Neighbouring motors
// counter-rotate, providing three clockwise and three counterclockwise axes.
const droneHubs=Array.from({length:6},(_,i)=>[1.526*Math.cos(i*pi/3),1.526*Math.sin(i*pi/3)])
const dronePitch=.294,dronePickupPitch=.348
let droneParts
function droneKit(){
 if(droneParts)return droneParts
 const body=new T.Group(),blade=new T.Group(),beacon=new T.Group(),sling=new T.Group()
 const ivory=0xfffbeb,ink=0x102644,cobalt=0x0757dc,saffron=0xffb016
 const glow=paint(0x44ffff,false),lamps=paint(0xfffbcc,false)
 const pod=(p,c,x,y,z,w,h,d,r)=>set(p,new T.Mesh(new RoundedBoxGeometry(w,h,d,1,r),paint(c)),x,y,z)
 const rim=(p,c,x,y,z,r,b)=>set(p,new T.Mesh(new T.TorusGeometry(r,b,7,32),paint(c)),x,y,z)
 // A friendly binocular face on the side the driver sees. The forward
 // gimbal has a glass eye, rubber bezel and a little ivory reflection.
 pod(body,ink,0,-.055,0,1.57,.67,1.21,.27)
 pod(body,ivory,0,.014,0,1.63,.62,1.26,.27)
 pod(body,cobalt,0,.196,0,1.58,.43,1.21,.21)
 pod(body,ivory,0,.368,0,.56,.119,.845,.059)
 pod(body,saffron,0,.393,0,.25,.089,.774,.042)
 pod(body,ink,0,.015,.605,1.226,.503,.165,.081)
 pod(body,saffron,0,-.317,.29,.63,.095,.45,.04)
 cylinder(body,ink,0,0,-.674,.255,.255,'z')
 cylinder(body,saffron,0,0,-.807,.222,.065,'z')
 cylinder(body,0x05336f,0,0,-.859,.173,.082,'z')
 orb(body,glow,.05,.055,-.90,.071,.067,.024)
 for(const s of [-1,1]){
  pod(body,glow,s*.097,.012,.699,.077,.183,.041,.019)
  pod(body,saffron,s*.151,-.102,.699,.056,.039,.039,.017)
  pod(body,glow,s*.812,.023,0,.04,.087,.58,.02)
  for(const j of [-1,1]){
   // Four suspension eyes stay level below the six pitched arms.
   const winch=group(body)
   winch.rotation.x=-dronePitch
   rod(winch,ink,[s*.642,-.12,j*.39],[s*.82,-.367,j*.632],.081)
   cylinder(winch,saffron,s*.82,-.376,j*.632,.11,.108)
  }
 }
 for(const [x,z] of droneHubs){
  rod(body,ink,[x*.31,0,z*.31],[x,.139,z],.131)
  rod(body,cobalt,[x*.31,.075,z*.31],[x,.202,z],.117)
  rod(body,saffron,[x*.44,.163,z*.44],[x,.279,z],.051)
  cylinder(body,ink,x,.173,z,.157,.32)
  cylinder(body,saffron,x,.251,z,.166,.13)
  cylinder(body,ivory,x,.343,z,.095,.136)
  orb(body,cobalt,x,.405,z,.105,.095,.105)
  // Leave air between the six guards so each disc reads at a distance.
  rim(body,ink,x,.263,z,.559,.059).rotation.x=pi/2
  rim(body,saffron,x,.349,z,.559,.068).rotation.x=pi/2
  rim(body,glow,x,.421,z,.559,.016).rotation.x=pi/2
  for(let k=0;k<3;k++){
   const a=TAU*k/3
   rod(body,ink,[x,.16,z],[x+.558*Math.cos(a),.262,z+.558*Math.sin(a)],.026)
  }
  orb(body,lamps,x*1.379,.29,z*1.379,.095,.067,.095)
 }
 const hook=set(body,new T.Mesh(new T.TorusGeometry(.154,.045,8,21,pi*1.57),paint(saffron)),0,-.537,.118)
 hook.rotation.z=pi*.5
 rod(body,saffron,[0,-.31,.118],[0,-.405,.118],.048)
 // One packed two-blade rotor is reused on all six shafts.
 for(const s of [-1,1]){
  pod(blade,ink,s*.25,0,0,.446,.043,.13,.02).rotation.x=s*.22
  pod(blade,ivory,s*.409,0,0,.078,.054,.133,.02).rotation.x=s*.22
 }
 // Twin rising chevrons below the pickup, with a dark edge against sky.
 for(const y of [-.36,.055]){
  for(const s of [-1,1]){
   pod(beacon,ink,s*.218,y,0,.685,.254,.156,.065).rotation.z=-s*.57
   pod(beacon,glow,s*.218,y,.061,.634,.151,.094,.038).rotation.z=-s*.57
  }
 }
 for(const [x,y,z] of droneEyes){
  const a=[Math.sign(x)*.82,3.72,Math.sign(z)*.632],b=[x,y,z]
  const point=t=>a.map((v,i)=>v+(b[i]-v)*t)
  rod(sling,ink,a,b,.038)
  rod(sling,saffron,point(.055),point(.945),.042)
  rod(sling,ink,point(.12),point(.157),.044)
  rod(sling,ink,point(.84),point(.876),.044)
  cylinder(sling,saffron,x,y,z,.096,.153)
 }
 for(const part of [body,blade,beacon,sling])packTourParts(part,true)
 droneParts={body,blade,beacon,sling}
 return droneParts
}

function droneFrame(p){
 const {body,blade}=droneKit(),craft=group(p),rotors=[]
 craft.add(body.clone())
 for(const [x,z] of droneHubs){
  const hub=group(craft,x,.391,z)
  hub.add(blade.clone())
  rotors.push(hub)
 }
 return {craft,rotors}
}
function spinDrone(rotors,t){
 for(let i=0;i<rotors.length;i++)rotors[i].rotation.y=(reduce?0:t*25)*(i%2?1:-1)+i*.87
}
export function makeDronePickup(parent){
 const g=group(parent),{craft,rotors}=droneFrame(g)
 const arrows=droneKit().beacon.clone()
 craft.scale.setScalar(.548)
 arrows.position.z=.49
 g.add(arrows)
 g.userData={craft,rotors,arrows}
 poseDronePickup(g,0)
 return g
}
export function poseDronePickup(g,time){
 const {craft,rotors,arrows}=g.userData
 const hover=reduce?0:Math.sin(3.7*time)
 craft.position.y=.286+.059*hover
 craft.rotation.set(dronePickupPitch,reduce?0:.095*Math.sin(2*time),hover*.036)
 arrows.position.y=-.35+hover*.079
 spinDrone(rotors,time)
}

// Each panel billows between adjacent suspension points. The lower edge
// curls down at the seams, with a continuous golden band above the hem.
function droneSilk(){
 const canopy=new T.Group(),segments=12,across=7
 const colors=[0xf43418,0xfffae1,0xff7208,0xfffae1]
 const silk=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.69})
 const profile=[0,.105,.21,.32,.43,.54,.65,.735,.826,.827,.875,.876,.949,.95,1]
 for(let n=0;n<segments;n++){
  const positions=[],indices=[],tints=[]
  const fabric=new T.Color(colors[n%4]),stripe=new T.Color(0xffbe23),hem=new T.Color(0xc92517)
  for(let i=0;i<profile.length;i++){
   const u=profile[i],phi=.047+1.373*u
   for(let j=0;j<=across;j++){
    const v=j/across,a=(n+v)*TAU/segments,b=Math.sin(pi*v)
    const radius=(2.35+.14*b)*Math.sin(phi)
    const h=1.57*Math.cos(phi)-.236+.168*b*Math.sin(pi*.74*u)
    positions.push(radius*Math.sin(a),h,radius*Math.cos(a))
    const c=(i===9||i===10?stripe:i>=13?hem:fabric)
    const light=.78+.22*b
    tints.push(c.r*light,c.g*light,c.b*light)
    if(!i||!j)continue
    const end=i*(across+1)+j,k=end-across-2
    indices.push(k,end-1,end,k,end,k+1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  canopy.add(new T.Mesh(geo,silk))
 }
 packTourParts(canopy)
 canopy.rotation.y=pi/segments
 orb(canopy,0xffb016,0,1.34,0,.214,.074,.214)
 return canopy
}

export function makeDroneRig(parent){
 const g=group(parent),{craft,rotors}=droneFrame(g),kit=droneKit()
 kit.canopy??=droneSilk()
 const sling=kit.sling.clone(),canopy=kit.canopy.clone()
 const lines=new T.InstancedMesh(pipe,paint(0x222444),12)
 lines.instanceMatrix.setUsage(T.DynamicDrawUsage)
 lines.frustumCulled=false
 g.add(sling,canopy,lines)
 g.userData={craft,rotors,sling,canopy,lines}
 poseDroneRig(g,0,0,0,0)
 return g
}

const droneRod=new T.Object3D(),droneUp=V(0,1,0),droneDelta=V()
function spreadDroneSilk(canopy,lines,chute){
 canopy.visible=lines.visible=chute>.001
 if(!canopy.visible||lines.userData.spread===chute)return
 lines.userData.spread=chute
 const radius=.106+.894*chute
 canopy.position.y=3.18+.545*chute
 canopy.scale.set(radius,.33+.67*chute,radius)
 for(let i=0;i<12;i++){
  const a=(i+.5)*TAU/12
  const x=Math.sin(a),z=Math.cos(a)
  const [ax,ay,az]=droneEyes[(x>0?1:0)+(z>0?2:0)]
  droneDelta.set(x*radius*2.323-ax,canopy.position.y-ay,z*radius*2.323-az)
  droneRod.position.set(ax,ay,az).addScaledVector(droneDelta,.5)
  droneRod.scale.set(.021,droneDelta.length(),.021)
  droneRod.quaternion.setFromUnitVectors(droneUp,droneDelta.normalize())
  droneRod.updateMatrix()
  lines.setMatrixAt(i,droneRod.matrix)
 }
 lines.instanceMatrix.needsUpdate=true
}

export function poseDroneRig(g,time,lift,release,chute){
 const {craft,rotors,sling,canopy,lines}=g.userData
 craft.visible=release<1
 if(craft.visible){
  const cross=T.MathUtils.smoothstep(lift,.27,.82)
  const rise=T.MathUtils.smoothstep(lift,0,.58)
  const away=T.MathUtils.smoothstep(release,.095,1)
  craft.position.set(0,1.48+2.62*rise+away*4.12,-2.65*(1-cross)-away*7.9)
  craft.rotation.x=dronePickupPitch*(1-rise)+dronePitch*rise+(reduce?0:.17*away)
  craft.scale.setScalar((.548+.452*rise)*(1-away*.65))
  spinDrone(rotors,time)
 }
 const extend=T.MathUtils.smoothstep(lift,.725,1)*(1-T.MathUtils.smoothstep(release,0,.21))
 sling.visible=extend>.001
 sling.scale.y=extend
 sling.position.y=3.72*(1-extend)
 spreadDroneSilk(canopy,lines,chute)
}
