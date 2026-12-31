// Side scenes for the second half of the route. Keep all moving parts on
// simulation time so pausing or revisiting a chapter is deterministic.
export function future(root,id){
 const still=group(root),motion=[]
 const pi=Math.PI,turn=2*pi,sides=[-1,1],sin=Math.sin,cos=Math.cos
 const snow=0xfffcf1,ink=0x193556,steel=0x6594b2,sky=0x36d9ed,sun=0xffc636
 const coral=0xf04a42,cobalt=0x206ede,aqua=0x00afae
 const stone=(p,c,x,y,z,w,h,d)=>mesh(p,shape('stone-city',()=>new T.IcosahedronGeometry(1,0)),c,x,y,z).scale.set(w,h,d)
 function moving(x,y,z,build){
  const g=group(root)
  build(g)
  batch(g)
  g.position.set(x,y,z)
  return g
 }
 // Rounded, tapered sections. The stacked profiles also give small buildings
 // a readable silhouette in the background of a portrait view.
 function profile(parent,color,x,y,z,points,n=24){
  const geo=shape('city-profile'+[points,n],()=>new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),n))
  return mesh(parent,geo,color,x,y,z)
 }
 function twig(parent,c,a,b,r){
  const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start)
  const m=cyl(parent,c,...start.addScaledVector(delta,.5).toArray(),r*.5,r,delta.length(),5)
  m.quaternion.setFromUnitVectors(upVector,delta.normalize())
 }
 function grove(x,y,z,size,i){
  const g=group(still,x,y,z)
  g.scale.setScalar(size)
  g.rotation.y=i*2.4
  const wood=0x734732
  twig(g,wood,[0,-.2,0],[.09,1.5,.08],.21)
  if(i%3===0||z<-24){
   // Three scalloped skirts taper into the top of each cedar.
   for(let j=0;j<3;j++){
    const node=group(g,0,.87+j*.65,0)
    node.rotation.y=.53*j
    const tree=profile(node,[0x126855,0x148b64,0x5ebc58][j],0,0,0,
     [[.06,-.04],[1.05,0],[.74,.34],[0,1.53]],7)
    tree.scale.setScalar(1-j*.165)
   }
   return
  }
  const tones=i%7===1&&id===5?[0xd14d26,0xf68329,0xffc14c]:[0x126d57,0x229957,0x7fca38]
  const willow=id===7&&i%2&&z>-17
  // The top and shaded underside of each crown share an uneven rim.
  for(let j=0;j<4;j++){
   const a=turn*j/3,X=j===3?.1:.66*cos(a),Z=j===3?0:.6*sin(a),Y=1.88+(j===3?.91:j*.21)
   twig(g,wood,[.06,.9+j*.13,0],[X,Y,Z],.122)
   const crown=group(g,X,Y,Z)
   const leaf=profile(crown,tones[j===3?2:j%2],0,0,0,[[0,-.53],[.78,-.21],[.8,.18],[.5,.48],[0,.56]],7)
   leaf.rotation.z=.32*sin(a)
   if(j<3)profile(crown,tones[2],-.17,.37,.07,[[.47,-.13],[.51,.06],[0,.34]],6)
   if(willow&&j<3)for(let n=0;n<5;n++){
    const angle=a+(n-2)*.41
    const drape=profile(crown,n%2?0x76b934:0x99cf45,.69*cos(angle),.05,.69*sin(angle),[[0,-1.45],[.1,-.46],[.16,0],[0,.19]],5)
    drape.scale.y=.63+.23*cos(n*2.4+j)
   }
  }
 }
 function tower(x,y,z,w,d,floors,accent){
  const g=group(still,x,y,z),h=floors*1.29
  g.scale.set(w/5,1,d/5)
  const high=id===8&&z<-34
  g.rotation.y=sin(z)*.28
  const steelBlue=high?0x2664a2:0x125485
  const radius=2.42
  // Glass curtain wall with horizontal ribbons of light and a crown.
  cyl(g,steelBlue,0,h*.5,0,radius-.18,radius,h,14)
  for(let j=0;j<floors;j++){
   const r=radius-.18*j/floors
   cyl(g,j%3===0?sky:snow,0,j*1.29+.1,0,r+.075,r+.18,.23,14)
  }
  for(let j=0;j<14;j++){
   const a=turn*j/14,frame=group(g)
   frame.rotation.y=a
   box(frame,j%3?0x528eb4:snow,0,h*.5,radius-.055,j%3?.086:.34,h,.28).rotation.x=-.022
   if(j%3===0)box(frame,accent,0,h*.5,radius+.114,.12,h-.18,.14).rotation.x=-.022
  }
  profile(g,snow,0,h,0,[[2.26,-.26],[2.65,-.02],[2.65,.15],[2.05,.26],[0,.26]],14)
  cyl(g,accent,0,h+.38,0,1.84,1.93,.29,14)
  cyl(g,ink,0,h+.58,0,1.48,1.7,.19,14)
  if(high)cyl(g,steel,0,h+1.33,0,.04,.15,1.52,6)
 }
 function observatory(parent,x,y,z,r,angle){
  const g=group(parent,x,y,z)
  g.scale.setScalar(r)
  g.rotation.y=angle
  // A ribbed split-shell roof opening onto a telescope.
  for(const side of sides){
   const cap=group(g)
   cap.rotation.y=side*pi/2
   mesh(cap,new T.SphereGeometry(1,16,9,.18,pi-.36,0,pi*.5),0x85c3db)
   for(let j=0;j<5;j++){
    const az=.18+j*(pi-.36)/4
    mesh(cap,new T.SphereGeometry(1.014,2,8,az-.023,.046,0,pi*.5),j%4?snow:cobalt)
   }
  }
  mesh(g,new T.SphereGeometry(.954,20,8,0,turn,0,pi*.5),ink)
  const scope=group(g)
  scope.rotation.x=.94
  cyl(scope,steel,0,.98,0,.126,.149,.57,12)
  cyl(scope,ink,0,1.24,0,.179,.179,.18,12)
  cyl(scope,sky,0,1.34,0,.131,.127,.026,12)
  for(let k=0;k<18;k++){
   const a=k*turn/18
   box(g,k%3?0x498bac:sun,1.04*sin(a),-.19,1.04*cos(a),.18,.11,.11).rotation.y=a
  }
 }
 if(id===5){
  // A suspended cabin counter-rotates at every spoke. The coaster curves
  // are sampled for both rails and riders, so the cars stay on the track.
  const colours=[coral,sun,0xf563ac,cobalt,aqua],x=-7,y=4.5,z=-29,r=6.1
  // A promenade and its ornamental pond sit below the flight corridor.
  for(const s of sides){
   box(still,0xffdba1,5.9*s,-2.915,-10,2.46,.086,36)
   for(let i=0;i<4;i++){
    const z=5-i*10
    box(still,0xffdba1,5.2*s,-2.89,z,10.42,.09,2.22)
    for(const k of sides){
     const x=3.7*s,b=z+1.94*k
     cyl(still,0xfef3d1,x,-2.74,b,1.01,.93,.37,10)
     cyl(still,0x23a969,x,-2.49,b,.86,.96,.26,10)
     for(let j=0;j<5;j++){
      const a=turn*j/5
      stone(still,colours[i],x+.53*sin(a),-2.31,b+.53*cos(a),.28,.24,.28)
     }
    }
   }
  }
  for(const [r,h,c] of [[4.64,.17,0xe6c389],[3.68,.27,snow],[3.39,.31,0x38cbdc],[1.03,.53,snow],[.85,.57,sky]])
   cyl(still,c,0,-3+h/2,-10,r,r,h,32)
  for(let j=0;j<14;j++){
   const a=turn*j/14
   orb(still,0xaaffff,2.42*sin(a),-2.56,-10+2.42*cos(a),.19,.39,.19)
  }
  for(const s of sides){
   box(still,0xffd9a4,15*s,-2.94,-11,11,.09,47)
   for(let j=0;j<14;j++){
    const inner=j%2&&(s<0?j!==5:j===1||j>9)
    grove((inner?10.5:19)*s,-2.9,8-3.14*j,.68+(j%4)*.16,j)
   }
   for(const n of sides)bar(still,aqua,[x+3.8*n,-3,z+s*1.05],[x,y,z+s*.55],.29)
  }
  const wheel=moving(x,y,z,g=>{
   for(const s of sides)ring(g,coral,0,0,.42*s,r,.18)
   ring(g,snow,0,0,0,r*.77,.12)
   ring(g,sun,0,0,.13,r*.32,.25)
   for(let j=0;j<16;j++){
    const a=j*turn/16
    bar(g,snow,[0,0,0],[r*cos(a),r*sin(a),0],.09)
    bar(g,sun,[r*cos(a),r*sin(a),-.59],[r*cos(a),r*sin(a),.59],.12)
   }
   orb(g,coral,0,0,0,1.35,1.35,1.05)
   orb(g,sun,0,0,.76,.82,.82,.52)
  })
  motion.push(t=>{wheel.rotation.z=t*.25})
  for(let j=0;j<16;j++){
   const colour=colours[j%5],cab=moving(x,y,z+.75,g=>{
    bar(g,ink,[0,0,0],[0,-.35,0],.05)
    cyl(g,colour,0,-.38,0,.18,.68,.25,10)
    cyl(g,ink,0,-.76,0,.56,.55,.56,10)
    cyl(g,colour,0,-1.28,0,.65,.46,.48,10)
    cyl(g,snow,0,-1.04,0,.65,.65,.083,10)
    box(g,sky,.18,-.75,.51,.2,.33,.052)
   })
   motion.push(t=>{
    const a=t*.25+j*turn/16
    cab.position.set(x+r*cos(a),y+r*sin(a),z+.75)
    cab.rotation.z=.09*sin(j+t*1.7)
   })
  }
  const curve=new T.CatmullRomCurve3([[-14,0,7],[-18,4,-2],[-14,.35,-14],[-17,6,-23],[-11,1,-36],
    [6,6,-35],[14,.5,-25],[15,5,-17],[13,1,-9],[17,6,3],[14,.5,11],[0,0,18]].map(v=>new T.Vector3(...v)),true)
  const up=new T.Vector3(0,1,0)
  const track=u=>{
   const p=curve.getPointAt(u),d=curve.getTangentAt(u),n=d.clone().cross(up).normalize()
   return {p,d,rail:s=>p.clone().addScaledVector(n,s*.62)}
  }
  for(const s of sides){
   const line=Array.from({length:104},(_,i)=>track(i/104).rail(s))
   mesh(still,new T.TubeGeometry(new T.CatmullRomCurve3(line,true),180,.116,6,true),coral)
  }
  for(let j=0;j<94;j++){
   const {p,rail}=track(j/94)
   bar(still,sun,rail(-1).toArray(),rail(1).toArray(),.108)
   if(j%3===0){
    const foot=[p.x,-3,p.z]
    bar(still,cobalt,foot,p.toArray(),.16)
    cyl(still,ink,p.x,-2.8,p.z,.35,.51,.42)
   }
  }
  for(let j=0;j<4;j++){
   const car=moving(0,0,0,g=>{
    box(g,colours[j%5],0,.6,0,1.65,.91,1.9)
    box(g,ink,0,1.19,.55,1.32,.6,.4)
    for(const s of sides)orb(g,snow,.48*s,.62,-.97,.13,.13,.06)
   })
   motion.push(t=>{
    const {p,d}=track((t*.046+1-j*.016)%1)
    car.position.copy(p)
    car.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),d)
   })
  }
  // A little Huizhou street tucked under the eastern track.
  for(let j=0;j<4;j++){
   const hall=group(still,10.94,-2.9,-7.5-4.15*j)
   hall.rotation.y=-.31
   const h=2.73+.46*(j%2)
   box(hall,snow,0,h/2,0,3.1,h,3.35)
   for(const s of sides){
    box(hall,ink,.82*s,h+.31,0,1.96,.23,3.58).rotation.z=-s*.38
    box(hall,0x6d382b,.61*s,h*.53,1.71,.71,1.49,.1)
    box(hall,coral,.99*s,h*.53,1.78,.12,1.83,.1)
    orb(hall,coral,1.21*s,h-.56,1.88,.24,.31,.24)
    for(let k=0;k<3;k++){
     const height=h+.37+.31*k,w=3.4-k*1.02
     box(hall,snow,0,height-.37,1.71*s,w,.73,.17)
     box(hall,ink,0,height,1.71*s,w+.21,.12,.28)
    }
   }
  }
  // The plaza fountain has a tiered stone lip and parabolic water jets.
  profile(still,snow,0,-2.53,-10,[[.91,0],[.74,.22],[.35,.39],[.33,.9],[1.04,1.29],[1.11,1.48],[0,1.48]],28)
  cyl(still,sky,0,-1.02,-10,.93,.91,.1,24)
  for(let j=0;j<10;j++){
   const a=j*turn/10
   const line=[]
   for(let k=0;k<=8;k++){
    const u=k/8,r=.42+2.16*u
    line.push(new T.Vector3(r*cos(a),-1.02+3.39*u-5.07*u*u,-10+r*sin(a)))
   }
   mesh(still,new T.TubeGeometry(new T.CatmullRomCurve3(line),10,.052,5,false),0xaaffff)
   const tile=group(still,0,-2.8,-10)
   tile.rotation.y=a
   box(tile,0xda7c52,4.1,.005,0,.71,.08,.57).rotation.y=pi/4
  }
  // Open-sided merry-go-rounds with scalloped skirts, brass finials
  // and miniature horses suspended on a rotating turntable.
  for(const [a,b,radius,colour] of [[9.8,-30,4.2,0xf563ac],[-11.86,-8,3.72,coral],[11.78,-2,2.92,cobalt]]){
   const tent=group(still,a,-2.94,b)
   tent.scale.setScalar(radius/3.1)
   profile(tent,ink,0,0,0,[[2.9,0],[2.93,.22],[2.8,.37],[0,.38]],32)
   for(const [c,y,r,h] of [[sun,.19,2.97,.12],[colour,.34,2.82,.21],[0xffe0a2,.5,2.69,.13],
    [snow,1.86,.69,2.8],[sun,.76,.83,.18],[sun,2.98,.81,.27],[colour,3.28,3,.51],[sun,3.56,3.09,.122]])
    cyl(tent,c,0,y,0,r,r,h,32)
   for(let j=0;j<20;j++){
    const a=j*turn/20
    const sector=group(tent)
    sector.rotation.y=a
    mesh(sector,new T.LatheGeometry([[3.16,3.59],[2.58,3.76],[1.39,4.26],[.62,4.84],[.17,5.7]]
     .map(([r,y])=>new T.Vector2(r,y)),2,-pi/20,turn/20),j%2?snow:colour)
    const scallop=cyl(sector,j%2?snow:colour,0,3.03,2.97,.48,.48,.13,12)
    scallop.rotation.x=pi/2;scallop.scale.x=1.03
    stone(sector,0xffef9b,0,3.28,3.04,.139,.16,.139)
    if(j%2===0){
     cyl(sector,0xb36232,0,1.79,.69,.08,.11,2.53,8)
     cyl(sector,sun,0,1.79,2.65,.045,.058,2.53,8)
    }
   }
   profile(tent,sun,0,5.6,0,[[.12,0],[.29,.17],[.17,.4],[.04,.48],[.04,1.17]],12)
   box(tent,colour,.43,6.51,0,.84,.44,.05)
   const carousel=moving(a,-2.94,b,g=>{
    for(let j=0;j<7;j++){
     const axle=group(g)
     axle.rotation.y=j*turn/7
     cyl(axle,0xe39b26,0,1.79,1.87,.053,.053,2.58,7)
     const horse=group(axle,0,1.36+.21*cos(j*3.5),1.89)
     const coat=j%2?0xffe8be:snow
     const trim=colours[(j+1)%5]
     const pillow=(c,x,y,w,h,d)=>{
      const m=mesh(horse,shape('carousel',()=>new T.SphereGeometry(1,7,5)),c,x,y,0)
      m.scale.set(w,h,d)
      return m
     }
     pillow(coat,0,0,.57,.283,.24)
     pillow(coat,.36,.28,.165,.34,.172).rotation.z=-.28
     pillow(coat,.53,.51,.29,.156,.154).rotation.z=-.41
     pillow(trim,.25,.39,.084,.31,.17).rotation.z=-.5
     pillow(trim,-.51,-.09,.093,.38,.123).rotation.z=-.5
     pillow(trim,-.08,.143,.286,.174,.258)
     for(const s of sides)bar(horse,coat,[.33*s,0,0],[.56*s,-.44,0],.081)
    }
   })
   carousel.scale.copy(tent.scale)
   motion.push(t=>{carousel.rotation.y=.54*t})
  }
  for(const s of sides)for(let j=0;j<7;j++){
   const z=3.4-j*4.35
   const lamp=group(still,7.54*s,-2.9,z)
   profile(lamp,ink,0,0,0,[[.26,0],[.21,.37],[.08,.56],[.067,2.49],[.28,2.57]],8)
   profile(lamp,0xffdf83,0,0,0,[[.22,2.52],[.29,2.69],[.28,3.01],[.17,3.15]],8)
   cyl(lamp,ink,0,3.18,0,.079,.38,.28,8)
   box(lamp,0xf2a648,0,2.31,0,1.62,.077,.078)
   for(const k of sides){
    box(lamp,j%2?0xe15a69:0x1b99ae,.48*k,1.78,0,.56,.99,.069)
    box(lamp,snow,.48*k,1.8,.042,.28,.28,.019).rotation.z=pi/4
   }
  }

  sign(root,'合肥融创乐园',2.8,1.28,-27.9,7.7,1.56,'#b42655','#fffce9')
  for(const a of [0,5.6])cyl(still,sun,a,-.9,-28,.13,.17,4.3)
 }
 if(id===6){
  // Low platform screen doors, change-of-material strips and local
  // wayfinding. The canopy leaves the whole central play lane visible.
  const enamel=0x183c5a,signal=0xf22e46
  const glass=new T.MeshStandardMaterial({color:0x61c6ea,transparent:true,opacity:.26,depthWrite:false,roughness:.16})
  for(const side of sides){
   const x=8.7*side
   mesh(root,new T.BoxGeometry(.034,1.53,34.89),glass,x,.994,-8.5)
   for(const [y,c,w,h] of [[.24,enamel,.23,.46],[.56,steel,.09,.07],[1.04,signal,.095,.12],[1.7,enamel,.17,.15],[1.8,snow,.19,.06]])
    box(still,c,x,y,-8.5,w,h,35)
   box(still,0x27658c,side*6.93,.026,-8.5,.16,.019,34.84)
   for(let j=0;j<14;j++){
    const z=7.75-2.5*j
    box(still,steel,x,.96,z,.21,1.55,.13)
    if(j%2===0){
     box(still,enamel,x,1.02,z,.29,1.97,.53)
     box(still,0x5bffe4,x,1.96,z,.31,.12,.41)
     box(still,snow,x-side*.16,.94,z,.04,.43,.34)
    }else{
     for(const k of sides){
      const mark=box(still,0xffe9be,side*8.14,.056,z+k*.76,.52,.018,.085)
      mark.rotation.y=side*k*.65
     }
    }
   }
   for(let j=0;j<6;j++){
    const z=3.8-j*5.2
    const truss=group(still,side*13.51,0,z)
    truss.scale.x=side
    for(const [y,r,c,h] of [[.01,.53,ink,1],[2.51,.36,0x56758a,4.8],[4.5,.43,signal,.49],[4.94,.56,steel,.44]])
     cyl(truss,c,0,y,0,r,r,h,8)
    box(truss,steel,-1.28,5.48,0,4.68,.44,.49)
    box(truss,snow,-2.06,5.23,0,2.8,.093,.29)
    bar(truss,ink,[-.23,3.58,0],[-2.1,5.48,0],.16)
    if(j!==0&&j!==4)continue
    // Line badges project inwards from the wall, above the train roofs.
    const badge=group(root,side*9.26,3.94,z-2.55)
    badge.rotation.y=-side*.73
    sign(badge,'1 号线',0,0,0,2.61,1.06,'#d01d3a','#ffffff')
    const bracket=group(badge)
    box(bracket,ink,0,0,-.12,2.8,1.25,.16)
    for(const k of sides)bar(bracket,steel,[.88*k,.58,-.15],[.88*k,1.62,-.15],.07)
    batch(bracket)
   }
   for(const [x,y,c,h,w] of [[13.45,5.84,0x335472,.69,4.69],[11.7,5.45,snow,.17,.36],[10.78,5.83,signal,.22,.19],[9.75,5.56,steel,.21,.16]])
    box(still,c,x*side,y,-8.5,w,h,35)
   for(let j=0;j<7;j++){
    const z=5-j*5
    cyl(still,ink,7.34*side,.15,z,.35,.37,.3,12)
    cyl(still,steel,7.34*side,1.31,z,.226,.23,.97,12)
    cyl(still,ink,7.34*side,1.95,z,.238,.238,.22,12)
   }
  }
  // Recessed equipment covers and paired direction markers, clear of
  // the red boss telegraph in the middle of the floor.
  for(const side of sides){
   for(let j=0;j<7;j++){
    const pad=group(still,side*5.96,.035,5.63-j*4.8)
    box(pad,0x89adb9,0,0,0,.78,.036,1.66)
    for(let k=0;k<6;k++)box(pad,0x557990,0,.025,.56-k*.224,.57,.024,.099)
   }
   for(let j=0;j<6;j++){
    const arrow=group(still,side*2,.029,7.01-j*5.43)
    for(const k of sides)box(arrow,0x73a2b6,.18*k,0,0,.51,.027,.13).rotation.y=-k*.72
   }
  }
  for(let j=0;j<28;j++){
   const x=(j-13.5)*.47
   box(still,0xaac5d4,x,2.7,-27.84,.39,5.4,.08)
   box(still,0xfff9cd,x,5.98,-27.72,.42,.22,.26)
  }

  // Underground cutaway. The wells, rails and tunnel mouths sit outside
  // the platform. The trains never cross the pedestrian play space.
  const red=0xe52443,wall=0x354866
  box(still,ink,0,-2.6,-13,36,1.2,77)
  for(const s of sides){
   const x=s*11.43
   box(still,wall,15*s,2,-13,1,8,77)
   box(still,0xbad9e2,14.43*s,1.06,-12,.19,3.9,66)
   for(const [y,c,h] of [[5.23,sky,.25],[3.38,snow,.21],[2.53,red,.34],[.36,steel,.68]])
    box(still,c,14.29*s,y,-12,.17,h,69)
   for(let j=0;j<36;j++){
    const z=14-1.65*j
    box(still,0x566579,x,-1.6,z,3.88,.33,.45)
    if(j%3===0){
     box(still,steel,14.05*s,2.35,z,.34,8.52,.4)
     box(still,snow,13.85*s,4.18,z-2.5,.8,.28,4.55)
    }
    if(z<9&&z>-26)box(still,sun,s*9.04,.036,z,.36,.07,1.41)
   }
   box(still,0x8395ad,s*9.04,-1,-8.5,.42,2,35)
   for(const u of sides)box(still,0xb0c1ce,x+u*.93,-1.31,-12,.21,.28,72)
   for(let j=0;j<7;j++){
    const z=-28-3.6*j
    ring(still,j===0?0x8699ac:wall,x,1.13,z,3.43,.37)
    for(const k of sides)box(still,sun,x+2.49*k,1.4,z,.14,.23,.63)
   }
   box(still,0x101a32,x,1,-51,8,7,1)
   const train=moving(x,0,0,g=>{
    for(let j=0;j<4;j++){
     const z=-j*10.9
     box(g,ink,0,-.47,z,2.92,1.43,10.1)
     box(g,snow,0,1.03,z,3.66,3.42,10.49)
     box(g,red,0,.32,z,3.72,.34,10.51)
     box(g,0xd4e5ed,0,2.79,z,3.46,.26,10.34)
     box(g,steel,0,2.97,z,2.13,.34,5.01)
     for(const k of sides){
      box(g,red,1.69*k,2.7,z,.31,.21,10.55)
      for(let i=-3;i<=3;i++){
       const door=Math.abs(i)===2,y=door?.77:1.48
       box(g,door?steel:ink,1.839*k,y,z+i*1.42,.07,door?2.8:1.11,1.22)
       box(g,door?ink:0x37678c,1.884*k,1.48,z+i*1.42,.05,.88,.99)
       if(door)box(g,snow,1.916*k,.77,z+i*1.42,.047,2.8,.069)
      }
     }
    }
    for(const end of sides){
     const cab=group(g,0,0,end>0?0:-3*10.9)
     if(end<0)cab.rotation.y=pi
     // Rounded nose, wrapped windscreen, light wells, wipers and skirt.
     const cap=(c,y,z,w,h,d)=>{
      const m=mesh(cab,shape('tram-window',()=>new T.SphereGeometry(1,22,13)),c,0,y,z)
      m.scale.set(w,h,d)
      return m
     }
     cap(red,1.04,5.09,1.85,1.78,1.24)
     cap(0x0c213e,1.46,5.58,1.739,1.22,.89)
     cap(0x214665,1.43,5.63,1.638,1.09,.872)
     cap(ink,.031,5.78,1.63,.294,.61)
     box(cab,ink,0,2.11,6.312,1.17,.34,.11)
     box(cab,sun,0,2.11,6.38,.86,.132,.03)
     for(const k of sides){
      orb(cab,ink,k*1.097,.413,6,.423,.241,.2)
      orb(cab,end>0?0xfff3a1:0xff6752,k*1.097,.435,6.09,.347,.155,.176)
      bar(cab,ink,[k*.42,.783,6.41],[k*.9,1.398,6.42],.033)
      bar(cab,0xb7dfef,[k*1.16,1.84,6.163],[k*.85,2.05,6.25],.052)
     }
    }
   })
   train.rotation.y=s>0?0:pi
   motion.push(t=>{train.position.z=s*(((t*8+(s>0?39:104))%136)-70)})
  }
  box(still,wall,0,2.7,-29,16,9.8,2)
  box(still,0xdbe8ee,0,2.61,-27.95,15.9,6.17,.16)
  for(const c of [0,5.35])box(still,red,0,c,-27.72,16,.28,.29)
  for(const s of sides){
   box(still,steel,6.63*s,2.5,-27.21,1.25,6,1.4)
   box(still,sky,6.63*s,2.5,-26.46,.16,5.6,.19)
  }
  sign(root,'合肥地铁  1 号线',0,4.04,-27.68,10.62,1.52,'#dd1534','#ffffff')
  // The exit hoop sits in the centre of the platform, between both signs.
  for(const side of sides)
   sign(root,'万年埠站',side*4.13,1.96,-27.65,3.52,1.18,'#152f4f','#ffffff')
 }
 if(id===7){
  // A nesting bank has emergent sedges, lotus pads with a real notch,
  // and the remains of a low woven fence. Keep the flight path clear.
  const padShape=new T.Shape()
  padShape.moveTo(0,0)
  padShape.absarc(0,0,1,.2,turn-.2,false);padShape.lineTo(0,0)
  const lily=shape('lily',()=>new T.ShapeGeometry(padShape,9))
  for(const s of sides){
   for(let j=0;j<4;j++){
    const x=s*(13.9+1.42*sin(j*2.7)),z=3-7.37*j
    const bank=group(still,x,-1.53,z)
    bank.scale.x=s
    const shore=profile(bank,0x966c44,0,0,0,[[3.74,-.32],[3.7,.23],[3.26,.46],[2.65,.57]],12)
    shore.scale.z=1.12
    profile(bank,0x77a847,0,0,0,[[3.44,.37],[2.97,.62],[1.92,.75],[0,.84]],12).scale.z=1.12
    for(let k=0;k<8;k++){
     const u=k*2.4,v=-2.82+.61*sin(u),w=2.48*cos(u*4)
     stone(bank,k%2?0x7f8e80:0xb6b790,v,.18,w,.47,.37,.69)
     for(let n=0;n<3;n++){
      const a=n*2.1
      const blade=profile(bank,n%2?0x61ac4b:0xa0c73f,v+.29*cos(a),.28,w+.37*sin(a),
       [[.064,0],[.106,.71],[0,1.15]],4)
      blade.rotation.z=.73*cos(a)
      blade.scale.y=.54+.39*sin(u+a)
     }
    }
    for(let m=0;m<9;m++){
     const pad=mesh(bank,lily,m%2?0x329955:0x4fbe6d,-4.69+sin(m*1.77),.107,2.7*cos(m*2.41))
     pad.rotation.set(-pi/2,0,m)
     pad.scale.setScalar(.36+.13*cos(m*5.32))
     if(m%4===0)for(let i=0;i<8;i++){
      const b=i*turn/8
      const petal=group(bank,pad.position.x,.13,pad.position.z)
      petal.rotation.y=b
      profile(petal,i%2?0xffd3cb:0xff78a3,.08,0,0,[[0,0],[.102,.154],[0,.4]],5).rotation.z=-.76
     }
    }
   }
   const fence=group(still,s*9.92,-1.51,s<0?-9.71:-15.47)
   fence.rotation.y=-.32*s
   for(let j=0;j<5;j++){
    const z=j*1.24
    cyl(fence,0x986843,0,.58,z,.139,.18,1.99,8)
    cyl(fence,0xffd896,0,1.56,z,.143,.143,.064,8)
    cyl(fence,0xefc175,0,1.28,z,.161,.161,.21,8)
    if(!j)continue
    for(const h of [.51,1.33]){
     bar(fence,0xd59962,[0,h,z-1.24],[0,h-.14,z-.62],.043)
     bar(fence,0xd59962,[0,h-.14,z-.62],[0,h,z],.043)
    }
   }
  }

  // Reed shoals, island observatory, dam gates and a V of egrets.
  for(const s of sides){
   for(let j=0;j<5;j++){
    const x=s*(13.9+1.42*sin(j*2.7)),z=3-7.37*j
    stone(still,0x95cc62,x,-1.43,z,3.42,1.05,4.03)
    grove(x,-.84,z,1+j%3*.26,j)
    grove(x+s*1.4,-.93,z-1.45,.88,j+1)
    for(let i=0;i<4;i++){
     const a=x-s*(2.2+.51*sin(i)),b=z+i*.61-.72
     bar(still,0x509f45,[a,-1.6,b],[a+.23,-.22,b],.055)
     bar(still,0xbc6334,[a+.23,-.22,b],[a+.295,.17,b],.086)
     stone(still,0x8bc638,a-.3,-.99,b,.21,.77,.18)
    }
    for(let i=0;i<3;i++){
     const a=x-s*(3.2+sin(i*4)*.44),b=z-1.55-i
     cyl(still,0x47a876,a,-1.44,b,.48,.51,.06,9)
     if(i===1){
      for(let n=0;n<6;n++)stone(still,0xff9cbc,a+.2*cos(n*turn/6),-1.32,b+.2*sin(n*turn/6),.17,.18,.16)
      orb(still,sun,a,-1.28,b,.14,.17,.14)
     }
    }
   }
  }
  for(let j=0;j<12;j++){
   const x=-30+j*5
   stone(still,j%2?0x69b38e:0x428b87,x,-1.5,-48+sin(j)*3.3,9,6+2.5*cos(j*1.7),6)
  }
  const island=group(still,-6,-1.27,-34)
  cyl(island,0xa18159,0,.23,0,11,11.72,1.5,18)
  cyl(island,0x9fd855,0,1,0,10.8,11,.24,18)
  tower(-9,-.21,-34,8,4,4,aqua)
  tower(-2,-.21,-36,7,4,3,cobalt)
  cyl(island,snow,2,3.23,3,2.68,2.89,4.22)
  cyl(island,cobalt,2,5.32,3,2.86,2.86,.39)
  observatory(island,2,5.51,3,2.66,.46)
  for(let j=0;j<11;j++)grove(-15+j*1.46,-.23,-28.6+1.85*sin(j*2),.65+.31*sin(j*1.2),j)
  const dam=group(still,5,0,-30.8)
  dam.rotation.y=-.24
  for(let j=0;j<7;j++){
   const x=3.7*j
   box(dam,steel,x,0,0,3.69,3.2,3)
   box(dam,0xbdd1d0,x-1.85,.27,.04,.76,4.47,4.19)
   box(dam,0x337cab,x,0,1.63,2.86,2.85,.31)
   box(dam,snow,x,1.71,.15,3.72,.36,3.34)
   box(dam,snow,x,2.53,1.55,3.73,.14,.13)
   box(dam,snow,x,2.18,1.55,.13,.83,.13)
  }
  tower(6.5,1.8,-31.6,4,2.62,1,coral)
  // The long causeway leads from the far shore to Science Island.
  for(let j=0;j<7;j++){
   const x=-4.23*j-1.7
   box(still,steel,x,.54,-26.75,4.29,.47,1.83)
   box(still,snow,x-2,.01,-26.75,.48,3.46,1.6)
   for(const s of sides){
    box(still,snow,x,1.27,-26.75+.88*s,4.25,.12,.11)
    for(const u of sides)box(still,snow,x+u*1.04,1,-26.75+.88*s,.14,.61,.14)
   }
  }
  const flight=group(root)
  for(let j=-2;j<=2;j++){
   const i=Math.abs(j)
   const bird=group(flight,j*1.7,.42*sin(j),i*1.6)
   bird.rotation.y=-.84
   orb(bird,snow,0,0,0,.15,.18,.53)
   bar(bird,snow,[0,.03,-.33],[0,.25,-.69],.091)
   orb(bird,snow,0,.26,-.72,.138,.135,.17)
   bar(bird,sun,[0,.26,-.8],[0,.2,-1.13],.047)
   for(const side of sides){
    bar(bird,0x334958,[side*.046,-.08,.38],[side*.081,-.093,.89],.024)
    stone(bird,ink,side*.13,.28,-.75,.018,.032,.034)
   }
   batch(bird)
   for(const s of sides){
    const wing=group(bird)
    for(let i=0;i<5;i++){
     const plume=mesh(wing,shape('egret-primary',()=>new T.SphereGeometry(1,7,4)),i%2?snow:0xdeefff,s*(.622-i*.066),.05,.127*i-.185)
     plume.rotation.y=s*(-.23+i*.095)
     plume.scale.set(.64-i*.063,.057,.129)
    }
    batch(wing)
    motion.push(t=>{wing.rotation.z=s*(.22+.61*sin(4.2*t+j))})
   }
  }
  motion.push(t=>{
   flight.position.set(((t*3.5+12)%49)-24,3.1+.61*sin(t*1.3),-13-11*sin(t*.448))
  })
 }
 if(id===8){
  // Radial service galleries and access stairs make the observatory
  // drums part of the campus, above the low utility channels.
  for(const s of sides)for(let j=0;j<3;j++){
   const g=group(still,14*s,0,-.5-j*13)
   g.scale.x=s
   for(let k=0;k<16;k++){
    const strut=group(g)
    strut.rotation.y=k*turn/16
    box(strut,steel,0,.24,2.8,.29,1.74,.17)
    box(strut,k%4?0x49cdec:sun,0,.26,2.91,.127,.84,.072)
    box(strut,ink,0,1.368,2.76,.065,.59,.062)
   }
   for(const [y,r,c] of [[1.11,2.81,snow],[1.64,2.8,steel]])
    mesh(g,shape('guard'+r,()=>new T.TorusGeometry(r,.061,4,24)),c,0,y,0).rotation.x=pi/2
   for(let k=0;k<7;k++)box(g,k%2?steel:0x97b4c7,-1,.995-k*.275,2.73+.319*k,1.61,.218,.39)
   for(const x of [-1.78,-.21])bar(g,sun,[x,1.62,2.73],[x,-.18,4.84],.063)
  }
  for(const s of sides){
   for(let j=0;j<6;j++){
    const conduit=group(still,s*9.8,-.86,6-j*6.5)
    conduit.scale.x=s
    for(let i=0;i<5;i++){
     box(conduit,0x5b7f96,0,.077,i*.41-1,.81,.156,.27)
     box(conduit,0x225674,0,.181,i*.41-1,.59,.045,.139)
    }
    for(const n of [-1,1]){
     const z=n*1.66
     for(let k=0;k<3;k++)box(conduit,0x268fa6,1.49+.75*k,.145,z,.37,.068,.4)
    }
   }
   for(const k of [0,1])bar(still,k?cobalt:steel,[8.84*s,-.658+k*.29,9],[8.84*s,-.658+k*.29,-29],.142)
  }

  // A sectioned plasma ring sits above the laboratory court. The opening
  // between its ribs lets the moving plasma remain visible from above.
  box(still,0x4e82a8,0,-2.66,-14,77,2.68,79)
  box(still,0xabcfdc,0,-1.14,-13,48,.42,65)
  for(const s of sides){
   for(let i=0;i<6;i++){
    const z=6-i*6.5
    box(still,ink,s*14.2,-.89,z,8.4,.12,4.57)
    box(still,sky,s*14.2,-.8,z,8.4,.07,.34)
    for(const h of sides)box(still,snow,s*12.1,-.72,z+1.87*h,3.26,.24,.39)
    if(i%2===0)tower(18.9*s,-.9,z,6.53,5.12,3+i/2,cobalt)
    else {
     const a=group(still,s*14,0,z)
     for(const [y,r,h,c] of [[0,2.8,2,ink],[1,2.71,.33,sky],[1.56,2.23,.87,snow],[2,2.12,.23,cobalt]])
      cyl(a,c,0,y,0,r,r,h,20)
     observatory(a,0,2.15,0,2.04,-s*.92)
    }
   }
   for(let i=0;i<4;i++)tower((18+i*5)*s,-1,-40+3.12*cos(i),4.54,5,5+(i*7)%6,sky)
  }
  const lab=group(still,-5,0,-33)
  for(const [y,r,h,c] of [[0,7.6,1.93,ink],[1.08,7.32,.45,sky],[1.5,7,.52,snow],[2.06,6.72,.64,steel]])
   cyl(lab,c,0,y,0,r,r,h,32)
  cyl(lab,ink,0,4.36,0,1.89,2.48,6.61,24)
  for(let j=0;j<5;j++)cyl(lab,j%2?sky:snow,0,2.98+j*1.14,0,2.48,2.47,.45,28)
  for(let j=0;j<12;j++){
   const spoke=group(lab)
   spoke.rotation.y=j*turn/12
   for(const k of [-1,1]){
    const coil=ring(spoke,k<0?0xe87a30:0xffad4c,.14*k,4.49,4.35,2.23,.24)
    coil.rotation.y=pi/2
   }
   box(spoke,steel,0,2,5.67,.89,1,1.51)
  }
  for(const [y,r,c] of [[4.46,.91,0x0063ec],[4.76,.7,0x27f6ff],[5.14,.42,0xe0ffff]]){
   ring(lab,c,0,y,0,4.36,r).rotation.x=pi/2
  }
  for(let j=0;j<3;j++){
   const spark=orb(root,snow,0,0,0,.54,.47,.61)
   motion.push(t=>{
    const a=1.82*t+j*turn/3
    spark.position.set(-5+4.34*cos(a),5.45+.16*sin(3*a),-33+4.34*sin(a))
   })
  }
  sign(root,'未来大科学城',-5,1.45,-25.16,7,1.15,'#084693','#ebfffe')
  const pad=group(still,8,-.78,-35)
  cyl(pad,steel,0,.43,0,6.7,7,.93,24)
  cyl(pad,ink,0,.99,0,6.1,6.1,.32,24)
  for(const x of [3,5])for(const z of [-1,1])box(pad,coral,x,6.67,z,.29,11.42,.29)
  for(let j=0;j<6;j++){
   const y=1.43+j*1.8
   box(pad,0xf48353,4,y,0,2.5,.25,2.5)
   bar(pad,snow,[3,y,1],[5,y+1.8,1],.13)
   bar(pad,snow,[5,y,1],[3,y+1.8,1],.13)
   if(j%2===1)box(pad,sun,2.35,y+.26,0,2.81,.41,.42)
  }
  for(const i of [-1,0,1]){
   const r=i?.65:1.28,h=i?5.17:9.25,x=i*1.93
   cyl(pad,ink,x,1.64,0,r*.6,r,1)
   cyl(pad,snow,x,2+h*.5,0,r,r,h,24)
   cyl(pad,i?cobalt:coral,x,2+h,0,.06,r,r*1.76,24).position.y+=r*.88
   cyl(pad,cobalt,x,2+h*.66,0,r+.03,r+.03,.64)
   cyl(pad,coral,x,2+h*.18,0,r+.03,r+.03,.35)
  }
 }
 if(id===9){
  // Locally painted orbital globes. Vector coastlines, cloud bands and
  // ridges stay continuous when the camera approaches the exit gate.
  function globe(parent,r,draw){
   const image=document.createElement('canvas')
   image.width=1024;image.height=512
   const ctx=image.getContext('2d')
   draw(ctx)
   const map=new T.CanvasTexture(image)
   map.colorSpace=T.SRGBColorSpace
   map.wrapS=T.RepeatWrapping
   const ball=mesh(parent,new T.SphereGeometry(r,64,36),new T.MeshStandardMaterial({map,roughness:.82,fog:false}))
   return ball
  }
  function oval(ctx,x,y,w,h,c,a=0){
   ctx.fillStyle=c
   ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,turn);ctx.fill()
  }
  // A fixed deep-sky backdrop keeps the haze behind the silhouettes.
  // One local texture and one draw, no per-frame noise or pixel copies.
  const night=document.createElement('canvas')
  night.width=1024;night.height=640
  const skybox=night.getContext('2d')
  skybox.fillStyle='#080c29';skybox.fillRect(0,0,night.width,night.height)
  function haze(x,y,w,h,c){
   skybox.save()
   skybox.translate(x,y);skybox.rotate(-.26);skybox.scale(w,h)
   const fade=skybox.createRadialGradient(0,0,0,0,0,1)
   fade.addColorStop(0,c);fade.addColorStop(1,'transparent')
   skybox.fillStyle=fade;skybox.fillRect(-1,-1,2,2)
   skybox.restore()
  }
  skybox.globalCompositeOperation='lighter'
  for(let j=0;j<112;j++){
   const x=60+j*8.1,y=332-(x-500)*.32+65*sin(j*7.12)+18*sin(j*.44)
   const w=46+24*cos(j)
   haze(x,y,w,w*.65,j%4?'#2240ae3e':'#6c28807e')
  }
  for(let i=0;i<1480;i++){
   const x=(i*13.7547)%1024,y=320+sin(i*9.1012)*304,r=.36+.36*cos(i*13.76)
   oval(skybox,x,y,r,r,i%5?'#d4e6ffa6':'#fff2c8')
   if(i%26===0){
    haze(x,y,8,8,'#467bea')
    oval(skybox,x,y,.66,2.9,'#d4e6ff')
    oval(skybox,x,y,2.7,.61,'#d4e6ff')
   }
  }
  const map=new T.CanvasTexture(night)
  map.colorSpace=T.SRGBColorSpace
  mesh(root,new T.PlaneGeometry(158,99),new T.MeshBasicMaterial({map,fog:false}),0,-18,-60).rotation.x=-.54

  const earth=group(root,-4,-2.38,-37)
  const blue=globe(earth,9.65,ctx=>{
   const sea=ctx.createLinearGradient(0,0,0,512)
   for(const [s,c] of [[0,'#153e9e'],[.34,'#1c99ff'],[.54,'#107fef'],[1,'#063580']])sea.addColorStop(s,c)
   ctx.fillStyle=sea;ctx.fillRect(0,0,1024,512)
   // Roughly the eastern hemisphere, painted like a child's globe.
   const land=[
    'M-23 88 Q17 39 63 79 L83 60 Q115 112 100 65 L142 43 178 49 161 69 200 48 247 65 257 76 320 60 341 88 415 81 376 98 358 117 337 154 333 142 349 112 326 108 298 121 337 127 Q322 151 306 156 L302 180 293 188 288 164 277 175 269 174 276 181 266 185 279 193 270 198 274 203 273 212 264 222 248 225 244 222 240 228 237 234 247 251 237 265 223 248 217 263 227 280 214 268 209 250 203 246 198 229 190 225 Q177 223 170 246 L151 267 141 255 127 234 129 228 120 230 113 223 94 212 104 233 74 251 53 210 48 178 25 159 4 172 -14 151 Z',
    'M-35 183 L29 186 58 206 72 241 99 248 69 278 53 347 19 368 11 314 -17 290 -63 268 Z',
    'M268 319 Q273 301 297 303 Q302 314 326 292 L332 297 Q351 323 355 305 L361 287 Q377 323 386 337 Q378 376 348 371 Q312 341 280 365 Q267 368 268 319 Z',
    'M210 261 Q240 279 257 287 Q249 298 210 261 Z M265 282 Q249 260 297 247 C287 253 305 272 279 281 Z M320 259 Q348 268 375 274 Q370 293 340 279 Z',
    'M303 198 Q309 186 325 184 L334 166 333 183 322 191 315 190 Z M325 165 L336 154 347 163 337 168 Z M294 229 L302 234 303 248 296 243 Z M407 379 L429 348 424 367 411 389 Z',
    'M400 78 L526 56 663 71 723 124 687 137 659 196 623 205 605 234 587 245 551 222 529 173 495 121 457 106 Z M605 240 L649 232 728 272 706 301 676 335 633 404 622 314 590 281 Z'
   ].map(d=>new Path2D(d))
   for(const offset of [0,1024]){
    ctx.save();ctx.translate(offset,0)
    ctx.lineJoin='round'
    for(const path of land){
     for(const [lineWidth,stroke] of [[11,'#42e6ed80'],[5,'#6ff7e9'],[2,'#fee292']]){
      ctx.lineWidth=lineWidth;ctx.strokeStyle=stroke;ctx.stroke(path)
     }
     ctx.fillStyle='#42c780';ctx.fill(path)
    }
    ctx.clip(land[0])
    for(let j=0;j<70;j++)oval(ctx,168+178*sin(7*j),132+90*sin(4.7*j),14+j%36,12+j%9,
     ['#5fd27e','#97d957','#33b479','#b5d44c'][j%4],.4*sin(j))
    oval(ctx,155,176,74,24,'#ebcc75',-.19)
    for(let j=0;j<13;j++)oval(ctx,116+j*9,193+6*sin(j*.4),11,5,'#f9faf2',.35)
    ctx.restore()
   }
   for(let j=0;j<44;j++)oval(ctx,265+j*2.51,292+8*sin(j*9.1),1.9,1.3,'#6bda89')
   for(let i=0;i<80;i++){
    const x=i*12.8
    oval(ctx,x,0,42,43+11*sin(i*.5),'#e8fbff')
    oval(ctx,x,510,58,55+11*sin(i*.9),'#ebfcff')
   }
  })
  blue.rotation.z=-.18
  motion.push(t=>{blue.rotation.y=.23*sin(.072*t)})
  const cloud=globe(earth,9.84,ctx=>{
   for(let i=0;i<57;i++){
    const x=(i*391)%1024,y=66+((i*139)%363)
    for(let j=0;j<12;j++){
     const size=.65+sin(pi*j/12)*2.66
     oval(ctx,x+j*6,y+sin(j*.43+i)*size*1.3,6+size*1.21,size,'rgba(246,254,255,.89)',.29*sin(i+j*.46))
    }
   }
  })
  cloud.material.transparent=true
  cloud.material.depthWrite=false
  cloud.material.opacity=.83
  cloud.material.emissive.set(0x536570)
  motion.push(t=>{cloud.rotation.y=.023*t})
  const giant=group(root,16,1.3,-17)
  giant.rotation.z=.4
  giant.rotation.x=-.092
  const gas=globe(giant,5.23,ctx=>{
   const colours=['#ffb368','#ef7354','#ffce84','#ffe4b0','#fc9d62','#e45651']
   for(let j=0;j<83;j++){
    ctx.fillStyle=colours[Math.floor(2.8+2.5*sin(j*.44)+.38*cos(j*2.49))]
    ctx.beginPath()
    for(let x=0;x<=1024;x+=8){
     ctx.lineTo(x,j*6.34-6+3*sin(10*pi*x/1024+j*.25)+2*sin(24*pi*x/1024+.3*j))
    }
    ctx.lineTo(1024,512);ctx.lineTo(0,512);ctx.fill()
   }
   for(const [r,c] of [[40,'#ffdf92'],[32,'#f77642'],[15,'#fdc566']])oval(ctx,206,264,r,r*.45,c)
  })
  motion.push(t=>{gas.rotation.y=.074*t})
  const rings=group(still,16,1.3,-17)
  rings.rotation.copy(giant.rotation)
  for(const [r,d,c] of [[6.12,.086,0xffba76],[6.34,.32,0xffc892],[6.7,.09,0xf18451],
    [6.82,.76,0xffd48f],[7.63,.19,snow],[7.92,.1,0xffa46e],[8.38,.4,0xffbd7c],[8.96,.067,0xfff1d2]]){
   const disc=mesh(rings,new T.RingGeometry(r,r+d,84),c)
   disc.rotation.x=-pi/2
  }
  for(let i=0;i<65;i++){
   const s=i%2?1:-1,k=.15+.6*(.5+.5*sin(i*15.8))
   const x=s*(12.57+16*(.5+.5*cos(i*6.052)))
   const rock=mesh(still,shape('space-rock',()=>new T.IcosahedronGeometry(1,1)),[0x956591,0x544e98,0x8574be,0xa690d9][i%4],x,-5+2.5*sin(i*1.17),11-53*i/65)
   rock.scale.set(k*1.65,k*.76,k*1.19)
   rock.rotation.set(i*2,i,i*4.3)
  }
  // Displace the surface itself, including the crater rims, so the lit
  // and shadowed sides read correctly as the moon crosses the camera.
  const moon=new T.SphereGeometry(1,104,56)
  const craters=Array.from({length:26},(_,i)=>{
   const y=(i+.5)/13-1,d=Math.sqrt(1-y*y),a=i*2.399
   return {axis:new T.Vector3(d*cos(a),y,d*sin(a)),r:.085+.14*Math.abs(sin(i*4.23))}
  })
  const pos=moon.attributes.position,point=new T.Vector3(),colors=[]
  for(let j=0;j<pos.count;j++){
   point.fromBufferAttribute(pos,j)
   let h=.008*sin(34*point.y+9*point.x)*sin(21*point.z)
   for(const {axis,r} of craters){
    const d=point.distanceTo(axis)/r
    if(d<1.31)h+=r*(.136*Math.exp(-42*(d-1)**2)-.31*Math.max(0,1-d*d))
   }
   const v=1+Math.min(0,h*8)
   colors.push(.28*v,.27*v,.63*v)
   point.multiplyScalar(5.56*(1+h))
   pos.setXYZ(j,point.x,point.y,point.z)
  }
  moon.computeVertexNormals()
  moon.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh(still,moon,snow,-17,-1.2,-7)
  for(const s of sides){
   const sat=moving(s*11.5,1,0,g=>{
    const hull=group(g)
    hull.rotation.x=pi/2
    cyl(hull,steel,0,0,0,.8,.8,2.67)
    for(const k of sides){
     cyl(hull,snow,0,k*.91,0,.86,.86,.43)
     box(hull,sun,1.68*k,0,0,2,.17,.17)
     box(hull,sky,3.61*k,0,0,3.9,2.37,.12)
     for(let i=0;i<4;i++)for(let j=0;j<3;j++)
      box(hull,i%2?0x2257c5:0x112890,(2.23+i*.93)*k,(j-1)*.76,0,.83,.68,.17)
    }
    cyl(hull,snow,0,1.64,0,1.36,.53,.42,24)
    cyl(hull,ink,0,1.87,0,.41,.41,.33)
    orb(hull,sun,0,2.41,0,.21,.21,.21)
    bar(hull,coral,[0,2,0],[0,2.41,0],.082)
   })
   motion.push(t=>{
    sat.position.z=s>0?-1+2.2*sin(.14*t):-21+2*sin(t*.22)
    sat.position.x=s*(15.94+1.04*sin(.21*t))
    sat.position.y=1.37+.77*sin(.52*t)
    sat.rotation.set(-.77+s*.15*sin(t*.59),-s*.28,.45*s+.17*sin(t*.46))
   })
  }
 }
 batch(still)
 return t=>{for(const move of motion)move(reduced.matches?0:t)}
}
