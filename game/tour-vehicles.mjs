// Four lake-tour miniatures. Local axes: the nose is -Z and the road is Y=0.
// Merge static trim in local coordinates. Wheels and rider remain independent.
// Bake the bike's many enamel and metal colors into two shared materials.
const cycleFinish=[.11,.58].map(metalness=>new T.MeshStandardMaterial({vertexColors:true,metalness,roughness:metalness>.3?.24:.46}))
function packTourParts(root,tint=false){
 const parts=new Map()
 root.updateMatrixWorld(true)
 const intoLocal=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(!o.isMesh)return
  let m=o.material
  const part=o.geometry.clone().applyMatrix4(intoLocal.clone().multiply(o.matrixWorld))
  if(tint&&m.isMeshStandardMaterial){
   const colors=new Float32Array(part.attributes.position.count*3)
   for(let i=0;i<colors.length;i+=3)m.color.toArray(colors,i)
   part.setAttribute('color',new T.BufferAttribute(colors,3))
   m=cycleFinish[Number(m.metalness>.3)]
  }
  if(!parts.has(m))parts.set(m,[])
  parts.get(m).push(part)
 })
 root.clear()
 for(const [material,list] of parts){
  const geo=new T.BufferGeometry()
  const count=list.reduce((n,g)=>n+g.attributes.position.count,0)
  for(const key of ['position','normal',material.vertexColors?'color':'uv']){
   const size=key==='uv'?2:3,data=new Float32Array(count*size)
   let offset=0
   for(const g of list){
    if(g.attributes[key])data.set(g.attributes[key].array,offset)
    offset+=g.attributes.position.count*size
   }
   geo.setAttribute(key,new T.BufferAttribute(data,size))
  }
  const index=[]
  let base=0
  for(const g of list){
   const n=g.attributes.position.count
   if(g.index)for(const i of g.index.array)index.push(base+i)
   else for(let j=0;j<n;j++)index.push(base+j)
   base+=n
  }
  geo.setIndex(index)
  const item=new T.Mesh(geo,material)
  item.castShadow=item.receiveShadow=!!material.isMeshStandardMaterial
  root.add(item)
 }
}

// Variable-width fairings are lofted from elliptical sections drawn along Z.
function tourFairing(p,m,stations){
 const pos=[],idx=[],n=32
 for(const [j,[z,w,y,h]] of stations.entries()){
  for(let i=0;i<n;i++){
   const a=i*TAU/n
   pos.push(Math.cos(a)*w,y+Math.sin(a)*h,z)
   if(j===0)continue
   const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
   idx.push(u,v,u+n,u+n,v,v+n)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setIndex(idx);geom.computeVertexNormals()
 set(p,new T.Mesh(geom,m),0,0,0)
}

// The step-through bike is built at the same scale as the other miniatures.
// The front fork, its mudguard and basket swivel with the wheel. Hand grips
// stay near the steering axis so the small road corrections keep hands in place.
function lakeBicycle(parent,teal=0x00978d,wheels=null,basketOn=true){
 const root=group(parent),frame=group(root),seat=group(root,0,1.32,.38),axles=[]
 const ivory=0xffe1a2,tyre=0x20222a,saddle=0x863f27,ink=0x1b2b3d
 const silver=new T.MeshStandardMaterial({color:0xe0e8f0,metalness:.59,roughness:.24})
 const radius=.52,hub=radius+.026,base=.987,bb=.118,reach=.223
 const front=group(root,0,hub,-base),fork=group(front,0,-hub,base)
 const bar=(a,b,r=.028,m=teal)=>rod(frame,m,a,b,r)
 shade(frame,0,.046,0,1.45,3.62)
 for(const h of [-1,1]){
  const z=h*base,pivot=h<0?front:group(root,0,hub,z),spin=group(pivot)
  axles.push({pivot,spin,r:radius,steerable:h<0})
  shade(frame,0,.051,z,.53,.93)
  // A narrow dark tread, cream sidewalls and a polished rim. The spokes
  // alternate left and right hub flanges and carry two amber reflectors.
  if(wheels){
   // Share the original packed rim and spokes while spinning independently.
   for(const part of wheels[Number(h>0)].spin.children)spin.add(part.clone())
  }else{
   ring(spin,tyre,0,0,0,.468,.052).rotation.y=pi/2
   ring(spin,silver,0,0,0,.412,.022).rotation.y=pi/2
   for(const s of [-1,1]){
    ring(spin,ivory,s*.031,0,0,.454,.022).rotation.y=pi/2
    cylinder(spin,silver,s*.045,0,0,.053,.021,'x')
   }
   for(let i=0;i<24;i++){
    const a=TAU*i/24,y=Math.cos(a),v=Math.sin(a)
    rod(spin,silver,[i%2?.044:-.044,-v*.036,y*.036],[0,.411*y,.411*v],.0055)
    if(i%12===0)orb(spin,0xffa21a,0,y*.328,0,.019,.056,.019)
   }
   cylinder(spin,ink,0,0,0,.038,.151,'x')
   packTourParts(spin,true)
  }
  const f=h<0?fork:frame
  const guard=new T.TorusGeometry(.561,.023,10,40,h<0?2.51:2.78)
  const mud=set(f,new T.Mesh(guard,paint(teal)),0,hub,z)
  mud.scale.z=3
  mud.rotation.set(h<0?-.68:-1.02,pi/2,pi/2)
  for(const s of [-1,1]){
   const x=s*.083
   cylinder(f,silver,x,hub,z,.044,.074,'x')
   cylinder(f,toyBrass,s*.124,hub,z,.024,.018,'x')
   rod(f,silver,[x,hub,z],[s*.056,hub-.062,z+.554],.009)
   if(h<0){
    tube(fork,[[x,hub,z],[x,.666,-.91],[x,1.045,-.755],[0,1.16,-.706]],.036,teal)
   }else{
    bar([x,hub,z],[s*.055,hub,bb])
    bar([x,hub,z],[s*.04,1.064,.297])
    for(const top of [.875,1.292])bar([x,hub,z],[s*.115,1.16,top],.014,silver)
    bar([s*.115,1.16,.603],[s*.115,1.16,1.391],.017,silver)
   }
  }
 }
 for(const z of [.615,.874,1.122,1.381])bar([-.115,1.16,z],[.115,1.16,z],.013,silver)
 bar([0,1.16,.61],[0,1.129,.322],.016,silver)
 cylinder(frame,silver,0,1.135,1.389,.079,.061,'z')
 cylinder(frame,0xe82916,0,1.135,1.429,.061,.026,'z')
 // The low double down tube, seat stays, spring saddle and rivets.
 tube(frame,[[0,hub,bb],[0,.57,-.153],[0,.746,-.414],[0,1.151,-.701]],.041,teal)
 tube(frame,[[0,.696,.172],[0,.723,-.153],[0,.881,-.414],[0,1.378,-.607]],.036,teal)
 bar([0,hub,bb],[0,1.1,.307],.044)
 bar([0,1.064,.294],[0,1.281,.376],.032,silver)
 bar([0,1.083,.293],[0,1.123,.308],.052,toyBrass)
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)ring(frame,silver,s*.081,1.184+j*.031,.446,.041,.013).rotation.x=pi/2
  bar([s*.081,1.18,.446],[0,1.2,.35],.015,silver)
  for(const z of [.333,.408,.483])orb(frame,toyBrass,s*.167,1.26,z,.014,.014,.014)
 }
 orb(frame,saddle,0,1.263,.404,.186,.084,.221)
 orb(frame,saddle,0,1.274,.237,.109,.067,.164)
 // Steering head, swept bar, leather grips, brake levers and thumb bell.
 bar([0,1.126,-.718],[0,1.446,-.581],.056)
 bar([0,1.438,-.584],[0,1.657,-.513],.033,silver)
 for(const h of [1.174,1.412])cylinder(frame,toyBrass,0,h,-.718+.428*(h-1.126),.06,.027).rotation.x=.405
 for(const s of [-1,1]){
  tube(frame,[[0,1.656,-.513],[s*.185,1.708,-.546],[s*.294,1.754,-.514],[s*.38,1.76,-.444]],.03,silver)
  bar([s*.29,1.76,-.506],[s*.482,1.76,-.369],.046,saddle)
  bar([s*.468,1.76,-.379],[s*.494,1.76,-.361],.049,toyBrass)
  bar([s*.303,1.745,-.516],[s*.493,1.702,-.477],.014,silver)
 }
 cylinder(frame,ink,-.236,1.771,-.542,.031,.093)
 const bell=group(root,-.236,1.77,-.542)
 cylinder(bell,ink,0,.036,0,.085,.021)
 orb(bell,0xff670a,0,.054,0,.093,.073,.093)
 cylinder(bell,silver,0,.128,0,.015,.014)
 packTourParts(bell,true)
 bar([-.237,1.791,-.539],[-.3,1.804,-.488],.012,ink)
 // An open wicker basket. Each row passes alternately inside and outside
 // the uprights. Closed hoops and a recessed floor stay visible from above.
 if(basketOn){
  const basket=group(fork,0,1.159,-1.013)
  cylinder(basket,0x98522a,0,0,0,.199,.034)
  for(let j=0;j<24;j++){
   const a=TAU*j/24,x=Math.cos(a),z=Math.sin(a)
   rod(basket,0x93502a,[.19*x,0,.19*z],[.264*x,.349,.264*z],.012)
  }
  for(let j=0;j<11;j++){
   const y=.015+j*.032,r=.19+.212*y
   const pts=Array.from({length:48},(_,i)=>{
    const a=TAU*i/48,k=r+.014*Math.cos(a*12+j*pi)
    return V(k*Math.cos(a),y,k*Math.sin(a))
   })
   const weave=new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),96,.016,6,true)
   set(basket,new T.Mesh(weave,paint(j%2?0xc37b40:0xdf9b52)),0,0,0)
  }
  ring(basket,0x9f5429,0,.353,0,.266,.023).rotation.x=pi/2
  ring(basket,0xe9ae62,0,.361,0,.268,.014).rotation.x=pi/2
  for(const y of [1.221,1.387])rod(fork,silver,[0,y,-.829],[0,y,-.71+.41*(y-1.126)],.025)
 }else{
  rod(fork,silver,[0,1.24,-.66],[0,1.31,-.84],.031)
  cylinder(fork,teal,0,1.35,-.84,.133,.18,'z')
  cylinder(fork,silver,0,1.35,-.944,.128,.04,'z')
  orb(fork,0xfff5c5,0,1.35,-.965,.097,.097,.044)
 }
 // Rear sprocket, chain, front chainring, cranks and independent pedals.
 const crank=group(root,0,hub,bb),pedals=[]
 const chainring=.164,sprocket=.041
 for(const s of [-1,1]){
  bar([-.109,hub+s*chainring,bb],[-.109,hub+s*sprocket,base],.011,ink)
  rod(crank,silver,[s*.162,0,0],[s*.162,s*reach,0],.027)
  cylinder(crank,silver,s*.187,s*reach,0,.034,.099,'x')
  const pedal=group(root,s*.29,hub,bb)
  box(pedal,ink,0,0,0,.187,.046,.134)
  for(const z of [-.071,.071])box(pedal,0xffac27,0,0,z,.138,.022,.012)
  packTourParts(pedal,true)
  pedals.push(pedal)
 }
 cylinder(frame,ink,-.11,hub,base,sprocket,.028,'x')
 cylinder(crank,silver,0,0,0,.047,.38,'x')
 ring(crank,silver,-.109,0,0,chainring,.019).rotation.y=pi/2
 for(let i=0;i<5;i++){
  const a=TAU*i/5
  rod(crank,teal,[-.109,0,0],[-.109,chainring*Math.cos(a),chainring*Math.sin(a)],.016)
 }
 box(frame,teal,-.103,hub+.127,.56,.05,.095,.861).rotation.x=.14
 packTourParts(frame,true);packTourParts(crank,true);packTourParts(fork,true)
 root.userData={seat,axles,ride:3,drive:{crank,pedals,reach,bell,ratio:sprocket/chainring}}
 tourVehiclePose(root,0,0)
 return root
}

export function makeTourVehicle(parent,ride){
 if(ride===3)return lakeBicycle(parent)
 const root=group(parent),frame=group(root),axles=[]
 const m=(color,metalness=.22,roughness=.27)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const lacquer=m([0xef2940,0x00ac87,0xe12a30][ride]),ivory=m(0xfff3d8,.08)
 const brass=m(0xffb321,.57,.22),steel=m(0xd1ddef,.65,.22),ink=m(0x172136,.31,.34)
 const leather=m(0x75362a,.07,.58),tyre=m(0x191c24,.05,.68),glass=m(0x164366,.53,.12)
 const azure=m(0x1463df),honey=m(0xffb21f,.12),rim=m(0x373f4d,.62,.27)
 const ruby=paint(0xff362e,false),lamp=paint(0xfff7cd,false),yellow=paint(0xffad1d,false)
 const both=[-1,1]
 const trim=(mat,x,y,z,w,h,d,r=.04)=>set(frame,new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),paint(mat)),x,y,z)
 const signage=(mt,x,y,z,w,h,angle=0)=>{const sign=mesh(frame,plane,mt,x,y,z,w,h,1);sign.rotation.y=angle;return sign}
 const bar=(mat,a,b,r=.033)=>rod(frame,mat,a,b,r)
 const seat=group(root,0,[1.37,1.31,2.61][ride],[.19,-.47,-1.28][ride])
 const {y:sy,z:sz}=seat.position
 const livery=texture((c,w,h)=>{
  c.fillStyle='#fff9e9';c.fillRect(0,0,w,h)
  c.drawImage(logo.map.image,0,-43,w,w*3/7)
 },512,134)
 const placard=label('环 巢 湖　2026','#092843','#ffe597',78)
 function wheel(x,z,r,w,steerable){
  const pivot=group(root,x,r+.027,z),spin=group(pivot)
  axles.push({pivot,spin,r,steerable})
  const profile=[[.61,-.91],[.73,-.997],[.83,-1],[.9,-.93],[.97,-.69]]
  for(const t of [-.42,.42])profile.push([1,t-.044],[.976,t-.035],[.976,t+.035],[1,t+.044])
  profile.push([.97,.69],[.9,.93],[.83,1],[.73,.997],[.61,.91])
  const tread=new T.LatheGeometry(profile.map(([v,a])=>new T.Vector2(r*v,a*w*.5)),44)
  set(spin,new T.Mesh(tread,tyre),0,0,0).rotation.z=pi/2
  cylinder(spin,rim,0,0,0,.649*r,w*.64,'x')
  for(const h of both){
   if(x!==0&&x*h<0)continue
   const u=h*w*.5
   ring(spin,ride===0?brass:steel,u,0,0,r*.64,.022).rotation.y=pi/2
   cylinder(spin,steel,u*.85,0,0,.52*r,.023,'x')
   for(let n=0;n<12;n++){
    const a=TAU*n/12
    cylinder(spin,ink,u*.87+ h*.012,.425*r*Math.cos(a),.425*r*Math.sin(a),r*.036,.012,'x')
    if(n%2===0){
     const strut=group(spin)
     strut.rotation.x=a
     box(strut,ride===0?rim:ivory,u,.34*r,0,.039,.58*r,.09*r).rotation.x=-.16
     cylinder(strut,steel,u+h*.045,r*.165,0,.023,.034,'x')
    }
   }
   cylinder(spin,rim,u,0,0,r*.243,.085,'x')
   cylinder(spin,ride===1?honey:lacquer,u+.06*h,0,0,r*.132,.048,'x')
  }
  shade(frame,x,.057,z,2*w,1.9*r)
  packTourParts(spin)
 }
 function fork(z,r,w,crown){
  for(const h of both){
   const x=h*(w*.5+.075)
   bar(steel,[x,r,z],[x,r+.33,z+.1],.057)
   bar(brass,[x,r+.26,z+.075],[x,crown,z+.32],.068)
   cylinder(frame,ink,x,r,z,.094,.13,'x')
   cylinder(frame,steel,x+h*.066,r,z,.045,.015,'x')
  }
  const guard=new T.CylinderGeometry(r+.072,r+.072,w+.097,34,1,true,-1.12,2.34)
  const arch=set(frame,new T.Mesh(guard,lacquer),0,r+.027,z)
  arch.rotation.set(-pi/2,0,pi/2)
 }
 function handlebars(){
  const y=sy+.44,z=sz-.61
  bar(ink,[0,sy-.16,z-.06],[0,y-.08,z-.11],.072)
  for(const h of both){
   bar(steel,[0,y-.08,z-.11],[h*.34,y,z])
   cylinder(frame,tyre,h*.414,y,z,.055,.284,'x')
   cylinder(frame,brass,h*.56,y,z,.061,.034,'x')
   bar(steel,[h*.28,y-.045,z-.05],[h*.52,y-.012,z-.086],.014)
   bar(ink,[h*.42,y,z-.06],[h*.661,y+.205,z-.186],.018)
   orb(frame,ink,h*.665,y+.22,z-.19,.142,.079,.046)
   orb(frame,glass,h*.665,y+.22,z-.166,.125,.062,.032)
  }
  trim(ink,0,y-.055,z-.164,.4,.19,.08,.04).rotation.x=-.4
  trim(paint(0x6de8ef,false),0,y-.05,z-.124,.31,.1,.023).rotation.x=-.4
 }
 function motorbike(){
  // ZXMOTO-inspired road racer. Artistic proportions and an original red/blue livery.
  shade(frame,0,.049,0,2.12,4.65)
  wheel(0,-1.203,.528,.29,true);wheel(0,1.19,.567,.442,false)
  fork(-1.203,.528,.29,1.55)
  trim(ink,0,.796,-.07,.78,.81,1.35,.18)
  for(const h of both){
   bar(rim,[h*.26,.68,.145],[h*.32,.59,1.19],.093)
   bar(steel,[h*.24,.69,.21],[h*.22,1.32,.965],.042)
   bar(ink,[h*.26,1.25,.77],[h*.18,1.46,-.593],.072)
   cylinder(frame,steel,h*.299,.595,1.19,.085,.125,'x')
   cylinder(frame,brass,h*.361,.595,1.19,.055,.025,'x')
   cylinder(frame,rim,h*.39,.746,.084,.263,.066,'x')
   cylinder(frame,brass,h*.422,.746,.084,.216,.053,'x')
   cylinder(frame,ink,h*.451,.746,.084,.157,.024,'x')
   for(let n=0;n<6;n++)cylinder(frame,steel,h*.458,.746+.181*Math.cos(TAU*n/6),.084+.181*Math.sin(TAU*n/6),.016,.023,'x')
   bar(steel,[h*.25,.645,.2],[h*.512,.59,.24],.04)
   tube(frame,[[.18*h,.625,-.58],[.215*h,.328,-.258],[h*.326,.371,.28],[.435*h,.658,.687]],.067,brass)
   const muffler=group(frame,h*.456,.778,1.012)
   muffler.rotation.set(-.29,.108*h,0)
   cylinder(muffler,ink,0,0,0,.133,.839,'z')
   for(const p of [-.398,-.19,.25,.403])ring(muffler,steel,0,0,p,.131,.018)
   cylinder(muffler,metal,0,0,.447,.111,.093,'z')
   cylinder(muffler,tyre,0,0,.497,.087,.012,'z')
  }
  tourFairing(frame,azure,[[-.91,.001,.59,.001],[-.638,.33,.59,.278],[-.51,.427,.628,.327],[.18,.36,.425,.124],[.53,.001,.482,.001]])
  tourFairing(frame,lacquer,[[-1.58,.005,1.312,.01],[-1.33,.255,1.426,.156],[-1.04,.41,1.444,.229],[-.747,.458,1.21,.427],[-.398,.46,1.045,.438],[-.149,.411,1.03,.37],[.066,.32,1.164,.158],[.231,.001,1.27,.001]])
  tourFairing(frame,ivory,[[-.86,.008,1.4,.005],[-.62,.312,1.456,.25],[-.354,.377,1.445,.249],[.062,.21,1.295,.139],[.174,.001,1.28,.001]])
  tourFairing(frame,glass,[[-1.39,.001,1.52,.001],[-1.175,.247,1.613,.124],[-.86,.263,1.714,.158],[-.675,.21,1.744,.146],[-.64,.001,1.768,.001]])
  const name=label('张雪机车','#fff8e9','#102042',99)
  for(const h of both){
   trim(ivory,h*.413,1.108,-.535,.1,.27,.945,.035).rotation.x=.36
   signage(name,h*.465,1.107,-.535,.716,.196,h*pi/2).rotation.x=.36
   for(let n=0;n<3;n++)trim(ink,h*.458,.828+n*.058,-.42,.018,.033,.26,.012).rotation.x=.38
   trim(azure,h*.389,1.378,-.913,.115,.145,.754,.045).rotation.x=.416
   const eye=group(frame,h*.183,1.394,-1.465)
   eye.rotation.set(.13,-h*.50,h*.286)
   orb(eye,ink,0,0,0,.214,.087,.061)
   orb(eye,lamp,0,0,-.037,.163,.048,.041)
   orb(eye,white,0,.009,-.069,.122,.023,.016)
   trim(ink,h*.418,1.201,-1.129,.386,.048,.202,.021).rotation.z=h*.13
  }
  trim(tyre,0,1.268,.296,.65,.212,.809,.101).rotation.x=.054
  tourFairing(frame,lacquer,[[.381,0,1.228,0],[.657,.362,1.271,.169],[1.037,.344,1.353,.178],[1.39,.217,1.431,.098],[1.446,.001,1.424,.001]])
  trim(azure,0,1.47,.943,.541,.133,.56,.062).rotation.x=-.196
  trim(ink,0,1.397,1.355,.527,.114,.122,.05)
  trim(ruby,0,1.4,1.42,.433,.064,.031,.023)
  trim(ink,0,1.187,1.543,.523,.22,.06)
  signage(livery,0,1.19,1.576,.499,.129)
  bar(ink,[0,1.26,1.29],[0,1.17,1.54])
  handlebars()
 }
 function tricycle(){
  shade(frame,0,.046,.33,2.86,4.66)
  wheel(0,-1.453,.462,.293,true);fork(-1.453,.462,.293,1.41)
  trim(ink,0,.393,.456,1.54,.27,2.66,.115)
  trim(lacquer,0,.608,.561,1.678,.343,2.53,.156)
  trim(ivory,0,.764,.46,1.69,.086,2.606,.042)
  trim(leather,0,.839,.796,1.514,.115,1.854)
  trim(ink,0,1.105,sz,.673,.438,.536,.118)
  trim(brass,0,1.225,sz,.821,.046,.618,.022)
  trim(leather,0,1.271,sz,.891,.103,.662,.047)
  trim(lacquer,0,.904,-1.048,.936,1.018,.296,.142).rotation.x=.222
  trim(ivory,0,.969,-1.173,.22,.84,.114).rotation.x=.22
  for(const [z,r,col] of [[-1.285,.234,ink],[-1.366,.203,steel],[-1.401,.167,lamp]])cylinder(frame,col,0,1.341,z,r,.113,'z')
  handlebars()
  trim(lacquer,0,1.217,1.574,1.69,.76,.39,.16)
  trim(ivory,0,1.099,1.787,1.561,.256,.066)
  signage(livery,0,1.1,1.824,.8,.207)
  trim(leather,0,1.115,1.018,1.498,.168,.68,.076)
  trim(leather,0,1.401,1.324,1.52,.518,.176,.08)
  for(let j=-6;j<=6;j++)bar(0x964731,[j*.11,1.231,1.242],[j*.11,1.591,1.242],.011)
  for(const h of both){
   wheel(h*.805,1.058,.431,.343,false)
   trim(tyre,h*.385,.877,-.745,.39,.092,.384)
   for(let j=0;j<4;j++)box(frame,steel,h*.385,.924,-.644-j*.062,.294,.013,.015)
   trim(lacquer,h*.844,.983,1.021,.413,.164,1.181,.08)
   trim(ivory,h*.832,1.038,.998,.426,.068,1.04,.033)
   for(const z of [.509,1.592])bar(brass,[h*.8,.79,z],[h*.84,1.986,z],.039)
   for(const y of [1.29,1.49])bar(steel,[h*.803,y,.506],[h*.81,y,1.644])
   bar(brass,[h*.82,1.664,1.59],[h*.82,1.98,1.104])
   trim(ink,h*.621,.803,1.798,.298,.196,.152,.074)
   for(const j of [-1,1])cylinder(frame,j===h?ruby:yellow,h*.619+j*.066,.814,1.878,.051,.045,'z')
  }
  bar(steel,[-.893,.485,1.827],[.893,.485,1.827],.064)
  // A short striped canopy leaves the rider's head and hands visible.
  trim(honey,0,1.973,1.13,1.98,.18,1.482,.102)
  for(let j=-4;j<=4;j++){
   const x=j*.212,color=j%2?ivory:honey
   trim(color,x,2.016,1.13,.214,.106,1.459,.049)
   for(const z of [.42,1.841])orb(frame,color,x,1.898,z,.109,.139,.046)
   if(Math.abs(j)<4)for(const h of both)orb(frame,color,h*.957,1.895,1.13+x,.055,.147,.109)
  }
  signage(placard,0,1.4,1.805,1.095,.228)
  trim(ink,0,1.4,1.757,1.154,.27,.083)
 }
 function bus(){
  shade(frame,0,.05,0,3.6,6.82)
  trim(ink,0,.431,0,2.164,.302,4.84,.14)
  trim(lacquer,0,1.487,0,2.32,1.672,4.953,.212)
  trim(ivory,0,.941,0,2.342,.217,4.973,.088)
  trim(ink,0,1.711,0,2.347,1.056,4.973,.189)
  trim(glass,0,1.704,0,2.359,.899,4.989,.154)
  trim(honey,0,2.213,0,2.359,.13,4.968,.056)
  trim(lacquer,0,2.306,0,2.392,.167,4.99,.072)
  trim(leather,0,2.397,0,2.214,.078,4.807)
  for(let i=-5;i<=5;i++)box(frame,0xc38952,i*.19,2.438,0,.011,.004,4.652)
  const gleam=paint(0x437196)
  const number=label('26　巢 湖 环 线','#0c2341','#ffe18c',87)
  for(const h of both){
   for(const z of [-1.552,1.509]){
    wheel(h*.991,z,.491,.396,z<0)
    cylinder(frame,ink,h*.926,.511,z,.553,.136,'x')
    const arch=new T.TorusGeometry(.531,.049,9,32,pi)
    set(frame,new T.Mesh(arch,lacquer),h*1.164,.525,z).rotation.y=pi/2
   }
   for(let i=0;i<6;i++){
    const z=(i-2.5)*.846
    box(frame,ink,h*1.162,1.719,z,.056,1.016,.086)
    bar(steel,[h*1.138,2.369,z],[h*1.138,2.96,z],.029)
    if(i<5){
     box(frame,0x36637d,h*1.184,1.964,z+.426,.013,.033,.72)
     box(frame,gleam,h*1.181,1.733,z+.42,.009,.759,.052).rotation.x=-.39
     box(frame,gleam,h*1.181,1.733,z+.535,.009,.741,.018).rotation.x=-.39
    }
   }
   trim(ivory,h*1.142,2.65,0,.055,.303,4.635,.026)
   trim(lacquer,h*1.152,2.814,0,.083,.064,4.681,.03)
   bar(brass,[h*1.135,3.024,-2.219],[h*1.135,3.024,2.241],.044)
   signage(placard,h*1.173,2.651,0,1.108,.265,h*pi/2)
   signage(livery,h*1.175,.931,0,.919,.238,h*pi/2)
   for(const z of [.026,.897,1.806]){
    trim(ink,h*.583,2.518,z,.807,.162,.52,.062)
    trim(azure,h*.583,2.633,z,.816,.138,.555,.065)
    trim(azure,h*.583,2.867,z+.222,.819,.594,.151,.074)
    trim(ivory,h*.583,3.089,z+.219,.782,.147,.182,.066)
    for(const x of [.191,.978])bar(steel,[h*x,2.622,z-.086],[h*x,2.622,z+.22])
   }
   trim(lacquer,0,2.623,h*2.393,2.299,.599,.163,.078)
   bar(brass,[-1.131,3.019,h*2.199],[1.131,3.019,h*2.199],.043)
   trim(ink,0,2.634,h*2.463,1.782,.444,.081)
   signage(number,0,2.631,h*2.512,1.648,.37,h<0?pi:0)
   trim(ivory,0,.463,h*2.405,2.271,.196,.224,.094)
   trim(ink,0,.714,h*2.455,1.316,.334,.084)
   signage(livery,0,.725,h*2.501,.951,.256,h<0?pi:0)
   for(const s of both){
    const x=s*.907
    box(frame,gleam,x*.59,1.71,h*2.497,.076,.741,.011).rotation.z=-.417*h
    box(frame,gleam,x*.59+.14*h,1.71,h*2.497,.021,.741,.011).rotation.z=-.417*h
    trim(ink,x,.787,h*2.461,.319,.366,.135,.065)
    cylinder(frame,steel,x,.829,h*2.525,.125,.053,'z')
    cylinder(frame,h>0?ruby:lamp,x,.829,h*2.558,.097,.042,'z')
    trim(yellow,x,.651,h*2.526,.171,.037,.051)
    bar(steel,[x,1.438,h*2.496],[x*.35,1.711,h*2.51],.018)
   }
   box(frame,ink,0,1.743,h*2.49,.074,.915,.039)
   bar(ink,[h*1.047,1.983,-2.245],[h*1.312,2.066,-2.467])
   trim(lacquer,h*1.31,1.987,-2.465,.172,.346,.142)
  }
  trim(ink,0,2.509,sz,1.063,.19,.78,.087)
  trim(ink,0,2.823,sz+.325,1.044,.676,.165,.076)
  const helm=group(frame,0,sy+.44,sz-.61)
  helm.rotation.x=-.77
  ring(helm,ink,0,0,0,.393,.044)
  cylinder(helm,brass,0,0,0,.123,.085,'z')
  bar(steel,[-.39,sy+.44,sz-.61],[.39,sy+.44,sz-.61])
  bar(ink,[0,sy+.44,sz-.61],[0,2.45,-2.104],.066)
 }
 ;[motorbike,tricycle,bus][ride]()
 packTourParts(frame)
 root.userData={seat,axles,ride}
 return root
}

export function tourVehiclePose(g,s,turn,wind=0){
 const {axles,drive}=g.userData
 for(const {pivot,spin,r,steerable} of axles){
  spin.rotation.x=-(s/r)%TAU
  if(steerable)pivot.rotation.y=clamp(turn,-1,1)*(drive?.085:-.27)
 }
 if(drive){
  const {crank,pedals,reach,ratio,bell}=drive
  // The strike uses the same countdown as the speed boost, never wall time.
  const strike=clamp((4-wind)/.53,0,1)
  bell.rotation.z=reduce?0:.33*(1-strike)*Math.sin(strike*TAU*3)
  const phase=crank.rotation.x=(-.72-s*ratio/axles[1].r)%TAU
  for(const {position:p} of pedals){
   const r=Math.sign(p.x)*reach
   p.y=crank.position.y+r*Math.cos(phase)
   p.z=crank.position.z+r*Math.sin(phase)
  }
 }
}
