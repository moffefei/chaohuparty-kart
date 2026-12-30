// Rest geometry in local metres, nose -Z. One indexed, vertex-coloured skin per
// bird. Joint rotations are relative: the wrist follows the humerus and ulna.
const waterbirdSkins=[]
export function lakeBird(parent,species){
 const egret=species===1,duck=species===2,g=new T.Group(),bones=[],pivots=[]
 function joint(parentJoint,x,y,z){
  const b=new T.Bone(),p=V(x,y,z)
  b.position.copy(p)
  if(parentJoint){
   b.position.sub(pivots[parentJoint.userData.index])
   parentJoint.add(b)
  }
  b.userData.index=bones.length
  bones.push(b);pivots.push(p)
  return b
 }
 const body=joint(null,0,0,0),neck=joint(body,0,.015,-.166)
 const head=joint(neck,0,egret?.105:.068,egret?-.279:-.262)
 const tail=joint(body,0,.007,.173),legs=joint(body,0,-.05,.129)
 const wings=[-1,1].map(side=>{
  const shoulder=joint(body,side*.062,.046,-.082)
  const elbow=joint(shoulder,side*.292,.066,-.018)
  const wrist=joint(elbow,side*.606,.072,-.147)
  const hand=joint(wrist,side*.842,.053,-.083)
  const fingers=joint(hand,side*1.047,.022,.025)
  return {side,shoulder,elbow,wrist,hand,fingers,chain:[body,shoulder,elbow,wrist,hand,fingers]}
 })
 g.userData.rig={egret,body,neck,head,tail,legs,wings}
 if(!waterbirdSkins[species]){
  const pos=[],idx=[],joints=[],weights=[],rgb=[],swatches=new Map()
  const ivory=0xfffdf4,cloud=0xf6f9ff,cool=0xd2dfeb,slate=duck?0x875538:0xa7b9ce,coal=0x18202a
  const jade=0x007858
  const vermilion=0xdd3f25,blackEye=0x0d1018,ochre=0xffc031
  function vertex(x,y,z,color,j,shade=1){
   const n=pos.length/3
   pos.push(x,y,z)
   if(!swatches.has(color))swatches.set(color,new T.Color(color))
   const c=swatches.get(color)
   rgb.push(c.r*shade,c.g*shade,c.b*shade)
   if(j.chain){
    const d=Math.abs(x),chain=j.chain
    let i=1
    for(const [pivot,width] of [[.074,.065],[.292,.073],[.606,.075],[.842,.071],[1.047,.092]]){
     if(d<pivot+width){
      const t=T.MathUtils.smoothstep(d,pivot-width,pivot+width)
      joints.push(chain[i-1].userData.index,chain[i].userData.index,0,0)
      weights.push(1-t,t,0,0)
      return n
     }
     i++
    }
    j=j.fingers
   }
   joints.push(j.userData.index,0,0,0);weights.push(1,0,0,0)
   return n
  }
  function strip(k,n,loop=false,flip=false){
   for(let i=0;i<n-(loop?0:1);i++){
    const a=k+i,b=k+(i+1)%n
    if(flip)idx.push(a,a+n,b,a+n,b+n,b)
    else idx.push(a,b,a+n,a+n,b,b+n)
   }
  }
  function volume(stations,owner,color,count=20){
   for(const [i,[z,w,cy,h]] of stations.entries()){
    const start=pos.length/3
    for(let k=0;k<count;k++){
     const a=k*TAU/count,up=Math.sin(a)
     vertex(Math.cos(a)*w,cy+h*up,z,typeof color==='function'?color(up,z):color,owner)
    }
    if(i)strip(start-count,count,true)
   }
  }
  function eyePart(x,y,z,w,h,d,col,j){
   for(let i=0;i<=8;i++){
    const t=i*pi/8,base=pos.length/3
    for(let k=0;k<12;k++){
     const a=k*TAU/12
     vertex(x+w*Math.sin(t)*Math.cos(a),y+h*Math.sin(t)*Math.sin(a),z-d*Math.cos(t),col,j)
    }
    if(i)strip(base-12,12,true)
   }
  }
  function strand(j,col,points,r0,r1,steps=8){
   const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)))
   const basis=curve.computeFrenetFrames(steps,false)
   for(let k=0;k<=steps;k++){
    const center=curve.getPointAt(k/steps),r=r0+(r1-r0)*k/steps,start=pos.length/3
    for(let n=0;n<9;n++){
     const a=TAU*n/9
     const q=center.clone().addScaledVector(basis.normals[k],r*Math.cos(a)).addScaledVector(basis.binormals[k],r*Math.sin(a))
     vertex(q.x,q.y,q.z,col,j)
    }
    if(k)strip(start-9,9,true)
   }
  }
  // Cambered vanes: the darker edge is tucked under the next feather and
  // the central shaft stands slightly proud of the two asymmetrical webs.
  function plume(j,start,end,r,col,tip=col,bend=.011,curve=.006){
   const [x,y,z]=start,dx=end[0]-x,dy=end[1]-y,dz=end[2]-z,len=Math.hypot(dx,dz)
   const widths=[.17,.72,.96,1,.98,.87,.64,.18]
   const distances=[0,.165,.365,.55,.745,.884,.969,1]
   for(let i=0;i<widths.length;i++){
    const t=distances[i],arc=Math.sin(t*pi),base=pos.length/3
    for(const u of [-1,-.62,0,.37,.81]){
     const v=u*r*widths[i]+curve*arc
     const raised=(1-Math.abs(u))*r*.128
     vertex(x+t*dx+dz*v/len,y+t*dy+bend*arc+raised,z+t*dz-dx*v/len,
      i>=4?tip:col,j,u===-1?.71:u===0?1.07:.963)
    }
    if(i)strip(base-5,5,false,true)
   }
  }
  // Tapered breast, rump, folded neck and crown.
  volume([[-.273,.004,.002,.004],[-.241,.056,-.007,.058],[-.177,.089,-.008,.086],
   [-.094,.112,-.005,.108],[.015,.11,0,.109],[.121,.089,.008,.079],[.246,.052,.016,.046],[.322,0,.02,0]],
   body,(up,z)=>duck?(z<-.08?0x983d20:up>.35?slate:cool):!egret&&up>.49&&z>-.173?slate:up<-.54?cool:cloud,24)
  if(egret){
   strand(neck,ivory,[[0,0,-.132],[0,-.031,-.253],[0,.013,-.318],[0,.079,-.257],[0,.114,-.338]],.078,.046,21)
   for(const h of [-1,1]){
    for(let k=0;k<3;k++)strand(neck,ivory,[[h*.036,.021,-.275],[h*.045,-.065,-.235],[h*.047,-.111+k*.01,-.10+k*.019]],.014,.0006)
    strand(head,ivory,[[0,.162,-.318],[h*.015,.18,-.231],[h*.016,.147,-.114]],.007,.0006)
   }
  }else if(duck){
   strand(neck,jade,[[0,0,-.152],[0,.047,-.264],[0,.085,-.338]],.092,.078)
   strand(neck,ivory,[[0,.014,-.192],[0,.02,-.206],[0,.027,-.225]],.096,.09)
  }else strand(neck,cloud,[[0,0,-.145],[0,.043,-.228],[0,.059,-.288]],.088,.067)
  const hz=egret?-.355:duck?-.372:-.308,hy=egret?.126:duck?.095:.073,hr=egret?.058:duck?.093:.069
  volume([[hz-.098,.003,hy,.005],[hz-.069,hr*.68,hy-.004,hr*.71],
   [hz-.031,hr*.973,hy,hr],[hz+.018,hr,hy,hr*1.036],[hz+.059,.05,hy-.009,hr*.75],
   [hz+.096,.002,hy-.024,.003]],head,duck?jade:ivory,24)
  const tip=hz-(egret?.258:.181)
  if(duck)volume([[tip-.036,0,hy-.042,0],[tip-.018,.049,hy-.042,.02],
    [hz-.126,.056,hy-.038,.024],[hz-.05,.057,hy-.023,.036]],head,ochre,12)
  else volume([[tip,0,hy-.023,0],[tip+.019,.007,hy-.016,.007],[hz-.127,.012,hy-.011,.012],
   [hz-.089,.018,hy-.007,.019],[hz-.047,.024,hy-.006,.024]],head,
   (up,z)=>egret||z<tip+.024?coal:up<-.45?0x941f18:vermilion,12)
  for(const h of [-1,1]){
   const x=h*hr*.928
   if(!egret&&!duck)eyePart(x,hy-.011,hz+.03,.009,.028,.019,0x4e5054,head)
   eyePart(x,hy+.01,hz-.031,.008,.014,.014,egret?ochre:0xb6442a,head)
   eyePart(x*1.078,hy+.011,hz-.031,.006,.011,.011,blackEye,head)
   eyePart(x*1.152,hy+.015,hz-.034,.002,.003,.003,white,head)
   const foot=egret?.723:.33
   strand(legs,egret?coal:vermilion,[[h*.041,-.052,.078],[h*.048,-.063,.196],
    [h*.039,-.044,.289],[h*.034,-.026,foot]],egret?.012:.009,.006)
   for(const k of [-1,0,1]){
    const reach=(egret?.124:.04)*(1-Math.abs(k)*.2)
    strand(legs,egret?ochre:vermilion,[[h*.034,-.026,foot],[h*.034+k*.012,-.028,foot+reach*.55],[h*.033+k*.02,-.021,foot+reach]],.005,.0014,4)
   }
  }
  // Adult winter gulls have white tails. Dark wedges belong to the primaries.
  for(let k=-5;k<=5;k++){
   const f=k/5
   plume(tail,[f*.044,.018,.148],[f*(egret?.13:.116),.013,(egret?.392:.459)-f*f*.031],.031,cloud,ivory,.012,0)
  }
  for(const wing of wings){
   const h=wing.side
   const profile=egret?
    [[.051,-.139,.201,.035,.039],[.163,-.146,.183,.048,.033],[.293,-.127,.158,.064,.03],
     [.451,-.144,.151,.072,.027],[.606,-.185,.141,.077,.024],[.738,-.179,.145,.067,.019],
     [.865,-.155,.121,.055,.016],[.983,-.107,.075,.036,.012],[1.074,-.048,.035,.021,.003]]:
    [[.044,-.132,.14,.034,.041],[.166,-.109,.137,.054,.033],[.292,-.099,.116,.065,.029],
     [.443,-.155,.077,.067,.022],[.606,-.21,.037,.076,.019],[.737,-.196,.031,.064,.016],
     [.844,-.152,.025,.049,.013],[.934,-.096,.03,.032,.011],[1.063,-.019,.054,.013,.004]]
   for(const [j,[x,front,rear,cy,thick]] of profile.entries()){
    const start=pos.length/3
    for(let i=0;i<16;i++){
     const a=TAU*i/16,t=(1+Math.sin(a))*.5
     const color=egret||x>.65&&t<.32?ivory:Math.cos(a)>0?slate:x>.83&&t>.35?0x454e5d:cloud
     vertex(h*x,cy+Math.cos(a)*thick+.02*Math.sin(t*pi),front+t*(rear-front),color,wing)
    }
    if(j)strip(start-16,16,true,h<0)
   }
   // Secondaries attach to the ulna, then the primaries fan from the hand.
   for(let i=0;i<13;i++){
    const f=i/12,root=.09+.535*f,edge=.105+f*.582
    const z=egret?.288-.009*f:duck?.277-.057*f:.222-.075*f
    plume(wing,[h*root,.056+f*.015,-.018-f*.083],[h*edge,.018+.026*f,z],
     .047,duck&&i>3&&i<12?0x244bdf:egret?ivory:slate,cloud,.008,-h*.009)
   }
   for(let i=0;i<10;i++){
    const f=i/9,theta=f*1.45
    const tx=egret?.7+.51*Math.sin(theta):.686+.52*Math.pow(f,.85)
    const tz=egret?.273-.306*(1-Math.cos(theta)):.161-.049*f+.03*Math.sin(theta*2)
    const start=[h*(.572+.29*f),.068-.017*f,-.053-.086*f]
    const end=[h*tx,.041-.063*f,tz]
    const swatch=egret?cloud:i>=8?ivory:i>=3?0x56616d:slate
    plume(wing,start,end,.052-.013*f,swatch,egret||i<2?ivory:coal,.012,-h*.012)
   }
   // Layer of short coverts over the flight-feather roots.
   for(let i=0;i<16;i++){
    const f=i/15,x=.126+f*.68
    plume(wing,[h*x,.087+.013*f,-.081-.056*f],[h*(x+.079),.07-.013*f,(egret?.163:.108)-.10*f],
     .037,egret?cloud:slate,egret?ivory:cool,.018,h*.003)
   }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  geometry.setIndex(idx);geometry.computeVertexNormals()
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88})
  waterbirdSkins[species]={geometry,material}
 }
 const {geometry,material}=waterbirdSkins[species]
 const skin=new T.SkinnedMesh(geometry,material)
 skin.add(body)
 skin.bind(new T.Skeleton(bones))
 skin.boundingSphere=new T.Sphere(V(0,0,0),1.62)
 skin.castShadow=true
 g.add(skin)
 poseBird(g,0,0,0,0)
 parent.add(g)
 return g
}

export function poseBird(g,phase,flap,bank,time){
 const {egret,body,head,neck,wings,tail,legs}=g.userData.rig
 const power=clamp(flap,0,1),roll=clamp(bank,-.94,.94)
 const beat=Math.sin(phase),lift=Math.cos(phase)
 const recover=Math.max(0,lift)*power
 body.position.y=-power*(egret?.026:.017)*Math.sin(phase-.38)
 body.rotation.x=.022*Math.sin(time*1.9)+power*.028*lift
 neck.rotation.x=-body.rotation.x*.7+power*.019*Math.sin(phase-.68)
 head.rotation.set(-neck.rotation.x-body.rotation.x,.061*Math.sin(time*1.22),-.55*roll)
 tail.rotation.x=.034+.064*power*Math.sin(phase-.92)
 tail.rotation.y=-.15*roll
 legs.rotation.x=.025*power*Math.sin(phase-1.23)
 for(const wing of wings){
  const {side:h,shoulder,elbow,wrist,hand,fingers}=wing
  const drive=power*(1-.095*h*roll)
  const glide=(1-power)*.035*Math.sin(time*2.23+h*.24)
  shoulder.rotation.set(.028*lift*power,h*(-.39*recover+.042*roll),h*(.095+glide+drive*(egret?.75:.63)*beat))
  elbow.rotation.set(-.054*recover,h*.64*recover,h*(-.022-.145*recover+.105*drive*Math.sin(phase-.42)))
  wrist.rotation.set(.16*recover,h*(-.47*recover-.028*roll),h*(-.105-.24*recover+.245*drive*Math.sin(phase-1.2)))
  hand.rotation.set(.112*recover,-h*.19*recover,h*(.007-.13*recover+.137*drive*Math.sin(phase-1.65)))
  fingers.rotation.set(.085*recover,-h*.09*recover,h*(.026+.123*drive*Math.sin(phase-1.93)))
 }
}
