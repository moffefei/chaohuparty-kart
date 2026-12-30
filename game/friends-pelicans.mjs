// The tabby from the year-end special peeks over the front of the wicker basket.
function rideTabby(body){
 const ginger=0xf38921,cream=0xfff0ce,fur=0xcc4c18
 const kitten=group(body,0,.357,-1.419)
 kitten.rotation.y=-.127
 orb(kitten,ginger,0,-.155,.051,.157,.157,.149)
 orb(kitten,ginger,0,0,0,.18,.15,.147)
 for(const s of [-1,1]){
  const ear=mesh(kitten,new T.ConeGeometry(.082,.177,8),ginger,s*.12,.113,.005,1,1,.8)
  ear.rotation.z=-s*.38
  mesh(kitten,new T.ConeGeometry(.046,.114,8),0xffa68a,s*.123,.121,-.028,1,1,.5).rotation.z=-s*.38
  orb(kitten,cream,s*.097,-.154,-.211,.056,.053,.071)
  orb(kitten,cream,s*.036,-.062,-.121,.062,.047,.03)
  orb(kitten,toyGloss,s*.077,.009,-.132,.029,.036,.024)
  orb(kitten,toyGlint,s*.077+.008,.023,-.155,.009,.01,.006)
  orb(kitten,fur,s*.054,.099,-.099,.014,.034,.017).rotation.z=-s*.29
 }
 orb(kitten,fur,0,.098,-.11,.015,.047,.021)
 orb(kitten,0x882f2e,0,-.043,-.151,.019,.014,.012)
}
// Bicycle saddle coordinates, as for 阿鹕. Keep the waving shoulder, head
// and eyelids separate while baking the rest of each outfit into the body.
export function makeRidePelican(seat,i){
 const dad=i===1,bird=group(seat),body=group(bird),head=group(bird,0,dad?1.245:1.129,dad?-.152:-.198)
 const snow=0xfffcf1,ink=0x202539,steel=0x777a8d,scarf=0xe75d12,cocoa=0x5a3020
 const legs=cycleLegs(bird,false,snow,ink),side=dad?1:-1
 const eyes=new T.Group(),wing=group(bird),shoulder=dad?.36:.296
 eyes.position.y=.013
 const scale=dad?1.19:1
 head.scale.setScalar(scale)
 const vest=group(body)
 vest.scale.setScalar(scale)
 toyOval(vest,snow,0,.294,0,.36,.355,.313)
 orb(vest,snow,0,.693,-.069,.185,.332,.181).rotation.x=-.21
 for(let k=-2;k<=2;k++)
  orb(vest,k%2?snow:0xffedcf,.08*k,.154,.313,.094,.072,.253).rotation.set(-.25,.2*k,0)
 if(dad){
  // Loops and tassels of the father's orange knitted scarf.
  for(let k=0;k<3;k++)
   orb(vest,k===1?0xc3450c:scarf,0,.56+.065*k,-.048,.334,.106,.325).rotation.z=.11*(k-1)
  orb(vest,scarf,.154,.615,.219,.116,.107,.112)
  for(const s of [-1,1]){
   const tail=group(vest,.134,.63,.262)
   tail.rotation.set(.15+s*.21,.14+s*.36,s*.48)
   const z=.588+s*.077
   orb(tail,scarf,0,0,z*.48,.104,.043,z*.588)
   for(const x of [-.058,0,.058])toyLimb(tail,0xff9752,[x,0,z*.88],[x,0,z+.063],.02)
  }
 }else{
  ahuSatchel(vest)
  rideTabby(body)
 }
 // The neutral pose is anchored at the actual grips, even for the taller torso.
 for(const s of [-1,1]){
  const arm=s===side?wing:group(body)
  arm.position.set(s*shoulder,.44,-.055)
  const elbow=[s*.134,-.127,-.265],grip=[s*(.39-shoulder),0,-.767]
  toyLimb(arm,snow,[0,0,0],elbow,.135)
  toyLimb(arm,snow,elbow,grip,.096)
  for(let k=0;k<5;k++){
   const z=.095-.116*k
   toyLimb(arm,ink,[s*.092,-.103,z-.041],[s*.16,-.248,z+.238],.066)
   toyLimb(arm,snow,[s*.077,-.008,z-.065],[s*.17,-.165,z+.147],.084)
  }
  orb(arm,snow,...grip,.113,.102,.111)
  for(let k=-1;k<2;k++)toyLimb(arm,snow,[grip[0],.056*k,-.724],[grip[0],.101*k,-.937+.039*k*k],.052)
  orb(arm,snow,grip[0]-s*.081,.052,-.785,.054,.07,.067)
 }
 // A deep peach pouch, upturned smile line and a small hooked tip.
 toyOval(head,snow,0,0,0,.383,.362,.363)
 const bill=group(head,0,-.045,0)
 bill.scale.z=dad?1.24:1.19
 travellerLoft(bill,0xff9367,'ride-pouch',[
  [-.824,-.124,0,0],[-.757,-.16,.077,.047],[-.633,-.224,.143,.111],
  [-.479,-.24,.176,.141],[-.348,-.172,.187,.135],[-.194,-.101,0,0]])
 travellerLoft(bill,0x8d2919,'ride-smile',[
  [-.831,-.11,0,0],[-.753,-.106,.096,.028],[-.633,-.107,.145,.051],
  [-.542,-.096,.17,.059],[-.419,-.073,.181,.045],[-.341,-.058,.194,.024],[-.21,-.028,0,0]])
 travellerLoft(bill,0xff8015,'ride-beak',[
  [-.875,-.139,0,0],[-.838,-.098,.051,.028],[-.721,-.068,.117,.035],
  [-.529,-.037,.169,.05],[-.33,-.003,.191,.067],[-.215,.016,0,0]])
 toyLimb(bill,0xff8015,[0,-.102,-.858],[0,-.169,-.866],.022)
 if(dad){
  orb(head,steel,0,.093,.146,.373,.301,.321)
  for(let j=-2;j<=2;j++){
   toyLimb(head,j%2?0xaaa9ba:steel,[.064*j,.2,.157],[.083*j-.04,.042*j,.547+j*.034],.097)
   toyLimb(head,j%2?steel:0x9897ab,[.077*j,.315,.099],[.104*j-.04,.186-.025*j,.516-.019*j*j],.079)
  }
 }else{
  ahuHelmet(head)
  for(let j=-1;j<=1;j++)
   toyLimb(head,snow,[.064*j,.05,.19],[.097*j,.042+.032*j,.647+j*.045],.078)
 }
 for(const s of [-1,1]){
  const x=.211*s,eye=group(eyes,x,0,-.293)
  eye.rotation.y=-s*.43
  orb(eye,snow,0,0,-.014,.089,.104,.052)
  orb(eye,toyGloss,-s*.006,0,-.033,.069,.084,.05)
  orb(eye,toyGlint,.012,.037,-.079,.023,.025,.01)
  orb(eye,toyGlint,-.026,-.025,-.079,.01,.01,.007)
  orb(head,0xff957f,s*.277,-.094,-.244,.061,.035,.025).rotation.y=-s*.68
  orb(bill,0xbb4e22,s*.072,.049,-.377,.016,.009,.041).rotation.x=.142
  for(let k=0;k<5;k++){
   const y=.034*k
   toyLimb(head,dad?(k%2?0xaaa9ba:steel):snow,[s*.127,y-.04,.122],[s*(.19+.044*k),y-.114,.619-k*.053],.069)
  }
  if(dad){
   const glasses=group(head,s*.226,.011,-.373)
   glasses.rotation.y=-s*.405
   mesh(glasses,new T.TorusGeometry(.121,.019,6,24),cocoa,0,0,0,1,1,1)
   toyLimb(head,cocoa,[s*.331,.026,-.32],[s*.402,.006,-.025],.02)
   tube(head,[[x*.54,.15,-.32],[x,.182,-.25],[x*1.42,.146,-.173]],.031,steel)
   for(let k=0;k<5;k++){
    const a=k*.32
    toyLimb(head,k%2?0xaaa9ba:steel,[s*.287*Math.sin(a),.341*Math.cos(a),-.146],[s*.408*Math.sin(a+.23),.382*Math.cos(a+.23),.386],.079)
   }
  }else{
   orb(head,ink,x,.136,-.274,.079,.02,.021).rotation.set(0,-s*.45,s*.225)
  }
 }
 if(dad)cylinder(head,cocoa,0,.012,-.418,.018,.214,'x')
 // Only the large contours need full-resolution geometry in the group shot.
 const detail=new T.SphereGeometry(1,10,7)
 for(const part of [body,head,eyes,wing]){
  part.traverse(o=>{
   if(o.geometry===ball&&o.scale.x<.18)o.geometry=detail
  })
  packTourParts(part,true)
 }
 head.add(eyes)
 bird.userData={head,eyes,wing,side,legs}
 return bird
}

export function poseRidePelican(g,time,turn,wave=0){
 const {head,eyes,wing,side,legs}=g.userData,seat=g.parent
 const {pedals,crank}=seat.parent.userData.drive
 pedalPose(legs,pedals,seat.position)
 const t=reduce?0:time,hello=clamp(wave,0,1),phase=t+side*.7
 const blink=(t+side*.72+4.3)%4.3
 eyes.scale.y=reduce?1:1-.94*Math.max(0,1-Math.abs(blink-2.2)/.094)
 head.position.x=reduce?0:.018*Math.sin(crank.rotation.x)
 head.rotation.set(.018*Math.sin(phase*2.47)+.075*hello,.2*turn+.058*Math.sin(phase)+.15*side*hello,-.109*turn+.097*side*hello)
 // Turn the wing out from the bars first, then lift it clear of the bill.
 wing.rotation.set(0,-side*1.53*hello,side*hello*hello*(.87+.245*Math.sin(phase*9)),'ZYX')
}
