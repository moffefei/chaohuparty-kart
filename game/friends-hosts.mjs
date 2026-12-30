// The two hosts from the 2026 special, wearing their studio jackets.
// Locks of hair and brows taper along smooth paths, with no external textures.
function rideHostLock(parent,color,path,radius){
 const curve=new T.CatmullRomCurve3(path.map(a=>V(...a)))
 const n=path.length*4,edges=9,frames=curve.computeFrenetFrames(n,false)
 const pos=[],index=[]
 for(let j=0;j<=n;j++){
  const t=j/n,p=curve.getPointAt(t)
  const r=radius*Math.pow(Math.sin(t*pi),.62)*(1.26-t*.51)
  for(let k=0;k<edges;k++){
   const a=TAU*k/edges
   pos.push(...p.clone().addScaledVector(frames.normals[j],r*Math.cos(a))
    .addScaledVector(frames.binormals[j],r*Math.sin(a)).toArray())
   if(j){
    const u=(j-1)*edges+k,v=(j-1)*edges+(k+1)%edges
    index.push(u,v,u+edges,v,v+edges,u+edges)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(index);geo.computeVertexNormals()
 set(parent,new T.Mesh(geo,paint(color)),0,0,0)
}
function rideHostHair(head,xiaobei){
 const hair=xiaobei?0x251620:0x1e1420,shine=xiaobei?0x39212b:0x30202a
 const lock=(path,r,c=hair)=>rideHostLock(head,c,path,r)
 toyOval(head,hair,0,.103,.092,.471,.44,.432)
 if(xiaobei){
  // Side-parted bob with curved ends just above the denim collar.
  toyOval(head,hair,0,-.039,.198,.526,.419,.354)
  for(const s of [-1,1]){
   const at=(x,y,z)=>[x*s,y,z]
   lock([[-.132,.389,-.227],at(.207,.388,-.261),at(.373,.221,-.247),at(.439,.045,-.099),at(.424,-.057,-.094)],.108)
   for(let j=0;j<4;j++){
    const z=j*.104
    lock([[-.136,.451,z-.178],at(.276,.377,z-.154),at(.451,.119,z+.01),
     at(.488,-.174,z+.046),at(.414,-.365,z+.062),at(.28,-.426,z+.051)],.114,j%2?shine:hair)
   }
  }
  for(let j=-2;j<=2;j++){
   const x=.129*j
   lock([[-.139,.482,.052],[x,.311,.405],[x*1.32,-.05,.474-x*x],[x*1.18,-.401,.353-x*x]],.114,j%2?shine:hair)
  }
 }else{
  // Soft curls framing the forehead and the nape, with one lifted cowlick.
  for(const s of [-1,1]){
   lock([[s*.254,.363,-.135],[s*.418,.192,-.138],[s*.402,-.078,-.142]],.076)
   for(let j=0;j<3;j++){
    const z=j*.151
    lock([[s*.288,.341,z-.157],[s*.431,.19,z-.079],[s*.518,.216,z-.016],[s*.497,.324,z]],.099,j===1?shine:hair)
   }
  }
  for(let j=-2;j<=2;j++){
   const x=j*.146
   lock([[x+.104,.332,.211],[x,.366,.404-x*x],[x-.065,.194,.459-x*x],[x+.085,.062,.467-x*x],[x,-.079,.394-x*x]],.103,j%2?shine:hair)
  }
  for(let j=-1;j<=1;j++){
   const x=j*.189,h=.535-j*j*.045-j*.033
   lock([[x-.096,.28,-.192],[x-.101,.427,-.206],[x+.077,h,-.139],[x+.029+j*.049,h+.127,-.061]],.104,j?hair:shine)
  }
  lock([[-.436,.246,-.214],[-.345,.36,-.283],[-.145,.292,-.34],[.051,.359,-.321],[.073,.223,-.357]],.083,shine)
  lock([[.019,.344,-.261],[.167,.293,-.341],[.331,.385,-.233],[.455,.324,-.209]],.089)
  const pencil=group(head,-.506,.11,-.122)
  pencil.rotation.set(-1,0,-.26)
  cylinder(pencil,0xffac1c,0,0,0,.027,.358)
  cylinder(pencil,0xfff4d8,0,-.172,0,.028,.033)
  cylinder(pencil,0xfd5c45,0,-.205,0,.027,.042)
  set(pencil,new T.Mesh(new T.ConeGeometry(.027,.086,12),paint(0xffdd9e)),0,.222,0)
  orb(pencil,hair,0,.253,0,.011,.022,.011)
 }
}
export function makeRideHost(seat,i){
 const rider=group(seat),body=new T.Group(),head=new T.Group(),eyes=new T.Group()
 const xiaobei=i===2,side=xiaobei?-1:1
 const bead=new T.SphereGeometry(1,10,8),detail=(p,m,...a)=>mesh(p,bead,m,...a)
 const skin=xiaobei?0xffbf91:0xfbb281,ink=0x141530,ivory=0xfff4d8
 const coat=xiaobei?0x193b9c:0xb57142,trim=xiaobei?0x4169c3:0xe8ac70,shirt=xiaobei?ivory:ink
 // Keep the same ankle and knee pivots as pedalPose, with low-top sneakers.
 const legs=[-1,1].map(s=>{
  const hip=V(s*.29,.115,.014),knee=V(),ankle=V()
  const plumage=group(rider),foot=group(rider)
  orb(plumage,ink,0,0,0,.119,.329,.13)
  detail(plumage,trim,s*.095,.007,0,.031,.19,.039)
  const shank=orb(rider,0x2a3d68,0,0,0,.078,.329,.078)
  orb(foot,ivory,0,.053,-.026,.107,.05,.182)
  orb(foot,coat,0,.1,-.025,.107,.081,.176)
  detail(foot,ivory,0,.173,.06,.081,.065,.081)
  for(const part of [plumage,foot])packTourParts(part,true)
  return {hip,knee,ankle,plumage,shank,foot}
 })
 toyOval(body,ink,0,.129,0,.343,.177,.23)
 toyOval(body,coat,0,.341,-.052,.314,.306,.26).rotation.x=-.18
 toyOval(body,shirt,0,.36,-.142,.202,.295,.191)
 orb(body,skin,0,.638,-.109,.144,.171,.148)
 for(const s of [-1,1]){
  const lapel=group(body,s*.182,.453,-.271)
  lapel.rotation.set(-.25,-s*.43,s*.29)
  box(lapel,trim,0,0,0,.149,.26,.057)
  box(lapel,coat,0,0,-.02,.14,.249,.041)
  cylinder(lapel,toyBrass,0,-.068,-.047,.02,.02,'z')
  tube(body,[[s*.258,.401,.084],[s*.181,.396,.155],[s*.093,.393,.187],[0,.393,.197]],.009,trim)
  tube(body,[[s*.223,.224,.123],[s*.199,.334,.149],[s*.172,.484,.105]],.007,trim)
 }
 // Arms are two rigid segments measured from shoulder to elbow to grip.
 // Only the outside arm needs independent joints for the greeting.
 function arm(parent,s){
  const upper=group(parent,s*.255,.465,-.07)
  orb(upper,coat,0,0,-.166,.122,.122,.268)
  orb(upper,trim,0,0,-.288,.114,.114,.075)
  const lower=group(parent)
  orb(upper,coat,0,0,-.358,.111,.111,.12)
  orb(lower,skin,0,0,-.24,.091,.091,.221)
  orb(lower,trim,0,0,-.081,.123,.123,.093)
  orb(lower,skin,0,0,-.448,.105,.084,.119)
  detail(lower,skin,-s*.073,.041,-.422,.056,.048,.064)
  for(let j=-1;j<=1;j++){
   detail(lower,skin,j*.053,0,-.524,.039,.065,.091-.021*j*j)
  }
  if(parent===rider){
   packTourParts(upper,true)
   packTourParts(lower,true)
  }
  upper.add(lower)
  lower.position.z=-.368
  upper.rotation.set(-.37,-s*.457,0,'YXZ')
  lower.rotation.set(.245,s*.032,0,'YXZ')
  lower.quaternion.premultiply(upper.quaternion.clone().invert())
  return {upper,lower}
 }
 arm(body,-side)
 const {upper,lower}=arm(rider,side)

 // Broad smile, tilted catchlights and the hosts' trademark cheek marks.
 rideHostHair(head,xiaobei)
 toyOval(head,skin,0,-.011,-.053,.439,.421,.371)
 orb(head,0xf69a62,0,-.091,-.426,.045,.043,.052)
 const smile=group(head,0,-.224,-.378)
 smile.rotation.x=-.54
 const mouth=ball.clone(),pos=mouth.attributes.position
 for(let k=0;k<pos.count;k++){
  const x=pos.getX(k)
  pos.setY(k,pos.getY(k)*(1-.813*x*x)+.788*x*x)
 }
 mouth.computeVertexNormals()
 mesh(smile,mouth,0x641422,0,0,0,.139,.073,.032)
 orb(smile,0xe45454,0,-.023,-.031,.052,.019,.009)
 rideHostLock(smile,ivory,[[-.114,.055,-.009],[0,.042,-.026],[.114,.055,-.009]],.016)
 for(const s of [-1,1]){
  orb(head,skin,s*.44,-.093,-.062,.094,.103,.082)
  detail(head,0xe58357,s*.453,-.086,-.122,.056,.064,.027)
  if(xiaobei)orb(head,ivory,s*.456,-.175,-.125,.047,.047,.047)
  for(let j=-1;j<=1;j++){
   const x=s*(.261+j*.037)
   detail(head,0xe66c50,x,-.143,-.331+j*.026,.008,.027,.012).rotation.set(0,-s*.66,-.33)
  }
  const eye=group(eyes,s*.185,0,-.389)
  eye.rotation.y=-s*.38
  orb(eye,ivory,0,0,0,.119,.097,.048)
  orb(eye,toyGloss,-s*.012,-.009,-.03,.065,.081,.041)
  detail(eye,toyGlint,.012-s*.012,.019,-.069,.022,.022,.01)
  detail(eye,toyGlint,-.034-s*.012,-.034,-.066,.011,.013,.007)
  rideHostLock(head,0x391c20,[[s*.071,.156,-.396],[s*.175,.186,-.353],[s*.266,.158,-.302],[s*.301,.128,-.268]],xiaobei?.018:.035)
  if(xiaobei){
   rideHostLock(eye,ink,[[-s*.115,.021,-.021],[0,.092,-.016],[s*.105,.058,-.016],[s*.158,.085,-.011]],.018)
  }else{
   const rim=group(head,s*.186,-.001,-.469)
   rim.rotation.y=-s*.312
   const loop=[[-.152,.058],[-.131,.111],[0,.119],[.131,.111],[.152,.058],[.136,-.091],[.099,-.112],[-.099,-.112],[-.136,-.091],[-.152,.058]]
   tube(rim,loop.map(([x,y])=>[x,y,0]),.015,ink)
   rod(head,ink,[s*.329,.041,-.425],[s*.456,.033,-.012],.018)
  }
 }
 if(!xiaobei)rod(head,ink,[-.051,.018,-.515],[.051,.018,-.515],.017)
 for(const part of [body,head,eyes])packTourParts(part,true)
 rider.add(body,head)
 head.position.set(0,1.086,-.195)
 head.add(eyes)
 eyes.position.y=.002
 rider.userData.host={side,head,eyes,legs,upper,lower,inverse:new T.Quaternion()}
 return rider
}

export function poseRideHost(g,time,turn,wave=0){
 const {side,head,eyes,legs,upper,lower,inverse}=g.userData.host
 const seat=g.parent,{pedals,crank}=seat.parent.userData.drive
 pedalPose(legs,pedals,seat.position)
 const t=reduce?0:time,hello=clamp(wave,0,1)
 const blink=(t+side*.68+1.2)%4.1
 eyes.scale.y=reduce||hello?1:1-.85*Math.max(0,1-Math.abs(blink-2.2)/.098)
 head.position.x=reduce?0:.015*Math.sin(crank.rotation.x)
 head.rotation.set(.019*Math.sin(t*2.7),.18*turn+.071*Math.sin(t*.9)+side*.14*hello,-turn*.086+side*.093*hello)
 upper.rotation.set(-.37+.72*hello,-side*(.457+.78*hello),0,'YXZ')
 lower.rotation.set(.245+hello*(.93+.245*Math.sin(9*t)),side*(.032-1.26*hello),side*hello*1.11,'YXZ')
 lower.quaternion.premultiply(inverse.copy(upper.quaternion).invert())
}
