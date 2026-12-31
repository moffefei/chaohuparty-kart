// A jet lives on its own kart. Rendering a second viewport never advances
// a timer or shares a colour, even when the same car changes detail level.
export function jetProfile(car,clock,still=false){
 if(car.finish||car.done||car.hit>0||car.ban>0||car.drone)return
 const primed=clock<0&&car.launch>0
 if(!primed&&(clock<0||!(car.boost>0)))return
 const d=car.drift
 const style=primed?Number(car.launch>1)*2:d?.jet>0?d.jetLevel:0
 const thrust=primed?0:Math.min(1,car.boost/.2)*Math.min(1,Math.max(0,(car.speed-26)/15))
 const power=primed?.32:Math.min(1,car.boost/.14)
 const reach=primed?.32:still?.81:(.69+thrust*[1.44,1.17,1.68][style])*(.25+.75*power)
 return {style,primed,reach,width:(.48+.52*power)*(style===2?1.14:1),pull:still?0:thrust}
}

// Sweep a tight white core, a pleated mantle and two detached curls along
// the exhaust axis. Rings near the tip move more than those at the mouth.
function jetSurface(capacity){
 const pos=[],tri=[],form=[],sides=12,steps=14
 for(let layer=0;layer<4;layer++){
  const base=pos.length/3
  for(let i=0;i<=steps;i++)for(let j=0;j<sides;j++){
   const a=j*TAU/sides
   pos.push(Math.cos(a),Math.sin(a),i/steps)
   form.push(layer,Math.sin(3*a+.7),Math.cos(5*a))
   if(i===steps)continue
   const k=base+i*sides+j,l=base+i*sides+(j+1)%sides
   tri.push(k,l,k+sides,k+sides,l,l+sides)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('form',new T.Float32BufferAttribute(form,3))
 geometry.setIndex(tri)
 const params=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
 params.setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('jetData',params)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec3 form;
   attribute vec4 jetData;
   varying vec4 paint;
   void main(){
    float layer=form.x, u=position.z, t=jetData.x, signX=jetData.y;
    float style=jetData.z, flex=jetData.w;
    bool blue=style==1., gold=style==2.;
    vec3 rim=blue?vec3(.02,.20,1.):gold?vec3(1.,.36,.015):vec3(1.,.09,.012);
    vec3 hot=blue?vec3(.06,.96,1.):gold?vec3(1.,.95,.12):vec3(1.,.65,.045);
    vec3 core=blue?vec3(.91,1.,1.):vec3(1.,1.,.87);
    float wave=sin(t-10.*u+layer*1.6);
    float ripple=.11*form.y*wave+.075*form.z*cos(t*.65-15.*u);
    float lengthScale=1.+flex*(.053*sin(t*.77)+.047*wave+.075*form.y);
    float r=(.12+.26*sin(u*3.14159))*(1.-u*u);
    float z=u;
    vec2 off=vec2(0.);
    if(layer==0.){
     float heat=clamp(.05+.92*u+.17*form.y+flex*.15*wave,0.,1.);
     paint=vec4(mix(hot,rim,heat),.96-.46*u*u);
    }else if(layer==1.){
     z*=.76;
     r*=.62;
     paint=vec4(mix(core,hot,smoothstep(.36,1.,u)),1.-.34*u*u);
    }else{
     float side=layer==2.?-1.:1.;
     z=.14+u*(.55+.082*side+.085*flex*wave);
     off=vec2(side*(.09+.245*sin(2.3*u)),.082+.09*u);
     r*=.31;
     paint=vec4(mix(hot,rim,u),.94-.52*u);
    }
    z*=lengthScale;
    off+=vec2(signX*.058*sin(5.*z-t*.6),.048*wave)*flex*z;
    vec3 p=vec3(off+position.xy*r*(1.+ripple),z);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   }`,
  // Specify the palette in display space, independent of the sun and fog.
  fragmentShader:`varying vec4 paint;
   void main(){gl_FragColor=paint;}`
 })
 return {geometry,material,params}
}

let jetPool
function makeJetPool(){
 // Two extra nozzles for the annual wing upgrade. Even ten drivers
 // firing together use three draws, without adding any dynamic lights.
 const capacity=maxGrid*2+2
 const root=group(world),scratch=new T.Object3D(),color=new T.Color()
 function bank(g,m,n,order){
  const mesh=new T.InstancedMesh(g,m,n)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.renderOrder=order
  mesh.frustumCulled=false
  root.add(mesh)
  return mesh
 }
 const {geometry,material,params}=jetSurface(capacity)
 const fire=bank(geometry,material,capacity,3)
 const halo=texture((c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  for(const [r,a] of [[0,1],[.25,.59],[.58,.19],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 },64,64,true)
 halo.blending=T.AdditiveBlending
 const light=bank(plane,halo,capacity*2,2)
 const sparks=bank(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),capacity*9,4)
 function put(model,obj,x,y,z,w,h,l,rx,ry,tint){
  scratch.position.set(x,y,z);scratch.scale.set(w,h,l)
  scratch.rotation.set(rx,ry,0,'YXZ')
  scratch.updateMatrix()
  obj.setMatrixAt(obj.count,scratch.matrix.premultiply(model.matrix))
  if(tint!==undefined)obj.setColorAt(obj.count,color.setHex(tint))
  obj.count++
 }
 function emit(model,c,jet,time,main,near,wing=false){
  const {style,primed}=jet
  model.updateMatrix()
  const size=jet.width*(wing?.76:near?1:.83)
  const compact=innerHeight<=520&&camera.aspect>1.3
  const reach=jet.reach*(wing?.79:near?(compact?.79:1):.86)
  const glow=[0xff5814,0x138aff,0xff9a18][style]
  const count=reduce||primed||!near?0:wing?3:style===2?9:6
  const y=wing?1.29:main?.588:.56,z=wing?1.84:main?1.89:1.85
  for(const side of [-1,1]){
   const x=side*(wing?1.433:main?.506:.55)
   const phase=reduce?0:time*16+c.id*1.75+side*1.13
   const angle=side*(wing?.034:.114)-c.steer*.055
   params.setXYZW(fire.count,phase,side,style,reduce?0:1)
   put(model,fire,x,y,z,size,size,reach,-.04,angle)
   const radius=(primed?.78:1.42)*size
   put(model,light,x,y,z+.129,radius,radius,1,-.39,0,glow)
   if(!wing&&!primed&&near&&!c.jumpHeight&&!c.fairLift&&!c.detour?.height)
    put(model,light,x,.098,z+reach*.44,size*1.72,reach*1.94,1,-pi/2,angle,glow)
   for(let i=0;i<count;i++){
    const q=(time*(2.15+.146*(i%4))+i*.618+c.id*.14+side*.16+1)%1
    const spread=angle+.17*Math.sin(i*4.4+side)
    const width=size*(.018+.019*(i%3))*(1-q*q)
    const dist=reach*(.18+q*1.17),arc=.18+.32*(i%3)
    const height=arc*q*(1-q)*3.2
    put(model,sparks,x+spread*dist,y+height,z+dist,width,width,width*(2+i%4),
     (2*q-1)*arc,spread,i%3===1?glow:style===1?0xc7ffff:0xffef9e)
   }
  }
 }
 return {root,fire,params,emit}
}

function drawJets(driver,time,shared,profile){
 if(jetPool)jetPool.root.visible=false
 if(!state.running||state.done||onTrip)return
 let active=false
 for(const c of cars){
  const main=c===driver,model=main?kart:rivals[c.id]
  if(!model.visible||main&&driver.cockpit&&!shared)continue
  if(!main&&!shared&&(c.s-driver.s>76||driver.cockpit&&c.s-driver.s<5))continue
  const jet=main?profile:jetProfile(c,time,reduce)
  if(!jet)continue
  const pool=jetPool??=makeJetPool()
  if(!active){
   active=true
   pool.root.visible=true
   for(const mesh of pool.root.children)mesh.count=0
  }
  pool.emit(model,c,jet,time,main,main||shared)
  if(main&&evo?.gear[2]&&evo.active>0)pool.emit(model,c,jet,time,true,true,true)
 }
 if(!active)return
 jetPool.params.needsUpdate=true
 for(const mesh of jetPool.root.children){
  mesh.visible=mesh.count>0
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}

// One reusable burst per live projectile. The fuse and the burst never
// coexist, so they share their instance buffer. Collision stays in race.mjs.
const impactStamp=new T.Object3D(),impactInk=new T.Color()
const impactHalo=new T.RingGeometry(.934,1,40)
function makeImpact(){
 const root=group(world),bomb=bombModel(root)
 const bits=new T.InstancedMesh(gem,paint(0xffffff,false),26)
 bits.instanceMatrix.setUsage(T.DynamicDrawUsage)
 bits.frustumCulled=false
 root.add(bits)
 const wave=new T.Mesh(impactHalo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}))
 wave.rotation.x=-pi/2
 wave.position.y=-1.36
 root.add(wave)
 function stamp(x,y,z,w,h,l,tint,a=0){
  impactStamp.position.set(x,y,z)
  impactStamp.rotation.set(0,a,0)
  impactStamp.scale.set(w,h,l)
  impactStamp.updateMatrix()
  bits.setMatrixAt(bits.count,impactStamp.matrix)
  bits.setColorAt(bits.count++,impactInk.setHex(tint))
 }
 function pose(f,boom,blocked,cockpit){
  bomb.visible=!boom
  wave.visible=boom
  bits.count=0
  if(!boom&&!reduce){
   for(let i=0;i<7;i++){
    const q=(f*4.2+i*.618)%1,a=i*2.4,w=.061*(1-q)
    stamp(.26+.37*q*Math.cos(a),1.06+.54*q,.37*q*Math.sin(a),w,w*1.62,w,i%2?0xff741b:0xffef78)
   }
  }
  if(boom){
   const reach=(cockpit?.62:1)*(reduce?1.24:.52+2.54*(1-(1-f)**3))
   const tint=blocked?0x48f2ff:0xff7518
   wave.material.color.setHex(blocked?0x5ffeff:0xffd556)
   wave.material.opacity=(1-f)*.86
   wave.scale.setScalar(reach)
   if(!reduce)for(let i=0;i<26;i++){
    const a=i*2.4,arc=i%5*.31
    const spark=i>=10
    const r=reach*(spark?.72+.13*(i%4):.42+.05*(i%3))
    const w=(cockpit?.57:1)*(spark?.092:blocked?.19:.39+.052*(i%3))*(1-f)**1.28
    const y=4*f*(1-f)*arc-.5+(spark?0:f*.67)
    const hot=i%3===0?0xfff6ac:i%3===1?0xffbc22:tint
    const ink=blocked?(i%3?tint:0xe3ffff):!spark&&f>.39?0xe79773:hot
    stamp(Math.sin(a)*r,y,Math.cos(a)*r,w,w*1.18,w*(spark?4.8:1.35),ink,a)
   }
  }
  bits.visible=bits.count>0
  if(bits.visible){
   bits.instanceMatrix.needsUpdate=true
   bits.instanceColor.needsUpdate=true
  }
 }
 root.userData.pose=pose
 return root
}
