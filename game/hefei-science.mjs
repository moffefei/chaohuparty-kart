// Local +Z faces the approaching karts. Static parts share the scenery batch.
export function hefeiScience(i,p){
 const red=0xeb2930,glow=c=>paint(c,false)
 if(i===0){
  // Cut through the front windings to expose the full plasma loop.
  const core=group(p,0,6.25,0)
  core.rotation.x=-.13
  cylinder(core,navy,0,0,-.63,5.22,2.32,'z')
  cylinder(core,metal,0,0,.54,4.83,.4,'z')
  cylinder(core,navy,0,0,.76,4.37,.24,'z')
  const loop=(r,t,z,c)=>mesh(core,new T.TorusGeometry(r,t,10,56),glow(c),0,0,z,1,1,1)
  loop(3.38,1.04,1.03,0xff4910)
  loop(3.38,.67,1.56,0xffa015)
  loop(3.38,.31,2.03,0xfff380)
  cylinder(core,metal,0,0,1.1,2.35,1.1,'z')
  cylinder(core,blue,0,0,1.68,2.04,.36,'z')
  cylinder(core,navy,0,0,1.88,1.75,.2,'z')
  orb(core,glow(0xffcc22),0,0,2.01,.94,.94,.39)
  for(let j=0;j<16;j++){
   const winding=group(core)
   winding.rotation.z=j*TAU/16
   box(winding,blue,0,4.92,-.02,1.7,1.17,3.8)
   box(winding,metal,0,5.46,0,1.35,.33,3.91)
   box(winding,navy,0,4.9,1.92,1.23,.61,.12)
   box(winding,glow(0x70efff),0,4.9,2,.89,.18,.1)
   box(winding,glow(gold),0,1.27,2.02,.16,j%2?.39:.62,.13)
   if(j%4===0){
    // Inspection ports punctuate the blue magnet housings.
    cylinder(winding,metal,0,4.86,2.07,.76,.4,'z')
    cylinder(winding,navy,0,4.86,2.32,.57,.21,'z')
    cylinder(winding,glow(0x70efff),0,4.86,2.45,.33,.1,'z')
   }else if(j===2||j===10){
    box(winding,metal,0,3.43,2.56,.85,2.75,.32)
    box(winding,blue,0,3.43,2.76,.63,2.05,.11)
    for(const y of [2.12,4.56])box(winding,metal,0,y,2.03,.85,.47,.86)
   }
  }
  for(const s of [-1,1]){
   box(p,navy,3.3*s,.33,0,2.8,.66,4.5)
   box(p,metal,3.3*s,1.42,0,1.56,1.78,3.26)
   box(p,blue,3.3*s,1.34,1.63,1.15,1.34,.26)
  }
  shade(p,0,.02,0,10,6)
 }
 if(i===1){
  // A single mirrored cut pattern on warm paper, mounted in a lacquer hoop.
  const paper=texture(c=>{
   c.translate(256,256)
   const vermilion='#df112c',rice='#fff3cb'
   const oval=(x,y,w,h,color,a=0)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()
   }
   const cut=(path,color)=>{c.fillStyle=color;c.fill(new Path2D(path))}
   oval(0,0,256,256,rice)
   oval(0,0,239,239,vermilion);oval(0,0,197,197,rice)
   for(let n=0;n<36;n++){
    oval(0,-222,13,6,rice,.5)
    oval(0,-250,11,16,vermilion)
    c.rotate(TAU/36)
   }
   // Opposing carp, with negative space for gills, scales and fan tails.
   for(let n=0;n<2;n++){
    cut('M-160 -15 Q-150 -145 12 -127 Q75 -126 113 -68 Q112 -121 173 -97 Q137 -81 148 -56 Q190 -51 178 11 Q146 1 121 -39 Q56 -90 -43 -16 Q-110 31 -160 -15Z',vermilion)
    cut('M-64 -114 Q-28 -192 79 -154 L51 -129 L108 -124 L69 -95Z M-33 -45 Q-10 -16 64 -8 L33 -71Z',vermilion)
    cut('M-94 -94 Q-55 -61 -81 -8 Q-72 -53 -94 -94 M118 -59 Q124 -89 144 -93 Q129 -84 118 -59 M136 -44 Q162 -36 168 -12Z',rice)
    oval(-122,-44,16,16,rice);oval(-125,-43,8,8,vermilion)
    for(let row=0;row<3;row++)for(let k=0;k<5-row;k++)
     oval(-54+k*28+row*8,-98+row*20,9,6,rice,-.53)
    c.rotate(pi)
   }
   for(let n=0;n<6;n++){
    oval(0,-20,10,21,vermilion);oval(0,-24,4,10,rice);c.rotate(pi/3)
   }
   oval(0,0,7,7,rice)
  },512,512)
  const hoop=group(p,0,6.38,0),rib=new T.TorusGeometry(1,.028,4,24)
  cylinder(hoop,wood,0,0,-.19,4.73,.48,'z')
  mesh(hoop,new T.CircleGeometry(4.47,56),paper,0,0,.08,1,1,1)
  mesh(hoop,new T.TorusGeometry(4.55,.14,8,56),gold,0,0,.15,1,1,1)
  for(const s of [-1,1]){
   const post=group(p,5.18*s,0,0)
   cylinder(post,wood,0,5.32,0,.29,10.64)
   for(const y of [.45,1.03,9.58,10.84])cylinder(post,gold,0,y,0,.39,.23)
   cylinder(post,wood,0,.26,0,.8,.52)
   orb(post,gold,0,11.08,0,.41,.58,.41)
   const lamp=group(post,0,7.68,1.38)
   box(post,wood,0,10,.68,.31,.37,1.9)
   cylinder(lamp,gold,0,1.78,0,.065,.89)
   orb(lamp,red,0,0,0,1.06,1.43,1.06)
   for(let k=0;k<4;k++)mesh(lamp,rib,gold,0,0,0,1.06,1.43,1.06).rotation.y=(k+.5)*pi/4
   for(const y of [-1.31,1.31])cylinder(lamp,gold,0,y,0,.64,.24)
   for(const x of [-1,0,1]){
    cylinder(lamp,red,x*.19,-2.41,0,.089,1.95)
    cylinder(lamp,gold,x*.19,-1.91,0,.103,.28)
   }
   orb(lamp,gold,0,-1.57,0,.3,.3,.3)
   // The lower lattice rails support the hoop.
   for(const y of [.69,1.83,10.39])box(post,wood,-2.59*s,y,-.3,5.18,.35,.46)
   for(let k=1;k<=5;k++)box(post,red,-k*.91*s,1.26,-.3,.23,1.13,.22).rotation.z=.51*s
  }
  shade(p,0,.02,0,12,4)
 }
 if(i===2){
  // Four staggered rotors keep both pairs visible from the road.
  const drone=group(p,0,9.17,0),guard=new T.TorusGeometry(1.58,.105,6,28)
  drone.rotation.z=.07
  orb(drone,blue,0,-.34,0,2.31,1.22,1.78)
  orb(drone,white,0,.28,0,2.42,1.21,1.84)
  orb(drone,navy,0,0,1.32,1.78,.94,.84)
  for(const s of [-1,1]){
   orb(drone,glow(0x62f7ff),.67*s,.04,2.08,.18,.37,.092)
   for(const back of [false,true]){
    const x=(back?2.9:4.1)*s,y=back?2.17:-.36,z=back?-2.44:1.53
    rod(drone,blue,[1.37*s,0,0],[x,y,z],.32)
    const motor=group(drone,x,y,z)
    cylinder(motor,white,0,.09,0,.51,.88)
    cylinder(motor,navy,0,.61,0,.29,.28)
    cylinder(motor,gold,0,.91,0,.24,.28)
    mesh(motor,guard,blue,0,.71,0,1,1,1).rotation.x=pi/2
    for(const side of [-1,1])rod(motor,white,[0,.12,0],[1.56*side,.71,0],.09)
    box(motor,navy,0,.8,0,2.86,.13,.36).rotation.y=s*(back?.35:-.49)
   }
   rod(drone,navy,[s,-.95,0],[1.48*s,-2.66,.21],.095)
  }
  const mail=group(drone,0,-3.67,.21)
  box(mail,blue,0,0,0,4.1,2.42,.42)
  box(mail,white,0,0,.2,3.94,2.25,.18)
  for(const s of [-1,1]){
   rod(mail,blue,[0,-.29,.32],[s*1.93,1.07,.32],.096)
   rod(mail,blue,[s*.54,.04,.32],[s*1.91,-1.03,.32],.055)
   orb(mail,red,s*.15,-.23,.43,.22,.35,.13).rotation.z=-s*.68
  }
  // An island with the seven tiers of Wenfeng Pagoda and a lakeside post box.
  const green=0x008759
  cylinder(p,0x39c5ed,0,.16,0,5.86,.32)
  for(const s of [-1,1]){
   mesh(p,hill,0x67bd48,s*2.03,.78,0,3.38,.78,2.65)
   for(let k=0;k<3;k++)mesh(p,gem,green,s*(2.8+k*.8),1.24,1-k*.72,.88,1.2-k*.17,.81)
  }
  const pagoda=group(p,3.08,1.17,-.13)
  for(let n=0;n<7;n++){
   const r=.89-n*.056
   mesh(pagoda,tile8,stone,0,.31+n*.61,0,r,.63,r)
   mesh(pagoda,tile8,navy,0,.58+n*.61,0,r*1.39,.19,r*1.39)
   box(pagoda,navy,0,.29+n*.61,r*.94,.22,.31,.1)
  }
  cylinder(pagoda,gold,0,4.62,0,.07,.92)
  orb(pagoda,gold,0,4.9,0,.18,.21,.18)
  const post=group(p,-3.26,.32,2.5)
  cylinder(post,green,0,1.94,0,1.08,3.88)
  for(const y of [.31,3.64])cylinder(post,gold,0,y,0,1.13,.16)
  orb(post,green,0,3.96,0,1.27,.61,1.27)
  box(post,navy,0,2.91,1,1.63,.42,.22)
  box(post,green,0,3.22,1,1.77,.24,.73)
  mesh(post,plane,label('邮筒','#006643','#fff6c4',109),0,1.85,1.1,1.71,.64,1)
  shade(p,0,.34,0,8.7,7)
 }
}
