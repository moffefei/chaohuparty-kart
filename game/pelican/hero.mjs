// 阿鹕 faces -Z. Dynamic joints stay separate from their baked toy shells.
export function makeHero(mode){
 const root=new T.Group(), rig=group(root), bird=group(rig), chest=group(bird)
 const head=group(bird,0,.71,-.12), face=group(head), eyes=group(head)
 const swim=mode==='swim', plane=mode==='plane', ship=mode==='ship', boat=mode==='kayak'
 const pilot=plane||ship, seated=pilot||boat, fight=mode==='fight'
 const white=0xfffcf0,cream=0xffe9c3,ink=0x142646,blue=0x1250df,sky=0x1acafb
 const red=0xf34328,gold=0xffba17,peach=0xff8852,orange=0xff7d09,glow=0x93fff9
 const sides=[-1,1], feet=[], wings=[], rotors=[], jets=[]
 const scarf=group(bird,.18,.29,.29), hull=group(rig)
 const spin=Math.PI*2
 // Cross sections along the bill, the kayak and the rocket fairings.
 function shell(parent,color,sections){
  const p=[],idx=[],n=16,g=new T.BufferGeometry()
  sections.forEach(([z,y,rx,ry],k)=>{
   for(let j=0;j<n;j++){
    const a=j*spin/n
    p.push(rx*Math.cos(a),y+ry*Math.sin(a),z)
    if(k){
     const i=(k-1)*n+j,l=(k-1)*n+(j+1)%n
     idx.push(i,l,i+n,l,l+n,i+n)
    }
   }
  })
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return mesh(parent,g,color)
 }
 function hoop(parent,color,x,y,z,r,w){
  const obj=ring(parent,color,x,y,z,r,w)
  obj.rotation.x=Math.PI/2
  return obj
 }
 function plume(parent,color,from,to,r){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a)
  const center=a.lerp(b,.5),feather=orb(parent,color,...center.toArray(),r,r+d.length()/2,r)
  feather.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
 }
 orb(chest,white,0,-.05,0,.451,.507,.42)
 orb(chest,white,0,.27,-.05,.296,.4,.287)
 for(let i=-2;i<=2;i++)plume(chest,i%2?cream:white,
  [i*.065,-.23,.2],[i*.123,-.16,.69-.052*Math.abs(i)],.096)
 // A double-layer scarf with two trailing ends that stream behind the pilot.
 for(let i=0;i<2;i++)orb(chest,i?red:0xcc2c1f,0,.258+i*.087,-.041,.409,.131,.382).rotation.z=.11
 orb(chest,red,.186,.31,.263,.164,.154,.142)
 for(const s of sides){
  const length=s<0?.77:.52,tail=group(scarf)
  tail.rotation.set(.14+s*.12,s*.24,.13)
  orb(tail,red,0,0,length*.48,.122,.061,length*.64)
  orb(tail,gold,0,0,length*.85,.109,.054,.043)
 }
 if(swim){
  for(const s of sides){
   const x=.149*s
   cyl(chest,gold,x,-.02,.415,.132,.132,.588)
   for(const h of sides){
    orb(chest,gold,x,h*.29-.02,.415,.132,.131,.132)
    cyl(chest,ink,x,h*.162-.02,.415,.14,.14,.068)
   }
   cyl(chest,sky,x,.402,.415,.061,.061,.097)
  }
 }else if(!seated){
  const bag=group(chest,-.07,-.065,.375)
  bag.rotation.z=.127
  orb(bag,ink,0,0,0,.357,.31,.166)
  orb(bag,blue,0,.01,.028,.328,.291,.163)
  orb(bag,sky,0,.087,.101,.306,.144,.11)
  box(bag,gold,0,-.025,.201,.131,.145,.04)
  for(const s of sides)box(bag,cream,.194*s,.046,.194,.079,.041,.022)
 }
 // White cheek tufts, a flexible peach-coloured pouch and a hooked upper bill.
 orb(face,white,0,0,0,.518,.49,.504)
 shell(face,peach,[[-1.114,-.153,0,0],[-1.012,-.206,.116,.076],
  [-.831,-.275,.209,.157],[-.623,-.281,.243,.183],[-.404,-.193,.26,.158],[-.248,-.129,0,0]])
 shell(face,0x942d19,[[-1.109,-.129,0,0],[-1.001,-.134,.134,.022],
  [-.68,-.097,.239,.041],[-.475,-.066,.255,.052],[-.235,-.062,0,0]])
 shell(face,orange,[[-1.17,-.188,0,0],[-1.12,-.122,.078,.063],[-.946,-.086,.162,.067],
  [-.71,-.048,.236,.073],[-.462,-.031,.273,.097],[-.322,.02,0,0]])
 const cap=group(face,0,.198,.018)
 cap.rotation.x=.106
 orb(cap,ink,0,.038,0,.555,.236,.536)
 orb(cap,blue,0,.09,0,.564,.267,.553)
 orb(cap,blue,0,.067,-.25,.428,.07,.306)
 // Wrap the central yellow racing stripe over the helmet.
 const points=[]
 for(let i=0;i<=16;i++){
  const a=-1.47+i*.195
  points.push(new T.Vector3(0,.09+.25*Math.cos(a),.535*Math.sin(a)))
 }
 mesh(cap,new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.053,8,false),gold)
 const mask=swim||ship
 for(const s of sides){
  for(let i=0;i<3;i++)plume(face,i===1?cream:white,[s*.188,.015,.211],
   [s*(.256+i*.052),-.164+i*.085,.603-i*.066],.078)
  orb(face,0xff956e,.361*s,-.119,-.324,.082,.045,.035).rotation.y=-s*.64
  orb(face,0xc44915,s*.101,.045,-.562,.021,.012,.043).rotation.x=.151
  bar(face,ink,[s*.476,.275,-.083],[s*.513,-.062,-.04],.036)
  orb(face,ink,s*.512,.043,-.032,.064,.137,.128)
  orb(face,gold,s*.554,.043,-.032,.052,.102,.093)
  orb(face,white,s*.59,.043,-.032,.031,.056,.055)
  const eye=group(eyes,s*.263,.011,-.409)
  eye.rotation.y=-s*.41
  orb(eye,white,0,0,0,.138,.154,.066)
  orb(eye,0x07172c,-s*.012,.002,-.034,.095,.118,.067)
  orb(eye,0xffffff,.016,.05,-.093,.033,.036,.018)
  orb(eye,sky,-.032,-.049,-.091,.017,.016,.012)
  const lens=group(face,s*(mask?.27:.197),mask?.018:.333,mask?-.432:-.531)
  lens.rotation.set(mask?0:.32,s*-.37,0)
  const r=mask?.16:.146
  ring(lens,ink,0,0,0,r,.047)
  ring(lens,sky,0,0,-.034,r,.028)
  if(!mask){
   orb(lens,0x0485db,0,0,0,r,.146,.045)
   plume(lens,glow,[-.073,.01,-.044],[.012,.092,-.044],.018)
  }
  if(!seated){
   const hip=group(bird,s*.208,-.331,.025),shin=group(hip)
   orb(shin,cream,0,-.055,0,.137,.164,.136)
   cyl(shin,orange,0,-.234,0,.066,.077,.267)
   const foot=group(hip,0,-.356,0)
   feet.push({hip,foot,s})
   orb(foot,orange,0,0,-.103,.169,.074,.231)
   for(let j=-1;j<=1;j++)plume(foot,orange,[0,0,-.08],[j*.137,-.004,-.31+.051*Math.abs(j)],.062)
   if(swim)orb(foot,sky,0,-.021,-.273,.227,.048,.37)
   batch(shin)
   batch(foot)
  }
  // Spread the secondary feathers in flight. Fold them back towards the tail on foot.
  const shoulder=group(bird,s*.35,.156,.012)
  const upper=group(shoulder),tip=group(shoulder,s*.44,0,.025)
  orb(upper,white,.227*s,0,.028,.336,.149,.266)
  for(let i=0;i<4;i++)plume(upper,i%2?white:cream,
   [s*(.093+i*.105),0,.071],[s*(.138+i*.115),-.034,.362-i*.018],.09)
  for(let i=0;!seated&&i<5;i++){
   const z=-.136+.109*i
   plume(tip,ink,[.183*s,0,z],[s*(.809-i*.097),0,z+.128],.087)
   plume(tip,white,[0,.016,z],[s*(.5-i*.071),.035,z+.092],.09)
  }
  batch(upper)
  if(!seated)batch(tip)
  wings.push({s,shoulder,tip,axis:new T.Vector3(s,0,0),grip:new T.Vector3()})
 }
 if(mask)bar(face,sky,[-.112,.039,-.517],[.112,.039,-.517],.036)
 else bar(face,ink,[-.097,.334,-.558],[.097,.334,-.558],.035)
 for(const part of [chest,scarf,face,eyes])batch(part)
 let paddle
 if(boat){
  shell(hull,red,[[-1.94,.39,0,0],[-1.64,.26,.285,.158],[-1,.203,.515,.252],
   [-.24,.174,.632,.268],[.49,.181,.626,.257],[1.28,.219,.461,.21],[1.81,.317,0,0]])
  shell(hull,gold,[[-1.94,.403,0,0],[-1.261,.373,.427,.134],[0,.343,.645,.164],
   [.904,.357,.573,.162],[1.81,.339,0,0]])
  orb(hull,ink,0,.451,.076,.497,.113,.864)
  for(const s of sides){
   bar(hull,ink,[s*.206,.525,-1.093],[-s*.144,.493,-1.453],.026)
   orb(hull,blue,s*.176,.465,1.066,.15,.129,.334)
  }
  paddle=group(rig,0,.773,-.586)
  bar(paddle,ink,[-1.385,0,0],[1.385,0,0],.044)
  for(const s of sides){
   orb(paddle,sky,s*1.325,0,0,.413,.163,.053)
   bar(paddle,white,[s*1.01,0,-.049],[s*1.632,0,-.049],.025)
   orb(paddle,white,s*.456,0,0,.129,.139,.128)
  }
  batch(paddle)
 }
 if(pilot){
  orb(hull,blue,0,.365,0,.736,.313,1.184)
  orb(hull,white,0,.511,-.027,.734,.273,1.181)
  orb(hull,ink,0,.693,.032,.544,.146,.792)
  orb(hull,sky,0,.731,-.618,.485,.21,.265)
  if(plane){
   for(let i=0;i<6;i++){
    const a=(i+.5)*spin/6,x=1.451*Math.sin(a),z=1.616*Math.cos(a)
    bar(hull,ink,[x*.256,.413,z*.256],[x,.394,z],.105)
    bar(hull,white,[x*.256,.478,z*.256],[x,.457,z],.092)
    hoop(hull,ink,x,.559,z,.567,.063)
    hoop(hull,sky,x,.596,z,.563,.041)
    cyl(hull,blue,x,.503,z,.145,.121,.24)
    orb(hull,z<0?glow:red,x,.353,z,.123,.081,.123)
    const rotor=group(rig,x,.615,z)
    orb(rotor,ink,0,0,0,.525,.026,.073)
    for(const s of sides)orb(rotor,gold,.421*s,0,0,.098,.027,.053)
    orb(rotor,white,0,.017,0,.107,.073,.107)
    batch(rotor)
    rotors.push(rotor)
   }
  }else{
   shell(hull,white,[[-1.967,.435,0,0],[-1.526,.422,.367,.196],[-.783,.416,.617,.317],
    [.114,.386,.681,.363],[.932,.411,.506,.281],[1.34,.454,0,0]])
   orb(hull,red,0,.452,-1.602,.248,.166,.408)
   for(const s of sides){
    const wing=group(hull,s*.745,.334,.366)
    wing.rotation.y=-s*.893
    orb(wing,blue,0,0,0,1.019,.102,.513)
    orb(wing,white,0,.061,0,.812,.056,.361)
    orb(hull,red,s*1.377,.455,.9,.095,.374,.352).rotation.x=-.531
    const thruster=group(hull,s*.778,.488,.489)
    orb(thruster,white,0,0,0,.292,.303,.723)
    for(const [z,c] of [[.365,gold],[.486,ink],[.575,sky]]){
     ring(thruster,c,0,0,z,.242,.056)
    }
    orb(thruster,glow,0,0,.551,.211,.211,.088)
    const jet=group(rig,s*.778,.488,1.08)
    orb(jet,sky,0,0,.221,.193,.193,.394)
    orb(jet,glow,0,0,.473,.122,.122,.375)
    batch(jet)
    jets.push(jet)
   }
   orb(hull,blue,0,.768,.912,.123,.468,.362).rotation.x=-.431
   orb(hull,gold,0,1.113,1.074,.111,.107,.161)
  }
 }
 if(seated){
  batch(hull)
  bird.scale.setScalar(pilot?.654:.796)
 }
 const inverse=new T.Matrix4()
 function animate(t,speed=0,air=false,action=0){
  const moving=swim||speed>.025,stride=Math.sin(12*t)*speed,flap=Math.sin(t*9)
  rig.position.y=seated?(boat?.029:.091)*Math.sin(t*3.3):0
  rig.rotation.z=seated?-.044*speed*Math.sin(t*3.3):0
  bird.position.y=pilot?.867:boat?.793:.762+(air?.029:Math.abs(stride)*.085)+Math.sin(3.4*t)*.017
  bird.position.z=seated?.106:0
  bird.rotation.set(swim?-.84:air&&!seated?-.361:-.144*speed,seated?0:.094*stride,seated?0:.052*stride)
  head.rotation.set(swim?.554:air&&!seated?.213:.016*Math.cos(8*t),Math.sin(2.3*t)*(moving?.053:.313),.061*Math.cos(t*2.5))
  eyes.scale.y=.072+.928*Math.min(1,Math.abs((t+1.9)%3.93-.164)*15)
  scarf.rotation.set(.61-.413*speed+.11*Math.sin(10*t),.416+.084*flap,.142)
  for(const {hip,foot,s} of feet){
   const step=s*stride*.63,lift=Math.max(0,s*Math.cos(12*t))*speed
   hip.rotation.x=swim?-.69+s*.366*flap:air?-.893+s*.262:step-bird.rotation.x
   foot.rotation.x=swim?-1.677:air?-.423:-step-.225*lift
   // Shorten the stance on the swing phase, keeping the opposite sole planted.
   hip.position.y=swim||air?-.331:.43-bird.position.y-(1-Math.cos(step))*.356+.151*lift
  }
  if(boat){
   paddle.rotation.z=Math.cos(6*t)*(.101+.545*speed+.225*action)
   paddle.rotation.y=.424*Math.sin(6*t)*Math.max(speed,action)
   bird.updateMatrix()
   inverse.copy(bird.matrix).invert()
  }
  for(const {s,shoulder,tip,axis,grip} of wings){
   const spread=!seated&&(swim||air||fight&&action>0)
   if(spread){
    const punch=fight?action:0
    shoulder.rotation.set(.046,s*(punch*1.5-.118),s*(swim?.472*flap:.157+flap*.292))
    tip.rotation.set(0,-s*.186,s*.284*Math.cos(9*t))
   }else if(boat){
    // The hands are fixed to the moving shaft. Reach the grips in bird space.
    grip.set(s*.456,0,0).applyQuaternion(paddle.quaternion).add(paddle.position)
    grip.applyMatrix4(inverse).sub(shoulder.position)
    shoulder.scale.x=grip.length()/.516
    shoulder.quaternion.setFromUnitVectors(axis,grip.normalize())
   }else if(seated){
    shoulder.rotation.set(0,s*1.32,-s*.28)
   }else{
    shoulder.rotation.set(-s*stride*.297,-s*.47,-s*(1.238+.084*flap))
    tip.rotation.set(0,-s*1.54,s*.238)
   }
   tip.scale.x=spread?1:.695
  }
  for(let i=0;i<rotors.length;i++)rotors[i].rotation.y=t*31*(i%2?1:-1)
  for(const jet of jets)jet.scale.z=.613+speed*.73+action*.45+flap*.116
 }
 animate(0,0,false,0)
 return {root,animate}
}
