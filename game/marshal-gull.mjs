// Original shoreline marshal. Each rigid part has its own pivot; the coloured
// shells on that part share a single draw call, including the goggle details.
export function makeMarshalGull(parent){
 const root=group(parent),body=group(root),chest=group(body)
 const head=group(body,0,2.51,.07),shoes=group(root)
 const snow=0xfffcf1,ash=0xc4d7e5,ink=0x101d37,orange=0xff5c13
 const yellow=0xffae14,peach=0xff7c18,mist=0xe9ffff,teal=0x0089ac
 const shells=new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.015})
 const sphere=new T.SphereGeometry(1,20,14)
 const bulb=(p,m,x,y,z,w,h,d)=>mesh(p,sphere,m,x,y,z,w,h,d)
 function join(p){
  const points=[],normals=[],rgb=[],indices=[]
  const v=V(),matrix=new T.Matrix3()
  for(const piece of p.children){
   piece.updateMatrix();matrix.getNormalMatrix(piece.matrix)
   const {position,normal}=piece.geometry.attributes,c=piece.material.color
   const index=piece.geometry.index?.array,n=points.length/3
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(piece.matrix)
    points.push(v.x,v.y,v.z)
    v.fromBufferAttribute(normal,i).applyNormalMatrix(matrix)
    normals.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b)
   }
   for(let i=0;i<(index?.length??position.count);i++)indices.push(n+(index?index[i]:i))
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(indices)
  const merged=new T.Mesh(geometry,shells)
  merged.castShadow=true
  p.clear();p.add(merged)
 }
 // Stacks of offset sections give the bill a downturned tip and the jacket
 // reflective bands that follow the chest without painted-on outlines.
 function shell(p,c,rows,bill=false){
  const a=[],idx=[],n=24
  for(const [i,[along,r,s,off=0]] of rows.entries()){
   for(let j=0;j<n;j++){
    const u=TAU*j/n,x=r*Math.cos(u),v=s*Math.sin(u)
    if(bill)a.push(x,v+off,along)
    else a.push(x,along,off-v)
    if(i){
     const b=(i-1)*n+j,d=(i-1)*n+(j+1)%n
     idx.push(b,d,d+n,b,d+n,b+n)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  mesh(p,geo,c,0,0,0,1,1,1)
 }
 // Wide webbed feet in a ready stance.
 for(const h of [-1,1]){
  const x=h*.43
  cylinder(shoes,peach,x,.33,0,.115,.45)
  bulb(shoes,peach,x,.126,.12,.308,.12,.412)
  for(let j=-1;j<=1;j++)bulb(shoes,yellow,x+.153*j,.115,.273,.124,.105,.331).rotation.y=j*.38+h*.12
 }
 join(shoes)
 bulb(chest,snow,0,.83,-.07,.84,.57,.73)
 shell(chest,orange,[[.45,.62,.51],[.56,.815,.66],[.84,.931,.755],[1.12,.966,.798],[1.41,.932,.762],[1.74,.77,.63],[1.97,.59,.48]])
 shell(chest,ink,[[.52,.779,.642],[.61,.858,.697]])
 shell(chest,mist,[[.73,.91,.741],[.87,.952,.778]])
 shell(chest,ink,[[1.73,.798,.661],[1.85,.71,.595],[1.93,.64,.565]])
 for(const h of [-1,1]){
  tube(chest,[[h*.66,1.75,.35],[h*.53,1.36,.63],[h*.39,1.07,.745],[h*.37,.85,.723]],.093,mist)
 }
 tube(chest,[[0,.57,.67],[0,.95,.795],[0,1.4,.779],[0,1.8,.64]],.028,ink)
 cylinder(chest,ink,0,1.21,.811,.246,.085,'z')
 cylinder(chest,yellow,0,1.21,.867,.195,.057,'z')
 for(let j=0;j<6;j++)box(chest,ink,0,1.21,.9,.037,.295,.019).rotation.z=j*pi/6
 for(let j=-1;j<=1;j++)bulb(chest,ash,j*.22,.95,-.78,.232,.17,.59).rotation.x=.37
 join(chest)
 // The goggles sit proud of the face and remain readable in silhouette.
 bulb(head,snow,0,0,0,1.033,.911,.88)
 bulb(head,snow,0,-.266,.22,1.038,.63,.717)
 for(let j=-1;j<=1;j++){
  bulb(head,snow,j*.209,.809-.04*Math.abs(j),-.17,.182,.176,.465).rotation.set(.721,j*.53,-.2*j)
 }
 const strap=ring(head,ink,0,.075,0,.962,.105)
 strap.rotation.x=pi/2;strap.scale.y=.849
 for(const h of [-1,1]){
  cylinder(head,orange,h*1.015,.066,.04,.226,.1,'x')
  cylinder(head,ink,h*1.072,.066,.04,.129,.05,'x')
  bulb(head,ink,.476*h,.108,.721,.536,.506,.201)
  bulb(head,teal,.472*h,.104,.788,.476,.443,.179)
  bulb(head,mist,.477*h,.095,.834,.416,.393,.17)
  bulb(head,ink,.423*h,.06,1.005,.197,.227,.067)
  bulb(head,0x2d6278,.423*h,.003,1.052,.146,.147,.027)
  bulb(head,0x040e22,.423*h,.072,1.058,.139,.172,.033)
  bulb(head,snow,.423*h-.043,.146,1.091,.059,.056,.017)
  bulb(head,ink,.438*h,.285,1.011,.412,.092,.069).rotation.z=.365*h
  bulb(head,snow,.72*h,.316,.931,.085,.024,.035).rotation.z=-h*.72
  bulb(head,orange,.784*h,-.305,.669,.113,.049,.035).rotation.z=.25*h
 }
 bulb(head,ink,0,.136,.88,.188,.086,.116)
 // Overhanging upper beak, smile line, and the small red spot of a gull.
 shell(head,peach,[[.69,.21,.127,-.409],[.935,.367,.176,-.422],[1.215,.197,.114,-.455],[1.336,.014,.018,-.46]],true)
 bulb(head,0x733024,0,-.373,1.077,.353,.055,.323)
 shell(head,yellow,[[.726,.21,.177,-.275],[.946,.411,.213,-.267],[1.12,.346,.17,-.242],[1.371,.161,.127,-.297],[1.44,.015,.015,-.396]],true)
 for(const h of [-1,1])bulb(head,0x9e4e1b,h*.18,-.141,1.197,.037,.023,.065)
 bulb(head,0xe44215,0,-.496,1.295,.091,.063,.049)
 join(head)
 function wing(h){
  const shoulder=group(body,.712*h,1.52,.018),elbow=group(shoulder,.758*h,0,0)
  const upper=group(shoulder),hand=group(elbow)
  bulb(upper,ash,h*.407,-.06,-.028,.615,.265,.407)
  bulb(upper,snow,h*.374,.039,.026,.602,.285,.402)
  for(let j=-1;j<=1;j++){
   const end=.722-.086*Math.abs(j)
   bulb(hand,ink,h*end,.058,j*.23,.351,.141,.152).rotation.set(0,-h*j*.184,.21*h)
   bulb(hand,ash,h*(end-.18),.023,j*.216,.427,.171,.165).rotation.y=-h*j*.191
   bulb(hand,snow,h*(end-.286),.059,j*.218,.388,.177,.176).rotation.y=-h*j*.203
  }
  join(upper);join(hand)
  return {shoulder,elbow}
 }
 const arm=wing(1),free=wing(-1)
 const grip=group(arm.elbow,.609,.747,.025)
 root.userData={grip,marshal:{body,head,arm,free}}
 poseMarshalGull(root,0,0)
 return root
}

export function poseMarshalGull(root,phase,t){
 const {body,head,arm,free}=root.userData.marshal
 const wind=T.MathUtils.smootherstep(phase,0,.52)
 const pitch=T.MathUtils.smoothstep(phase,.48,1.1)
 const recover=T.MathUtils.smootherstep(phase,1,2)
 const pre=wind*(1-pitch),snap=pitch*(1-recover)
 const bob=.012*Math.sin(t*4.6)*(1-wind+recover)
 body.position.set(-.079*pre+.093*snap,bob-.067*pre+.059*snap,0)
 body.rotation.set(-.078*pre+.09*snap,-.105*pre+.113*snap,.052*pre-.076*snap)
 head.rotation.set(.057-.104*pre+.046*snap,.086+.138*pre-.13*snap,-.088+.106*snap)
 arm.shoulder.rotation.set(0,.231+.37*pre-1.021*snap-.47*recover,.64+.203*pre-.24*snap-1.31*recover,'YXZ')
 arm.elbow.rotation.z=-arm.shoulder.rotation.z+.081*pre
 free.shoulder.rotation.set(0,-.1+.78*pre-.34*snap,-.004-.56*pre+.658*recover,'YXZ')
 free.elbow.rotation.z=.49+.42*pre-.28*snap
}
