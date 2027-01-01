// The centre pivot lets a stunt rotate around the rider, not the ground.
function chaseCraft(scene,c){
 const {air,id,slide}=c, plane=air&&id!==9&&!c.deep
 const root=group(scene),pivot=group(root,0,air?0:.82,0),frame=group(pivot,0,air?-.51:-.82,0)
 const shell=group(frame),body=group(shell),wheels=[]
 const rider=makeHero(id===9?'ship':id===4?'kayak':id===2?'swim':'rider')
 shell.add(rider.root)
 const gold=0xffbd18,blue=0x1160dd,white=0xfff9e8,navy=0x132444,red=0xff372b,steel=0xb0d0e2
 let prop
 const sides=[-1,1]
 function foil(p,color,outline,depth=.07){
  const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)))
  return mesh(p,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.028,bevelThickness:.028,bevelSegments:2}),color)
 }
 function coat(p){
  const m=batch(p)
  if(m)m.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.07})
 }
 if(!air&&!slide){
  // Off-road buggy. The hubs roll separately from the damped sprung mass.
  slab(body,navy,0,.6,0,1.76,.34,2.77,.34)
  slab(body,blue,0,.9,-.005,1.83,.43,2.71,.37)
  slab(body,gold,0,.922,-.03,1.62,.136,2.45,.32)
  orb(body,navy,0,.928,.1,.68,.153,.73)
  rider.root.position.set(0,.37,-.065)
  box(body,navy,0,.53,1.406,1.65,.168,.21)
  bar(body,steel,[-.82,.46,1.53],[.82,.46,1.53],.057)
  for(const k of sides){
   for(const j of sides){
    const carrier=group(frame,k*.986,.445,j*.87),tire=group(carrier)
    for(const [r,w,x,col] of [[.42,.423,0,0x162035],[.335,.444,0,navy],[.297,.46,0,gold],[.247,.48,0,0x134489],[.115,.497,0,steel]])
     cyl(tire,col,x,0,0,r,r,w,24).rotation.z=Math.PI/2
    for(let i=0;i<14;i++){
     const a=i*Math.PI/7
     const tread=box(tire,0x283041,0,.42*Math.cos(a),.42*Math.sin(a),.45,.05,.11)
     tread.rotation.x=a
     if(i%2)box(tire,white,k*.246,.174*Math.cos(a),.174*Math.sin(a),.022,.093,.052).rotation.x=a
    }
    batch(tire);wheels.push({carrier,tire,k,j})
    const arch=mesh(body,new T.TorusGeometry(.493,.075,6,16,Math.PI),blue,k*.967,.465,j*.87)
    arch.rotation.y=Math.PI/2
    arch.scale.z=2.8
    bar(body,steel,[k*.42,.58,j*.86],[k*.98,.44,j*.87],.081)
   }
   box(body,blue,k*.65,.832,1.26,.439,.28,.246)
   box(body,navy,k*.64,.806,1.401,.4,.213,.077)
   box(body,red,k*.64,.815,1.449,.322,.14,.04)
   box(body,0xffac63,k*.64,.854,1.472,.26,.027,.012)
   bar(body,navy,[k*.573,.92,1.016],[k*.631,1.257,1.296],.056)
   box(body,gold,k*.948,1.257,1.29,.075,.255,.432)
   box(body,white,k*.197,.728,1.374,.154,.301,.025)
   box(body,white,k*.197,.956,-.988,.154,.025,.55)
   bar(body,steel,[k*.358,.45,1.364],[k*.358,.426,1.587],.099)
   orb(body,navy,k*.358,.425,1.59,.074,.074,.018)
   orb(body,white,k*.634,.747,-1.31,.19,.121,.105)
  }
  box(body,blue,0,1.254,1.3,1.92,.102,.354)
  for(const k of sides)box(body,white,k*.197,1.312,1.3,.151,.02,.35)
  bar(body,navy,[.724,.9,.895],[.785,2.073,1.103],.021)
  orb(body,red,.785,2.073,1.103,.096,.096,.096)
 }else if(plane){
  // Gull-wing airframe with a long taper to the tailplane and striped tips.
  rider.root.scale.setScalar(.78)
  rider.root.position.set(0,.243,-.026)
  orb(body,blue,0,.46,-.199,.501,.444,1.592)
  orb(body,gold,0,.491,-.35,.508,.379,1.418)
  orb(body,navy,0,.789,.036,.361,.176,.602)
  orb(body,0x62ddd9,0,.813,-.514,.389,.263,.24)
  cyl(body,blue,0,.492,.973,.427,.102,1.98,24).rotation.x=-Math.PI/2
  const rudder=group(body,-.029,.493,1.721);rudder.rotation.y=-Math.PI/2
  foil(rudder,gold,[[-.509,0],[.025,.61],[.25,.67],[.268,0]])
  for(const k of sides){
   const wing=group(body,0,.52,-.324)
   wing.scale.x=k;wing.rotation.z=.071*k;wing.rotation.x=Math.PI/2
   foil(wing,blue,[[.21,-.51],[2.12,-.247],[2.35,-.116],[2.34,.184],[2.18,.31],[.197,.56]],.115)
   foil(wing,white,[[.47,-.432],[2.12,-.222],[1.94,-.117],[.47,-.26]],.012).position.z=-.034
   for(let j=0;j<2;j++)box(wing,j?gold:white,1.7+.31*j,.034,-.042,.169,.63,.041).rotation.z=.24
   box(wing,red,2.331,.046,-.036,.085,.263,.111)
   const fin=group(body,0,.543,1.62);fin.rotation.x=Math.PI/2;fin.scale.x=k
   foil(fin,blue,[[0,-.275],[.814,-.051],[.855,.169],[0,.249]])
   box(fin,white,.624,.05,-.046,.079,.301,.025).rotation.z=.28
  }
  prop=group(frame,0,.49,-1.766)
  for(const k of sides)orb(prop,navy,0,k*.358,0,.07,.432,.058)
  orb(prop,red,0,0,-.06,.204,.204,.243)
  batch(prop)
 }else if(id===3){
  // Small dual-runner wave sled.
  rider.root.position.y=-.044
  slab(body,blue,0,.26,0,1.35,.232,2.17,.61)
  slab(body,gold,0,.34,0,1.22,.166,2.152,.58)
  for(const k of sides){
   orb(body,red,k*.608,.251,.05,.153,.165,.978)
   bar(body,navy,[k*.48,.37,-.24],[k*.46,.616,-.456],.043)
   orb(body,white,k*.511,.22,.914,.11,.103,.147)
  }
  bar(body,white,[-.54,.616,-.456],[.54,.616,-.456],.048)
 }else if(c.deep){rider.root.position.y=-.24;rider.root.scale.setScalar(1.21)}
 coat(body)
 root.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true})
 const decal=new T.MeshBasicMaterial({map:contactMap(),color:0x121738,transparent:true,opacity:.64,depthWrite:false})
 const shadow=mesh(scene,new T.PlaneGeometry(1,1),decal)
 shadow.visible=id!==9
 function update(s,t,slope,yaw,tilt){
  const roll=s.vx/(air?20:55),shake=reduced.matches?0:s.impact
  const flip=s.trick&&slide&&!reduced.matches?smooth(s.flight/.78)*Math.PI*2:0
  root.position.set(c.cx(s.d)+s.x,c.base(s.d)+s.y,-s.d)
  root.rotation.set(0,-yaw-Math.atan2(s.vx,Math.max(15,s.speed))*.65,0)
  const pitch=air?Math.atan2(s.vy,19)*.77+(c.deep?0:smooth((s.d-c.length+56)/42)*.84):
    slope+(s.ground?.078*shake:Math.atan2(s.vy,26))
  pivot.rotation.set(pitch+flip,0,tilt-roll*(reduced.matches?.4:1),'ZXY')
  shell.position.y=-.128*shake
  if(wheels.length){
   shell.rotation.z=-.045*s.vx/8
   for(const w of wheels){
    w.tire.rotation.x=-s.d/.438
    w.carrier.rotation.y=w.j<0?-s.vx*.036:0
    w.carrier.position.y=.445+(s.ground?.012*Math.sin(s.d*2+w.k+w.j):-.083)
   }
  }
  if(prop)prop.rotation.z=t*32
  rider.animate(t,Math.min(1,s.speed/16),!s.ground,s.boost>0?1:0)
  const h=chaseFloor(c,s.d,s.x)
  shadow.position.set(root.position.x,c.base(s.d)+h+.055,-s.d)
  shadow.rotation.set(slope-Math.PI/2,0,tilt,'ZXY')
  shadow.scale.set(air?4:2.86,3.56,1)
  decal.opacity=.65/(1+Math.max(0,s.y-h)*.4)
  return frame
 }
 return update
}
