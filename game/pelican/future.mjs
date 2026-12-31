// Side scenes for the second half of the route. Keep all moving parts on
// simulation time so pausing or revisiting a chapter is deterministic.
export function future(root,id){
 const still=group(root),motion=[]
 const pi=Math.PI,turn=2*pi,sides=[-1,1],sin=Math.sin,cos=Math.cos
 const snow=0xfffcf1,ink=0x193556,steel=0x6594b2,sky=0x36d9ed,sun=0xffc636
 const coral=0xf04a42,cobalt=0x206ede,aqua=0x00afae
 const stone=(p,c,x,y,z,w,h,d)=>mesh(p,new T.IcosahedronGeometry(1,0),c,x,y,z).scale.set(w,h,d)
 function moving(x,y,z,build){
  const g=group(root)
  build(g)
  batch(g)
  g.position.set(x,y,z)
  return g
 }
 function grove(x,y,z,size,i){
  const g=group(still,x,y,z)
  g.scale.setScalar(size)
  cyl(g,0x925032,0,.75,0,.13,.21,1.5,7)
  const greens=[0x21a877,0x73c543,0x98d545,0x35955c]
  if(i%3){
   stone(g,greens[i%4],0,1.75,0,.99,1.3,.99)
   stone(g,greens[(i+1)%3],.39,2.1,.08,.7,.84,.73)
  }else{
   for(let j=0;j<3;j++)cyl(g,greens[j],0,1.45+j*.59,0,.05,1.1-j*.22,1.67,8)
  }
 }
 function tower(x,y,z,w,d,floors,accent){
  const g=group(still,x,y,z)
  box(g,snow,0,floors*.65,0,w,floors*1.3,d)
  for(let i=0;i<floors;i++)box(g,i%2?0x327bab:0x235590,0,.8+1.3*i,0,w+.03,.8,d+.03)
  for(const s of sides)box(g,snow,s*w*.46,.65*floors,d*.5,w*.08,1.3*floors,.24)
  box(g,accent,0,floors*1.3,0,w+.36,.36,d+.36)
  box(g,steel,-w*.15,floors*1.3+.38,0,w*.39,.58,d*.47)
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
  for(const [a,b,radius,colour] of [[10,-30,3.83,0xf563ac],[-12.6,-8,2.72,coral],[12,-2,2.21,cobalt]]){
   const tent=group(still,a,-3,b)
   cyl(tent,snow,0,1.3,0,radius*.82,radius*.87,2.7)
   for(let j=0;j<16;j++){
    const a=j*turn/16
    mesh(tent,new T.CylinderGeometry(.05,radius,radius*.91,2,1,true,a,turn/16),j%2?snow:colour,0,2.6+radius*.455,0)
    if(j%2===0)box(tent,colour,radius*.841*sin(a),1.38,radius*.841*cos(a),radius*.29,2.6,.16).rotation.y=a
   }
   orb(tent,sun,0,2.66+radius*.91,0,.34,.34,.34)
  }
  sign(root,'合肥融创乐园',2.8,1.28,-27.9,7.7,1.56,'#b42655','#fffce9')
  for(const a of [0,5.6])cyl(still,sun,a,-.9,-28,.13,.17,4.3)
 }
 if(id===6){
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
     orb(cab,red,0,.98,5.08,1.84,1.74,1.19)
     orb(cab,ink,0,1.42,5.69,1.61,1.1,.72)
     box(cab,sun,0,1.92,6.35,1.14,.17,.09)
     for(const k of sides)orb(cab,end>0?snow:0xff9761,k*1.07,.43,6,.31,.17,.16)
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
  sign(root,'万年埠站',0,1.91,-27.65,6.4,1.55,'#152f4f','#ffffff')
 }
 if(id===7){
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
  orb(island,0xc3f0f6,2,5.51,3,2.66,2.69,2.66)
  for(let j=0;j<19;j++)grove(-15+j*.94,-.23,-28.6+1.85*sin(j*2),.65+.31*sin(j*1.2),j)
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
   batch(bird)
   for(const s of sides){
    const wing=group(bird)
    orb(wing,snow,s*.58,.02,0,.65,.062,.298)
    motion.push(t=>{wing.rotation.z=s*(.22+.61*sin(4.2*t+j))})
   }
  }
  motion.push(t=>{
   flight.position.set(((t*3.5+12)%49)-24,3.1+.61*sin(t*1.3),-13-11*sin(t*.448))
  })
 }
 if(id===8){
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
     orb(a,0x6cbfff,0,2.17,0,2.04,1.51,2.04)
    }
   }
   for(let i=0;i<7;i++)tower((18+i*5)*s,-1,-40+3.12*cos(i),4.54,5,5+(i*7)%6,sky)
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
  // Continents built from individual patches of the same sphere. Clouds
  // stay slightly above the surface and drift independently of the crust.
  const earth=moving(-5,-1.18,-35,g=>{
   const radius=8.8
   mesh(g,new T.SphereGeometry(radius,64,32),0x187aed)
   const tile=pi/38
   const regions=[[-.74,.53,.75,.47],[-1.37,.34,.46,.31],[-.54,-.12,.23,.39],
     [-.16,.72,.88,.39],[.31,.4,.68,.47],[.87,.35,.37,.31],[.11,.01,.2,.27],
     [.77,-.57,.33,.24],[-.92,-.45,.15,.23],[.57,-.19,.32,.092],[1,.07,.075,.24]]
   // Merge same-colour tiles on each parallel before building the mesh.
   for(let j=0;j<38;j++){
    const b=pi/2-(j+.5)*tile
    let begin=-22,colour=0
    for(let k=-22;k<=22;k++){
     const a=(k+.5)*tile
     const inside=regions.some(([x,y,w,h])=>((a-x)/w)**2+((b-y)/h)**2<1+.17*sin(17*a+37*b))
     const land=inside||Math.abs(b)>1.18+.09*sin(5*a)
     const next=(!land||k===22)?0:Math.abs(b)>1.12?snow:sin(4*a+7*b)>.72?0x9cdc47:0x3cca96
     if(next===colour)continue
     const count=k-begin
     if(colour)mesh(g,new T.SphereGeometry(radius+.063,count,2,pi/2+begin*tile,tile*count,j*tile,tile),colour)
     begin=k
     colour=next
    }
   }
  })
  motion.push(t=>{earth.rotation.y=.31*sin(.076*t);earth.rotation.z=-.16})
  for(let i=0;i<21;i++){
   const a=1.29*sin(i*3.1)+.66*cos(i*3.5),b=.88*sin(i*9.16)
   mesh(still,new T.SphereGeometry(9.04,7,3,pi/2+a,.08+.28*(i%3),pi/2+b,.057),0xe6f8ff,-5,-1.18,-35)
  }
  const giant=group(still,16,2,-17)
  giant.rotation.z=.41
  giant.rotation.x=.04
  mesh(giant,new T.SphereGeometry(5.23,40,22),0xff9056)
  for(const [a,h,c] of [[.83,.16,0xd35457],[1.21,.34,0xffb84e],[1.625,.14,0xffd995],[2.07,.24,0xda5858]]){
   mesh(giant,new T.SphereGeometry(5.26,40,6,0,turn,a,h),c)
  }
  for(const [r,c,w] of [[6.8,0xffce78,.21],[7.64,0xffe7c4,.46],[8.61,coral,.14],[9.02,sun,.07]]){
   ring(giant,c,0,0,0,r,w).rotation.x=pi/2
  }
  for(let i=0;i<92;i++){
   const s=i%2?1:-1,k=.17+.71*(.5+.5*sin(i*15.8))
   const x=s*(11.87+16*(.5+.5*cos(i*6.052)))
   stone(still,[0x956591,0x544e98,0x8574be,0xa690d9][i%4],x,-5+2.5*sin(i*1.17),11-53*(i/92),k*1.5,k,k*1.19)
  }
  const moon=group(still,-17,-1.22,-7)
  mesh(moon,new T.IcosahedronGeometry(5.56,2),0x9d94d6)
  for(let j=0;j<17;j++){
   const a=j*2.37,b=.82*sin(j*7.35),r=.24+.54*Math.abs(cos(j*1.6))
   const g=group(moon)
   g.rotation.set(b,a,0,'YXZ')
   ring(g,0xb3b1ea,0,0,5.42,r,.105)
   orb(g,0x625499,0,0,5.435,r,.95*r,.08)
  }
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
 return t=>{for(const move of motion)move(t)}
}
