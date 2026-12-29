// The saddle is the origin. Handlebar reach and ankle targets follow the selected ride.
const travellerProfiles=new Map()
function travellerLoft(parent,material,id,rows,axis='z'){
 // A stack of elliptical sections. Cross sections are offset to bend the neck
 // independently of the centre of the head and to form a curved beak and pouch.
 if(!travellerProfiles.has(id)){
  const pos=[],faces=[],n=24
  for(const [i,[along,offset,rx,ry]] of rows.entries()){
   for(let j=0;j<n;j++){
    const a=TAU*j/n,x=rx*Math.cos(a),v=ry*Math.sin(a)
    if(axis==='z')pos.push(x,v+offset,along)
    else pos.push(x,along,offset-v)
    if(!i)continue
    const k=(i-1)*n+j,l=(i-1)*n+(j+1)%n
    faces.push(k,l,l+n,k,l+n,k+n)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(faces);geo.computeVertexNormals()
  travellerProfiles.set(id,geo)
 }
 return mesh(parent,travellerProfiles.get(id),material,0,0,0,1,1,1)
}
const toyFur=new T.SphereGeometry(1,32,24)
const toyGloss=new T.MeshStandardMaterial({color:0x141328,roughness:.13,metalness:.08})
const toyLens=new T.MeshStandardMaterial({color:0x0d4c78,roughness:.16,metalness:.47})
const toyBrass=new T.MeshStandardMaterial({color:0xffb63b,roughness:.26,metalness:.32})
const toyGlint=paint(0xffffff,false)
function toyOval(p,c,x,y,z,a,b,d){return mesh(p,toyFur,c,x,y,z,a,b,d)}
function toyLimb(p,c,start,end,r){
 const a=V(...start),b=V(...end),m=a.clone().lerp(b,.5)
 const obj=orb(p,c,m.x,m.y,m.z,r,a.distanceTo(b)*.55+r*.48,r)
 obj.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
 return obj
}
// Flat pedals provide both ankle targets. Solve the two fixed-length segments
// in the wheel plane, always choosing the knee in front of the seat tube.
function cycleLegs(animal,deer,fur,tips){
 return [-1,1].map(s=>{
  const hip=V(s*.29,.115,.014),knee=V(),ankle=V()
  const plumage=group(animal),foot=group(animal),skin=deer?tips:0xff8219
  orb(plumage,fur,0,0,0,.121,.307,.139)
  if(!deer)for(let j=-1;j<2;j++)orb(plumage,fur,s*.059,.137,.078*j,.065,.179,.066)
  const shank=orb(animal,skin,0,0,0,.047,.29,.047)
  shank.castShadow=true
  orb(foot,skin,0,.092,.071,.057,.065,.061)
  if(deer){
   round(foot,0x35272a,0,.076,-.012,.158,.104,.189,.037)
  }else{
   travellerLoft(foot,skin,'web',[
    [-.187,.045,0,0],[-.168,.058,.123,.027],[-.096,.065,.12,.036],
    [.016,.068,.083,.042],[.086,.072,.053,.041],[.125,.076,0,0]])
   for(let j=-1;j<2;j++){
    toyLimb(foot,skin,[0,.093,.047],[j*.111,.068,-.172+.025*j*j],.024)
   }
  }
  packTourParts(plumage,true);packTourParts(foot,true)
  return {hip,knee,ankle,plumage,shank,foot}
 })
}
function pedalPose(legs,pedals,seat){
 const thigh=.507,shin=.559
 for(let i=0;i<2;i++){
  const {hip,knee,ankle,plumage,shank,foot}=legs[i]
  foot.position.copy(pedals[i].position).sub(seat)
  ankle.copy(foot.position);ankle.y+=.101;ankle.z+=.071
  const y=ankle.y-hip.y,z=ankle.z-hip.z,d=Math.hypot(y,z)
  const u=(d*d+thigh*thigh-shin*shin)/(2*d),v=Math.sqrt(Math.max(0,thigh*thigh-u*u))
  knee.set(hip.x,hip.y+(y*u-z*v)/d,hip.z+(z*u+y*v)/d)
  plumage.position.lerpVectors(hip,knee,.5)
  plumage.rotation.x=Math.atan2(knee.z-hip.z,knee.y-hip.y)
  shank.position.lerpVectors(knee,ankle,.5)
  shank.rotation.x=Math.atan2(ankle.z-knee.z,ankle.y-knee.y)
 }
}
function ahuHelmet(head){
 const cobalt=0x0949c4,rubber=0x142032,shell=group(head,0,.151,.022)
 shell.rotation.x=.14
 toyOval(shell,rubber,0,.003,0,.404,.155,.402)
 toyOval(shell,cobalt,0,.047,0,.41,.24,.409)
 toyOval(shell,cobalt,0,.023,-.249,.337,.067,.225)
 // Project the vent outlines onto the curved shell.
 function vent(normal,width,length){
  const slot=new T.RingGeometry(.001,1,24,4),pos=slot.attributes.position
  const v=normal.clone().cross(V(1,0,0)).normalize(),u=v.clone().cross(normal)
  for(let i=0;i<pos.count;i++){
   const p=normal.clone().addScaledVector(u,width*pos.getX(i)).addScaledVector(v,length*pos.getY(i)).normalize()
   pos.setXYZ(i,p.x*.413,p.y*.243,p.z*.412)
  }
  slot.computeVertexNormals()
  set(shell,new T.Mesh(slot,paint(0x071939,false)),0,.047,0)
 }
 for(const s of [-1,1]){
  for(const a of [.67,1.055])vent(V(s*Math.sin(a),Math.cos(a),0),.11,.45)
  for(const z of [-1,1])vent(V(.309*s,.542,.78*z).normalize(),.119,.29)
  const buckle=[s*.348,-.132,-.038]
  for(const h of [-1,1]){
   tube(head,[[s*.32,.142,h*.161],[s*.361,.035,h*.105],[s*.371,-.056,h*.054-.01],buckle],.02,rubber)
  }
  tube(head,[buckle,[s*.296,-.21,-.052],[s*.209,-.292,-.066],[s*.094,-.339,-.056]],.023,rubber)
  box(head,0x506181,s*.353,-.132,-.04,.033,.061,.073).rotation.z=-s*.53
  for(let i=0;i<3;i++)toyLimb(head,0xfff6db,[s*.047,-.088,.207],[s*(.135+i*.049),-.153+i*.078,.491-i*.038],.054)
 }
}
function ahuSatchel(body){
 const navy=0x0b2955,denim=0x224985
 tube(body,[[.225,.358,.268],[.215,.528,.098],[.166,.506,-.159],[.068,.41,-.29],[-.155,.222,-.297],[-.28,.172,-.097],[-.24,.228,.185]],.031,navy)
 const bag=group(body,-.119,.38,.322)
 bag.rotation.set(-.19,-.366,-.18)
 round(bag,navy,0,0,0,.49,.318,.155,.056)
 round(bag,denim,0,.072,.056,.493,.177,.091,.04)
 round(bag,0xff710d,0,-.025,.107,.084,.117,.032,.013)
 cylinder(bag,toyBrass,0,-.048,.13,.02,.015,'z')
 for(const s of [-1,1])box(bag,0x6384b6,s*.137,.012,.103,.156,.007,.005)
}
export function makeCompanion(parent,id,ride){
 const animal=group(parent),body=new T.Group(),head=new T.Group(),eyes=new T.Group(),tie=new T.Group()
 const pelican=id===0,swan=id===1,goose=id===2,deer=id===3,bike=ride===0,cycle=ride===3,ahu=cycle&&pelican
 const snow=0xfffbef,cream=0xffe4b4,pumpkin=0xff8a21,rust=0xd86722,ink=0x132740
 const fur=[snow,snow,0x9b765a,0xc77536][id]
 const tips=[0x405269,0xd1e6f5,0x463431,0x6e3421][id]
 const jacket=ahu?snow:[0x0265cd,0x0a9494,0x215841,0xe15128][id]
 const scarf=[0xfd5831,0xec3665,0xffb926,0x007da8][id]
 const trim=[0x45d6ee,0xff8da7,0xffe2ab,0xffab47][id]
 const headH=[1.005,1.095,1.03,.958][id],headZ=[-.101,-.152,-.11,-.09][id]-(cycle?.1:bike?.04:0)
 const legs=cycle?cycleLegs(animal,deer,fur,tips):null
 const size=[.374,.32,.359,.393][id]
 // Seated torso, a padded chest and the tail fan visible above the rear wheel.
 toyOval(body,jacket,0,.279,0,.332,.34,.299)
 toyOval(body,deer?cream:snow,0,.268,-.172,.257,.258,.176)
 for(const s of [-1,0,1]){
  if(!deer)orb(body,s?fur:tips,s*.12,.171,.335,.112,.077,.223)
    .rotation.set(-.45,s*.38,0)
 }
 // A compact roll-top bag, flap, buckles and straps.
 if(ahu)ahuSatchel(body)
 else{
  const bag=group(body,0,.292,.23)
  orb(bag,ink,0,.015,0,.271,.262,.118)
  orb(bag,jacket,0,.025,.035,.263,.245,.119)
  orb(bag,trim,0,.114,.079,.236,.099,.095)
  for(const s of [-1,1]){
   box(bag,ink,s*.121,.028,.153,.053,.225,.026).rotation.x=.075
   box(bag,toyBrass,s*.121,.04,.17,.064,.058,.023)
   box(bag,ink,s*.121,.04,.184,.041,.026,.008)
  }
  cylinder(bag,ink,0,.106,.175,.067,.012,'z')
  cylinder(bag,toyBrass,0,.106,.184,.056,.012,'z')
  for(const s of [-1,1])box(bag,snow,0,.106,.192,.019,.083,.008).rotation.z=s*.67
 }
 for(const s of [-1,1]){
  if(!cycle){
   // Tucked boot on the bike peg, dangling feet over the trike, flat soles on deck.
   const x=[.478,.33,.32][ride]*s
   const knee=[x,bike?-.175:.117,[-.279,-.324,-.434][ride]]
   const ankle=[x,[-.634,-.35,-.1][ride],[.074,-.29,-.41][ride]]
   toyLimb(body,fur,[.177*s,.14,.01],knee,.124)
   if(bike){
    toyLimb(body,ink,knee,ankle,.102)
    orb(body,trim,...knee,.132,.121,.13)
    orb(body,ink,x,ankle[1],ankle[2]-.044,.116,.082,.181)
    orb(body,jacket,x,ankle[1]+.022,ankle[2]-.073,.118,.069,.162)
    orb(body,trim,x,ankle[1]+.105,ankle[2]-.073,.111,.038,.104)
   }else{
    toyLimb(body,deer?tips:pumpkin,knee,ankle,.07)
    orb(body,deer?tips:pumpkin,x,ankle[1],ankle[2]-.066,.111,.071,.135)
   }
  }
  const elbow=[s*.424,.325,cycle?-.315:-.218],handle=[s*.39,.44,cycle?-.822:-.61]
  toyLimb(body,jacket,[s*.259,.43,-.046],elbow,.122)
  toyLimb(body,fur,elbow,handle,.092)
  if(ahu){
   for(let j=0;j<6;j++){
    const z=.142-j*.095,edge=.049*Math.sin(j*.79)
    toyLimb(body,tips,[s*.345,.343,z],[s*.405,.188-edge,z+.217],.069)
    toyLimb(body,snow,[s*.316,.447,z-.031],[s*.412,.221-edge,z+.158],.079)
    toyLimb(body,snow,[s*.298,.491,z-.069],[s*.415,.348-edge,z+.065],.072)
   }
  }else if(!deer){
   for(let j=0;j<3;j++)toyLimb(body,j===0?tips:fur,[s*(.453+j*.009),.313+j*.045,-.206],[s*.442,.364+j*.052,-.492+j*.054],.05)
  }
  if(!ahu)orb(body,scarf,s*.401,.412,handle[2]+.086,.106,.104,.049).rotation.x=.23
  orb(body,ahu?snow:ink,...handle,.102,.09,.095)
  orb(body,ahu?snow:ink,s*.326,.479,handle[2]-.029,.057,.042,.048)
 }
 // A visible S bend distinguishes the swan from the shorter-necked waterbirds.
 if(swan)travellerLoft(body,snow,'swan-neck',[
  [.39,0,0,0],[.48,0,.194,.163],[.56,.042,.154,.147],[.66,.108,.123,.126],
  [.728,.113,.108,.112],[.817,.096,.107,.106],[.898,.047,.123,.132],
  [.98,-.061,.159,.152],[1.05,-.125,0,0]],'y')
 else toyOval(body,fur,0,.651,-.03,.194,.213,.192)
 if(!ahu){
  for(const [y,r,c] of [[.522,.253,scarf],[.569,.259,scarf],[.597,.23,trim]]){
   orb(body,c,0,y,.015,r,.079,r*.93)
  }
  orb(body,scarf,.151,.565,.193,.098,.081,.078)
  for(const s of [-1,1]){
   const end=[s*.076,.012+s*.047,.346+s*.047]
   toyLimb(tie,scarf,[0,0,0],end,.063)
   toyLimb(tie,trim,[s*.059,end[1]*.83,end[2]*.79],[s*.063,end[1]*.9,end[2]*.89],.055)
  }
 }
 // Broad brows, low rounded cheeks and polished eyes with twin catchlights.
 toyOval(head,fur,0,0,0,size,size*.932,size*.927)
 const eyeX=size*(ahu?.55:.508),eyeZ=-size*(ahu?.763:.792),eyeY=deer?.008:.016
 if(goose){
  toyOval(head,cream,0,-.122,-.101,.342,.182,.237)
  toyOval(head,snow,0,.01,-.268,.1,.157,.08)
 }
 if(deer)toyOval(head,cream,0,-.119,-.096,.375,.215,.242)
 for(const s of [-1,1]){
  const ex=eyeX*s
  if(swan){
   orb(head,ink,s*.12,.002,-.244,.136,.075,.057).rotation.y=-s*.37
   orb(head,ink,s*.058,-.029,-.287,.076,.094,.052)
  }
  const eye=group(eyes,ex,0,eyeZ)
  eye.rotation.y=-s*.45
  orb(eye,swan?0x6788ac:snow,0,0,-.01,.08,.099,.041)
  orb(eye,toyGloss,-s*.006,.001,-.029,.067,.085,.043)
  orb(eye,toyGlint,.014,.036,-.069,.022,.024,.01)
  orb(eye,toyGlint,-.027,-.024,-.068,.009,.01,.006)
  orb(head,0xff9a80,s*size*.68,-.085,eyeZ+.043,.057,.029,.026).rotation.y=-s*.59
  if(!swan)orb(head,tips,ex,.143,eyeZ+.031,.057,.018,.018).rotation.set(0,-s*.45,s*.15)
 }
 if(pelican){
  const bill=group(head)
  if(ahu){
   bill.scale.set(.969,1.03,1.31)
   bill.position.y=-.037
   toyLimb(bill,pumpkin,[0,-.094,-.826],[0,-.146,-.868],.018)
  }
  travellerLoft(bill,ahu?0xff9c45:0xffaf24,'pouch',[
   [-.849,-.119,0,0],[-.81,-.13,.065,.041],[-.688,-.17,.13,.087],[-.502,-.2,.165,.135],
   [-.401,-.189,.174,.14],[-.285,-.126,.180,.122],[-.18,-.10,0,0]])
  travellerLoft(bill,0x974322,'bill-line',[
   [-.84,-.104,0,0],[-.7,-.086,.127,.012],[-.46,-.07,.172,.016],[-.266,-.065,.182,.012],[-.18,-.075,0,0]])
  travellerLoft(bill,pumpkin,'long-bill',[
   [-.861,-.12,0,0],[-.829,-.091,.056,.035],[-.701,-.057,.126,.026],[-.505,-.03,.161,.042],
   [-.313,-.01,.19,.067],[-.24,0,.145,.073],[-.20,.01,0,0]])
  for(const s of [-1,1])orb(bill,rust,s*.071,.036,-.38,.016,.008,.039).rotation.x=.165
 }else if(swan||goose){
  const z=swan?-.371:-.395
  orb(head,rust,0,-.105,z,.112,.054,.135)
  orb(head,tips,0,-.082,z,.121,.025,.148)
  toyOval(head,swan?0xff5c22:pumpkin,0,-.045,z,.124,.071,.154)
  orb(head,ink,0,-.066,z-.128,.063,.027,.032)
  if(swan)orb(head,ink,0,.05,-.283,.074,.071,.063)
 }else{
  // A blunt muzzle, two velvet ears and a pair of backward branching antlers.
  toyOval(head,cream,0,-.111,-.331,.187,.134,.113)
  orb(head,toyGloss,0,-.064,-.429,.084,.056,.038)
  for(const s of [-1,1]){
   toyLimb(head,tips,[0,-.159,-.441],[s*.055,-.14,-.44],.011)
   const ear=group(head,.371*s,.184,.011)
   ear.rotation.z=-s*.83
   orb(ear,fur,0,0,0,.114,.185,.078)
   orb(ear,0xff9f8b,0,.011,-.037,.085,.132,.055)
   const a=[s*.163,.239,.094],b=[s*.247,.465,.169],c=[s*.276,.58,.245]
   for(const [u,v,r] of [[a,b,.048],[b,c,.042],[c,[s*.275,.664,.31],.032],
    [b,[s*.381,.548,.124],.034],[c,[s*.168,.661,.194],.031]]){
    rod(head,0x723b20,u,v,r);orb(head,0x723b20,...v,r,r,r)
   }
   for(let j=0;j<3;j++)orb(head,cream,s*(.08+.073*j),.18-j*.018,.311-j*.019,.034,.036,.018)
  }
  for(const s of [-1,1])orb(head,cream,s*.063,.182,-.303,.025,.03,.02)
 }
 // A pilot's cap on the motorbike. Other rides get individual headwear.
 if(ahu)ahuHelmet(head)
 else if(bike||pelican||goose){
  const cap=goose?0x985024:jacket
  const hat=group(head,0,size*.568,.019)
  toyOval(hat,cap,0,0,0,size*1.008,size*.565,size*.979)
  toyOval(hat,trim,0,-.04,0,size*1.035,size*.225,size*1.01)
  toyOval(hat,cap,0,-.019,0,size*1.028,size*.274,size*1.003)
  orb(hat,trim,0,size*.55,0,.052,.034,.05)
  if(goose)orb(hat,cap,0,-.039,-size*.74,size*.87,.045,.223)
  else{
   for(const s of [-1,1]){
    const goggle=group(hat,s*size*.37,.028,-size*.84)
    goggle.rotation.y=-.285*s
    orb(goggle,toyBrass,0,0,0,.138,.109,.065)
    orb(goggle,toyLens,0,0,-.019,.119,.091,.066)
    orb(goggle,trim,.036,.029,-.076,.038,.012,.01).rotation.z=-.34
   }
   cylinder(hat,toyBrass,0,.004,-size*.954,.022,.128,'x')
  }
 }else if(swan){
  for(const s of [-1,0,1]){
   toyLimb(head,snow,[s*.046,.237,.089],[s*.112,.32-s*s*.047,.303+s*.035],.052)
  }
  for(let j=0;j<6;j++){
   const a=TAU*j/6
   orb(head,scarf,.197+.069*Math.cos(a),.203+.069*Math.sin(a),-.12,.048,.046,.043)
  }
  orb(head,toyBrass,.197,.203,-.147,.054,.051,.046)
 }else{
  for(const s of [-1,1])toyLimb(head,tips,[s*.046,.29,-.048],[s*.064,.354,-.182],.053)
 }
 // Batch the four articulated pieces at local identity so later poses remain independent.
 for(const part of [body,head,eyes,tie]){
  if(cycle)packTourParts(part,true)
  else batch(part)
 }
 animal.add(body,head,tie);head.add(eyes)
 eyes.position.y=eyeY
 head.position.set(0,headH,headZ)
 tie.position.set(.147,.562,.212)
 animal.userData.traveller={head,eyes,tie,id,legs}
 return animal
}
export function companionPose(g,time,turn,driving){
 const {head,eyes,tie,id,legs}=g.userData.traveller
 if(legs){
  const seat=g.parent,{pedals,crank}=seat.parent.userData.drive
  pedalPose(legs,pedals,seat.position)
  head.position.x=reduce||!driving?0:.017*Math.sin(crank.rotation.x)
 }
 const t=reduce?0:time,lean=clamp(turn,-1,1)
 const blink=(t+id*.63+1.2)%4.3
 eyes.scale.y=reduce?1:1-.93*Math.max(0,1-Math.abs(blink-2.1)/.092)
 head.rotation.set((driving?-.04:0)+.017*Math.sin(t*2.45),(legs?.22:-.22)*lean+.075*Math.sin(t*.87),-.105*lean+.023*Math.sin(t*1.7))
 tie.rotation.set((driving?-.16:.43)+.14*Math.sin(t*(driving?10:2)),.22-.31*lean+.06*Math.sin(t*3.6),.08*Math.sin(t*5.7))
}
