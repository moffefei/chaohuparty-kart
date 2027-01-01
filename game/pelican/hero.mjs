// 阿鹕 faces -Z. Only animated joints and surfaces of different finishes
// stay separate. All other details are baked into the local articulated part.
export function makeHero(mode){
 const root=new T.Group(),rig=group(root),bird=group(rig),chest=group(bird)
 const head=group(bird,0,.71,-.12),face=group(head),eyes=group(head),helmet=group(head)
 const swim=mode==='swim',plane=mode==='plane',ship=mode==='ship',boat=mode==='kayak'
 const pilot=plane||ship,seated=pilot||boat||mode==='rider',fight=mode==='fight',mask=swim||ship
 const white=0xfffcf0,cream=0xffecce,ink=0x142646,blue=0x0758da,sky=0x1acafb
 const red=0xf33320,gold=0xffb723,orange=0xff8114,glow=0x91fbff,silver=0xbcd8eb
 const sides=[-1,1],feet=[],wings=[],rotors=[],jets=[]
 const scarf=group(bird,.18,.29,.29),hull=group(rig)
 const spin=Math.PI*2
 const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.065})
 const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.17,metalness:.1})
 const glossy=(part,material=enamel)=>{batch(part).material=material}
 // Elliptical lofts. Each ring has its own height, centre, two radii and
 // optional colour. This allows curved profiles with painted shaded seams.
 function shell(parent,color,sections,axis='z',n=20){
  const p=[],idx=[],colors=[],g=new T.BufferGeometry(),tint=new T.Color()
  sections.forEach(([along,offset,r,v,c=color],k)=>{
   tint.setHex(c)
   for(let j=0;j<n;j++){
    const a=j*spin/n,u=r*Math.cos(a),h=offset+v*Math.sin(a)
    if(axis==='z')p.push(u,h,along)
    else if(axis==='y')p.push(u,along,-h)
    else p.push(along,h,-u)
    colors.push(tint.r,tint.g,tint.b)
    if(k){
     const i=(k-1)*n+j,l=(k-1)*n+(j+1)%n
     idx.push(i,l,i+n,l,l+n,i+n)
    }
   }
  })
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return mesh(parent,g,color)
 }
 function smooth(parent,color,x,y,z,rx,ry,rz){
  const m=mesh(parent,shape('hero-satin',()=>new T.SphereGeometry(1,20,12)),color,x,y,z)
  m.scale.set(rx,ry,rz)
  return m
 }
 function tube(parent,color,points,r,segments=14){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  return mesh(parent,new T.TubeGeometry(curve,segments,r,6,false),color)
 }
 function hoop(parent,color,x,y,z,r,w){
  const obj=ring(parent,color,x,y,z,r,w)
  obj.rotation.x=Math.PI/2
  return obj
 }
 function plume(parent,color,from,to,r){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a)
  const center=a.lerp(b,.5),feather=orb(parent,color,...center.toArray(),r,r+d.length()/2,r)
  feather.quaternion.setFromUnitVectors(upVector,d.normalize())
  return feather
 }
 // Pear-shaped chest, short folded tail and a compass on a hemmed neckerchief.
 shell(chest,white,[[-.561,0,0,0,0xb0c7de],[-.516,.008,.221,.192,0xc6deec],
  [-.395,.015,.36,.321,0xffecd2],[-.203,.007,.451,.417],[-.031,.016,.462,.435],
  [.112,.044,.424,.39],[.24,.056,.334,.327,0xffe3ba],[.405,.062,.244,.263],[.52,.03,0,0]],'y',28)
 for(let i=-2;i<=2;i++)plume(chest,i%2?cream:white,
  [i*.065,-.297,.2],[i*.123,-.307,.655-.052*Math.abs(i)],.096)
 const neck=group(chest,0,.249,-.059)
 neck.rotation.z=.125
 shell(neck,red,[[-.123,0,0,0],[-.101,0,.337,.323,0x8f1525],[-.065,0,.426,.385,0xc71c26],
  [.023,0,.449,.401],[.084,.007,.426,.392,0xff5330],[.12,0,.404,.353],[.151,0,0,0]],'y',28)
 hoop(neck,0xff793c,0,-.041,0,.431,.014).scale.y=.904
 hoop(neck,0xcc1621,0,.056,0,.437,.016).scale.y=.912
 const badge=group(neck,-.082,-.057,-.379)
 badge.rotation.set(-.28,.165,-.34)
 smooth(badge,0x9b3826,0,0,.003,.111,.111,.046)
 ring(badge,gold,0,0,-.034,.086,.016)
 orb(badge,ink,0,0,-.029,.084,.084,.018)
 for(const side of sides)cyl(badge,side<0?white:gold,0,side*.033,-.056,.002,.029,.068,4).rotation.z=side<0?Math.PI:0
 smooth(chest,red,.186,.31,.263,.164,.154,.142)
 for(const s of sides){
  const tail=group(scarf)
  tail.rotation.set(.14+s*.12,s*.24,.13)
  tail.scale.z=s<0?1:.73
  shell(tail,red,[[0,0,0,0],[.09,0,.115,.067],[.3,.024,.094,.041],[.51,-.012,.126,.04,0xff5a23],
   [.609,-.01,.134,.036],[.62,-.006,.135,.035,gold],[.662,.004,.137,.036,gold],
   [.677,.008,.137,.036],[.778,.05,.129,.029],[.811,.062,0,0]],'z',10)
 }
 if(swim){
  for(const s of sides){
   const x=.149*s
   cyl(chest,gold,x,-.02,.415,.132,.132,.588)
   for(const h of sides){
    orb(chest,gold,x,h*.29-.02,.415,.132,.131,.132)
    cyl(chest,ink,x,h*.162-.02,.415,.14,.14,.068)
    hoop(chest,silver,x,h*.167-.02,.415,.138,.01)
   }
   cyl(chest,sky,x,.402,.415,.061,.061,.097)
   tube(chest,ink,[[x,.396,.42],[s*.345,.45,.313],[s*.426,.327,0],[s*.301,.422,-.298]],.033)
  }
 }else if(!seated){
  const bag=group(chest,-.055,-.073,.399)
  bag.rotation.z=.127
  smooth(bag,ink,0,0,0,.366,.318,.174)
  smooth(bag,blue,0,.007,.03,.343,.298,.176)
  smooth(bag,sky,0,.102,.106,.323,.165,.122)
  smooth(bag,ink,0,-.021,.201,.089,.094,.024)
  ring(bag,gold,0,-.017,.225,.075,.018)
  orb(bag,glow,0,-.017,.229,.046,.046,.012)
  for(const s of sides){
   tube(bag,0x7c381b,[[s*.199,.201,.155],[s*.194,.058,.209],[s*.181,-.115,.173]],.025)
   box(bag,gold,s*.194,.046,.22,.078,.047,.024)
  }
 }
 // Fuller cheeks and shaded underside where the chin meets the scarf.
 shell(face,white,[[-.467,.017,0,0,0xde8451],[-.407,.015,.279,.254,0xffd9ad],
  [-.314,.023,.41,.361,cream],[-.192,.017,.51,.449],[-.06,.008,.544,.496],
  [.068,.003,.53,.49],[.193,.003,.484,.453],[.301,0,.395,.364,0xd3dedf],[.435,0,0,0]],'y',36)
 // Throat pouch, narrow smile and hooked mandible with an amber ridge.
 shell(face,0xff8843,[[-1.139,-.169,0,0],[-1.053,-.191,.106,.059],
  [-.943,-.233,.177,.113],[-.819,-.272,.221,.165,0xff9058],[-.68,-.271,.261,.193,0xffad77],
  [-.564,-.224,.277,.199,0xff9955],[-.425,-.153,.278,.159],[-.243,-.097,0,0]],'z',26)
 shell(face,0x862120,[[-1.142,-.14,0,0],[-.994,-.132,.163,.022],[-.75,-.095,.251,.064],
  [-.584,-.077,.282,.074],[-.455,-.036,.288,.079],[-.318,-.039,0,0]])
 const bill=group(head)
 shell(bill,orange,[[-1.183,-.192,0,0,0xdd4211],[-1.166,-.153,.052,.047,0xec570e],
  [-1.115,-.12,.099,.051],[-1.038,-.095,.144,.059],[-.928,-.072,.186,.064,0xff9410],
  [-.717,-.041,.246,.072,0xff9c14],[-.537,-.024,.283,.09,0xffad1a],
  [-.416,.003,.297,.094],[-.3,.013,0,0]],'z',32)
 for(const s of sides){
  tube(bill,0xffbf36,[[s*.273,-.031,-.471],[s*.243,-.056,-.712],[s*.166,-.081,-.952],[s*.085,-.125,-1.116]],.011)
  smooth(bill,0xa43f0e,s*.112,.054,-.545,.019,.011,.044).rotation.x=-.082
 }
 glossy(bill)
 const cap=group(helmet,0,.209,.015)
 cap.rotation.x=.09
 shell(cap,blue,[[-.079,0,0,0],[-.071,.009,.518,.514,ink],[-.045,0,.567,.55,ink],
  [.024,0,.574,.559,0x163e86],[.035,0,.576,.562],[.11,0,.569,.551],
  [.205,0,.53,.513],[.286,0,.449,.434,0x1062e5],[.351,0,.33,.322,0x2876ef],
  [.393,0,.181,.18,0x2b82ff],[.409,0,0,0,0x2b82ff]],'y',40)
 const welt=(y,r,w,c)=>hoop(cap,c,0,y,0,r,w).scale.y=.976
 welt(-.026,.565,.018,0x052752)
 welt(.01,.572,.011,gold)
 welt(.128,.562,.012,0x1245ae)
 // Three curved stripes run all the way from the goggles to the backpack.
 for(const x of [0,-.089,.089]){
  const path=[]
  for(let i=0;i<=24;i++){
   const a=-1.762+i*.1468
   path.push([x,.086+.318*Math.cos(a),.56*Math.sin(a)])
  }
  tube(cap,x?white:gold,path,x?.012:.053,28)
 }
 const glasses=group(head)
 for(const s of sides){
  for(let i=0;i<3;i++)plume(face,i===1?cream:white,[s*.188,.015,.211],
   [s*(.256+i*.052),-.164+i*.085,.603-i*.066],.078)
  const cheek=group(face,s*.394,-.114,-.323)
  cheek.rotation.y=-s*.737
  smooth(cheek,0xff8f72,0,0,0,.083,.045,.029)
  for(let i=0;i<2;i++)orb(cheek,0xffc88e,.026-i*.038,.006,-.027,.012,.01,.007)
  const ear=group(helmet,.515*s,.079,-.026)
  ear.rotation.y=-s*Math.PI/2
  smooth(ear,ink,0,0,0,.145,.167,.068)
  ring(ear,gold,0,0,-.042,.109,.015)
  orb(ear,blue,0,0,-.055,.099,.099,.027)
  orb(ear,white,0,0,-.083,.042,.042,.012)
  tube(helmet,ink,[[s*.539,.078,-.025],[s*.577,.255,-.058],[s*.501,.311,-.298],[s*.344,.339,-.452]],.044)
  tube(helmet,sky,[[s*.592,.196,-.043],[s*.614,.26,-.071],[s*.54,.311,-.314],[s*.368,.34,-.482]],.012)
  const eye=group(eyes,s*.294,.021,-.411)
  eye.rotation.y=-s*.445
  smooth(eye,white,0,0,0,.135,.156,.067)
  smooth(eye,0x251934,-s*.008,.004,-.037,.104,.127,.064)
  smooth(eye,0x5a3530,-s*.007,-.031,-.047,.096,.088,.057)
  smooth(eye,0x121325,-s*.009,.019,-.058,.089,.102,.054)
  smooth(eye,white,.033,.057,-.106,.034,.038,.012)
  orb(eye,glow,-.037,-.042,-.101,.016,.016,.009)
  const lens=group(glasses,s*(mask?.283:.214),mask?.033:.353,mask?-.45:-.506)
  lens.rotation.set(mask?0:.256,-s*.384,0)
  const r=mask?.166:.155
  ring(lens,ink,0,0,0,r,.045)
  ring(lens,gold,0,0,-.029,r+.015,.013)
  ring(lens,0x119ddd,0,0,-.044,r-.001,.02)
  ring(lens,0xa2ffff,0,0,-.059,r-.012,.006)
  if(!mask){
   const glassShell=shell(lens,0x086fc4,[[-.15,0,0,0,0x95faff],[-.129,0,.082,.016,0x38e4ff],
    [-.064,0,.134,.04,0x12aee0],[-.018,0,.144,.048,0x146cb3],
    [.046,0,.139,.043,0x072453],[.104,0,.108,.034,0x114594],[.148,0,0,0,0x37aeef]],'y',20)
   glassShell.position.z=-.048
   tube(lens,0xefffff,[[.086,.025,-.081],[.066,.06,-.083],[.042,.077,-.082],[.008,.089,-.077]],.012,8)
   orb(lens,0xffffff,-.022,.092,-.078,.017,.013,.012)
   tube(lens,glow,[[-.107,-.041,-.072],[-.092,-.067,-.074],[-.071,-.087,-.072]],.006,6)
  }
 }
 if(mask)bar(glasses,sky,[-.112,.049,-.553],[.112,.049,-.553],.036)
 else bar(glasses,gold,[-.096,.354,-.538],[.096,.354,-.538],.034)
 glossy(eyes,glass);glossy(glasses,glass);glossy(helmet)
 for(const part of [chest,scarf,face])batch(part)
 for(const s of sides){
  if(!seated){
   const hip=group(bird,s*.208,-.331,.025),shin=group(hip)
   smooth(shin,cream,0,-.055,0,.137,.164,.136)
   cyl(shin,orange,0,-.234,0,.066,.077,.267)
   for(let j=0;j<2;j++)hoop(shin,0xe66912,0,-.257-j*.044,0,.07,.007)
   const foot=group(hip,0,-.356,0)
   feet.push({hip,foot,s})
   shell(foot,orange,[[-.301,-.034,0,0],[-.285,-.024,.138,.023],
    [-.205,-.011,.173,.047],[-.108,.001,.149,.064],[-.026,.015,.093,.079],[.101,.007,0,0]])
   for(let j=-1;j<2;j++){
    plume(foot,0xff9221,[0,.008,-.072],[j*.149,-.016,-.334+.057*Math.abs(j)],.052)
    orb(foot,0xffb335,j*.151,-.026,-.36+.058*Math.abs(j),.039,.031,.039)
   }
   if(swim){
    orb(foot,sky,0,-.021,-.273,.227,.048,.37)
    for(let j=-1;j<=1;j++)plume(foot,blue,[j*.117,.017,-.537],[j*.093,.017,-.333],.016)
   }
   batch(shin)
   batch(foot)
  }
  // Individual curved flight feathers pivot with the wrist and partly
  // overlap the shorter coverts. Keep a blue line under the ivory vane.
  const shoulder=group(bird,s*.35,.156,.012)
  const upper=group(shoulder),tip=group(shoulder,s*.44,0,.025)
  const flight=group(tip),coverts=group(upper)
  flight.scale.x=coverts.scale.x=s
  smooth(coverts,white,.227,0,.028,.324,.142,.26)
  for(let i=0;i<5;i++){
   const feather=shell(coverts,i%2?0xfff8e6:white,[[0,-.03,0,0],
    [.08,0,.1,.065],[.222,.021,.089,.073],[.32,.023,.055,.039],[.35,.018,0,0]],'z',10)
   feather.position.set(.069+i*.092,.049-i*.004,.003-i*.011)
   feather.rotation.y=.038*i+.05
  }
  if(!seated)for(let i=0;i<6;i++){
   const feather=shell(flight,0x193353,[[0,0,0,0],[.15,.012,.095,.074,0x849abb],
    [.32,.009,.091,.069,white],[.51,.004,.088,.064,white],[.545,0,.087,.061,0x16355d],
    [.729,.014,.066,.044],[.835,.027,.043,.021,0x2f4b6e],[.883,.042,0,0]],'x',10)
   feather.position.set(.002,.011,-.15+.084*i)
   feather.rotation.y=-.035-i*.08
   feather.scale.x=1-.091*i
  }
  batch(upper)
  if(!seated)batch(tip)
  wings.push({s,shoulder,tip,axis:new T.Vector3(s,0,0),grip:new T.Vector3()})
 }
 let paddle
 if(boat){
  // A rising bow, narrow chine, laced deck, spray skirt and rear cargo.
  shell(hull,red,[[-1.946,.37,0,0],[-1.851,.306,.117,.088],[-1.62,.252,.297,.162],
   [-1,.195,.514,.259],[-.24,.175,.633,.268],[.49,.181,.628,.267],[1.28,.219,.461,.218],[1.743,.304,.172,.082],[1.825,.329,0,0]],'z',28)
  shell(hull,gold,[[-1.968,.403,0,0],[-1.812,.401,.166,.057],[-1.314,.364,.436,.117],
   [-.71,.355,.56,.133],[0,.34,.642,.167],[.89,.355,.566,.13],[1.54,.37,.323,.121],[1.824,.339,0,0]])
  smooth(hull,ink,0,.451,.076,.497,.113,.864)
  hoop(hull,0x9d331d,0,.434,.075,.484,.039).scale.y=1.77
  hoop(hull,ink,0,.493,.075,.473,.045).scale.y=1.77
  for(const s of sides){
   const path=[[-1.85,.347,.122],[-1.64,.292,.301],[-.88,.279,.541],[-.182,.274,.639],[.395,.282,.632],[1.12,.295,.508],[1.717,.316,.211],[1.8,.329,.09]]
   tube(hull,white,path.map(([z,y,x])=>[x*s,y,z]),.036,26)
   tube(hull,ink,path.map(([z,y,x])=>[x*s,y-.041,z]),.022,26)
   for(const [z,r] of [[-.901,.25],[-1.131,.224],[-1.393,.159]]){
    bar(hull,ink,[s*r,.493,z],[-s*(r-.05),.49,z-.218],.018)
    orb(hull,silver,s*r,.493,z,.041,.024,.041)
   }
  }
  const roll=group(hull,0,.576,1.131)
  shell(roll,sky,[[-.375,0,0,0],[-.349,0,.123,.123],[-.304,0,.159,.159],
    [.304,0,.159,.159],[.349,0,.123,.123],[.375,0,0,0]],'x')
  for(const s of sides)ring(roll,ink,s*.196,0,0,.156,.023).rotation.y=Math.PI/2
  paddle=group(rig,0,.773,-.586)
  bar(paddle,ink,[-1.385,0,0],[1.385,0,0],.044)
  for(const s of sides){
   const blade=group(paddle)
   blade.scale.x=s
   shell(blade,sky,[[.846,0,0,0],[.945,0,.043,.059,blue],[1.194,.018,.057,.15],
    [1.519,.03,.057,.166],[1.672,.022,.052,.146],[1.686,.022,.052,.146,white],
    [1.734,.014,.04,.114,white],[1.781,.006,0,0,white]],'x',12)
   bar(blade,gold,[.865,0,0],[.927,0,0],.063)
   bar(blade,white,[.992,0,-.045],[1.545,.014,-.047],.024)
   orb(blade,white,.456,0,0,.129,.139,.128)
  }
  batch(paddle)
 }
 if(pilot){
  // Seat shell, contrast chine, wraparound windscreen and running lights.
  const bow=plane?-1.258:-1.979
  shell(hull,blue,[[bow,.412,0,0],[bow*.83,.359,.369,.182],[bow*.543,.331,.617,.273],
   [-.047,.337,.745,.294],[.669,.357,.626,.254],[1.028,.391,.433,.199],[1.291,.443,0,0]],'z',28)
  shell(hull,white,[[bow,.427,0,0],[bow*.862,.448,.351,.17],[bow*.516,.477,.617,.242],
   [-.067,.502,.74,.287],[.61,.496,.63,.26],[1.064,.481,.411,.22],[1.307,.469,0,0]],'z',28)
  smooth(hull,ink,0,.685,.037,.558,.141,.762)
  shell(hull,0x1466ab,[[.559,.56,0,0],[.605,.593,.474,.297,ink],
   [.727,.588,.49,.312,0x003366],[.768,.589,.469,.298,0x007cc5],
   [.863,.589,.407,.242,0x17cbf3],[.928,.587,.266,.167,0x36edfd],[.949,.586,0,0,0x6afcff]],'y',28)
  tube(hull,glow,[[-.364,.833,-.722],[-.235,.886,-.757],[-.116,.903,-.766]],.016)
  hoop(hull,blue,0,.708,.083,.538,.038).scale.y=1.41
  for(const s of sides){
   tube(hull,gold,[[s*.333,.425,bow*.871],[s*.599,.42,bow*.572],[s*.753,.424,-.067],
    [s*.636,.438,.605],[s*.419,.444,1.059],[s*.134,.453,1.237]],.025,20)
   smooth(hull,ink,s*.425,.487,bow*.728,.146,.095,.194)
   smooth(hull,glow,s*.462,.504,bow*.773,.087,.054,.096)
   tube(hull,ink,[[s*.324,.628,-.322],[s*.344,.886,-.372],[s*.198,.898,-.379]],.03)
  }
  if(plane){
   for(let i=0;i<6;i++){
    const a=(i+.5)*spin/6,x=1.451*Math.sin(a),z=1.616*Math.cos(a)
    bar(hull,ink,[x*.256,.364,z*.256],[x,.346,z],.122)
    bar(hull,white,[x*.256,.424,z*.256],[x,.396,z],.091)
    const nacelle=group(hull,x,.551,z)
    // An annular duct leaves the fan open in top-down views.
    const duct=shape('ahu-duct',()=>new T.CylinderGeometry(.594,.571,.139,32,1,true))
    mesh(nacelle,duct,blue,0,-.032,0)
    hoop(nacelle,ink,0,-.08,0,.574,.037)
    hoop(nacelle,sky,0,.025,0,.559,.05)
    hoop(nacelle,white,0,.056,0,.57,.022)
    cyl(nacelle,blue,0,-.048,0,.156,.146,.24)
    for(let j=0;j<3;j++){
     const b=a+j*spin/3
     bar(nacelle,ink,[0,-.051,0],[.571*Math.sin(b),-.051,.571*Math.cos(b)],.031)
    }
    orb(nacelle,z<0?glow:red,.563*Math.sin(a),.052,.563*Math.cos(a),.082,.061,.074)
    const rotor=group(rig,x,.615,z)
    for(let j=0;j<3;j++){
     const blade=group(rotor)
     blade.rotation.y=j*spin/3
     blade.rotation.x=.27
     shell(blade,ink,[[.048,0,0,0],[.146,0,.064,.027],[.335,.016,.096,.027],
      [.411,.022,.091,.023],[.419,.023,.091,.022,gold],[.492,.028,.069,.019,gold],[.506,.026,0,0,gold]],'x',8)
    }
    orb(rotor,white,0,.012,0,.134,.079,.134)
    orb(rotor,blue,0,.059,0,.083,.047,.083)
    batch(rotor)
    rotors.push(rotor)
   }
  }else{
   shell(hull,red,[[-2.057,.434,0,0],[-1.97,.444,.18,.102],[-1.755,.441,.359,.187],
    [-1.641,.419,.405,.223],[-1.628,.418,.409,.227,ink],[-1.595,.418,.418,.231,ink],[-1.59,.418,0,0,ink]],'z',28)
   const fin=(parent,color,points,depth)=>{
    const polygon=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    const geo=new T.ExtrudeGeometry(polygon,{depth,bevelEnabled:true,bevelSegments:2,bevelSize:.028,bevelThickness:.026})
    return mesh(parent,geo,color)
   }
   for(const s of sides){
    const panel=group(hull)
    panel.scale.x=s
    const wing=group(panel,0,.317,0)
    wing.rotation.x=Math.PI/2
    fin(wing,blue,[[.438,-.728],[.711,-.638],[1.715,.897],[1.648,1.127],[.452,1.025]],.095)
    fin(wing,white,[[.503,-.578],[.66,-.559],[1.522,.824],[1.36,.927],[.504,.82]],.041).position.z=-.057
    fin(wing,red,[[1.23,.432],[1.497,.841],[1.343,.916],[1.147,.651]],.014).position.z=-.099
    const winglet=group(panel,1.575,.362,.925)
    winglet.rotation.y=Math.PI/2
    fin(winglet,red,[[-.224,-.091],[-.202,.513],[-.092,.503],[.279,-.008]],.047)
    orb(winglet,glow,-.149,.527,.016,.096,.036,.067)
    const thruster=group(panel,.81,.493,.49)
    shell(thruster,white,[[-.791,0,0,0],[-.614,0,.211,.221],[-.305,0,.296,.309],
      [.175,0,.289,.292],[.321,0,.267,.267],[.379,0,.239,.245,blue],[.392,0,0,0]],'z',24)
    for(const [z,c,r,w] of [[.263,blue,.276,.028],[.335,gold,.264,.029],[.42,ink,.227,.058],[.552,silver,.218,.043],[.602,sky,.183,.042]]){
     ring(thruster,c,0,0,z,r,w)
    }
    cyl(thruster,ink,0,0,.46,.238,.258,.22).rotation.x=Math.PI/2
    smooth(thruster,glow,0,0,.577,.169,.169,.087)
    const jet=group(rig,s*.81,.493,1.121)
    shell(jet,sky,[[0,0,0,0],[.019,0,.157,.157,glow],[.23,0,.171,.171],[.579,0,.095,.095,0x248aff],[.854,0,0,0,0x304fff]])
    for(const k of sides)plume(jet,glow,[k*.086,.106,.06],[k*.051,.097,.414],.044)
    batch(jet)
    jets.push(jet)
   }
   const tail=group(hull,-.045,.644,.966)
   tail.rotation.y=Math.PI/2
   fin(tail,blue,[[-.365,-.061],[-.318,.538],[-.198,.556],[.363,.069]],.09)
   orb(tail,gold,-.251,.54,.045,.106,.072,.103)
   for(const s of sides)ring(tail,gold,-.134,.24,.045+.074*s,.106,.026)
  }
 }
 if(seated){
  if(hull.children.length)glossy(hull)
  bird.scale.setScalar(pilot?.654:.796)
 }
 const inverse=new T.Matrix4()
 function animate(t,speed=0,air=false,action=0){
  const moving=swim||speed>.025,stride=Math.sin(12*t)*speed,flap=Math.sin(t*9)
  rig.position.y=seated?(boat?.029:.091)*Math.sin(t*3.3):0
  rig.rotation.z=seated?-.044*speed*Math.sin(t*3.3):0
  bird.position.y=pilot?.867:seated?.793:.762+(air?.029:Math.abs(stride)*.085)+Math.sin(3.4*t)*.017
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
