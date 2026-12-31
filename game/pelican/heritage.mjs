// White peonies share a folded paddle-shaped petal. Ridges turn up at the
// tip and turn slightly pink where the inner petals meet the corolla.
function peonyHead(parent){
 const {PI,sin,cos}=Math
 const profile=[[0,.027,.055],[.21,.174,.07],[.63,.31,.056],[.93,.28,.038],[1.04,.133,.04],[1.056,0,0]]
 for(let row=0;row<3;row++){
  const n=9-row*2
  for(let j=0;j<n;j++){
   const p=group(parent,0,.026*row,0)
   p.rotation.y=j*2*PI/n+.51*row
   const petal=shoreSurface(p,profile.length,8,(i,a)=>{
    const [y,w,d]=profile[i],x=cos(a)*w
    return [x,y+.023*cos(11*x)*y,w*.09+sin(a)*d-x*x-.22*y*y,
     i<2?0xffd8c8:i<4?0xfff1e8:0xfffff6]
   })
   petal.rotation.x=1.46-.42*row+.086*cos(j*2.43)
   petal.rotation.y=.15
   petal.scale.set(1-.094*row,.92-.194*row+.068*sin(j*2.029),1)
  }
 }
 orb(parent,0xffac0e,0,.346,0,.218,.166,.218)
 for(let j=0;j<11;j++){
  const a=j*2*PI/11
  mesh(parent,shape('stamen',()=>new T.SphereGeometry(1,5,4)),0xffd741,.19*cos(a),.447,.19*sin(a)).scale.set(.046,.115,.046)
 }
}

// Scenic models for the east shore. See the game's local photo references
// 94 (Yinping cliff), 91 (Wenfeng pagoda), and 89 (Zhongmiao lakeside hall).
// Stitch rings with a common seam. Tint the vertices before the static
// batch, so the rock faces, foliage and skin need no external texture.
function shoreSurface(parent,rows,count,sample){
 const v=[],colors=[],indices=[],color=new T.Color()
 for(let i=0;i<rows;i++)for(let j=0;j<count;j++){
  const [x,y,z,c,light=1]=sample(i,2*Math.PI*j/count,j)
  v.push(x,y,z)
  color.set(c).multiplyScalar(light).toArray(colors,colors.length)
  if(i===0)continue
  const a=(i-1)*count+j,b=(i-1)*count+(j+1)%count
  indices.push(a,a+count,b,b,a+count,b+count)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return mesh(parent,geo,paint)
}

// Cross sections through the snout, ribs and long tail of an early
// ichthyosaur. The young share the outline, with a deeper head and larger
// eyes. Four articulated paddles complement the travelling wave in the tail.
function lakeDragon(parent,young=false){
 const {sin,cos,PI}=Math,ink=0x073a58,belly=0xffedc1,side=young?0x29dbcb:0x15b6bb
 const body=group(parent),paddles=[]
 const stations=[
  [-4.75,-.54,0,0],[-4.41,-.4,.136,.042],[-4,-.22,.204,.082],
  [-3.6,-.086,.184,.1],[-3.18,-.038,.171,.117],[-2.8,0,.19,.156],
  [-2.26,0,.25,.207],[-1.81,.009,.316,.259],[-1.27,.03,.39,.329],
  [-.86,.027,.493,.405],[-.4,.035,.562,.481],[.16,.03,.606,.53],
  [.63,.018,.64,.574],[1.14,.016,.627,.554],[1.6,.025,.534,.494],
  [1.98,.038,.472,.422],[2.31,.051,.475,.432],[2.62,.07,.411,.394],
  [2.89,.058,.28,.32],[3.18,.014,.196,.262],[3.65,.013,.14,.2],
  [3.92,.033,.086,.108],[4.04,.054,.005,.005]
 ]
 const width=young?.91:1
 const skin=shoreSurface(body,stations.length,24,(i,t)=>{
  const [x,y,r,d]=stations[i],h=sin(t),scale=young?1.3+.46*Math.exp(-((x-2.38)**2)*3):1
  const striped=i>=4&&i<15&&i%2===0&&h>.56+.38*sin(i)
  const color=h<-.13?belly:striped?ink:h>.58?0x0a789f:side
  return [x*width,y+h*r*scale,cos(t)*d*scale,color,h<-.12?.88:.9+.12*cos(t*2)]
 })
 const {position:vertices,normal:normals}=skin.geometry.attributes
 const original=vertices.array.slice(),rest=normals.array.slice()
 // Crown spots and the smile sit on the outer surface, clear of the cheek.
 const detail=group(body)
 for(const k of [-1,1]){
  const eye=group(detail,2.49*width,young?.24:.175,k*(young?.67:.375))
  eye.scale.set(young?1.49:.94,young?1.49:.94,k*(young?1.45:.94))
  eye.rotation.y=k*.15
  const glass=shape('dragon-eye',()=>new T.SphereGeometry(1,16,10))
  for(const [r,d,z,c] of [[.262,.075,0,ink],[.222,.069,.026,0xffc244],[.18,.078,.044,0x082842]]){
   mesh(eye,glass,c,0,0,z).scale.set(r,r,d)
  }
  orb(eye,0xffffff,.058,.061,.117,.06,.06,.019)
  orb(eye,0x90fffb,-.076,-.06,.113,.026,.026,.012)
  const mouth=[[2.71,-.062,.401],[2.94,-.084,.35],[3.3,-.047,.257],[3.74,-.022,.182],[3.97,.006,.1]]
   .map(([x,y,z])=>new T.Vector3(x*width,y*(young?1.55:1),k*z*(young?1.37:1)))
  mesh(detail,new T.TubeGeometry(new T.CatmullRomCurve3(mouth),12,.018,5,false),ink)
  orb(detail,ink,3.12*width,young?.195:.155,k*(young?.294:.192),.061,.027,.032)
  for(let j=0;j<8;j++){
   const x=1.7-.31*j,y=.21+.087*sin(j*1.78),r=j%3?.048:.082
   orb(detail,0xa0fff5,x*width,y*(young?1.37:1),k*(young?1.28:1)*(.505-.073*(x-.56)**2),r,r,.058)
  }
  for(const front of [true,false]){
   const fin=group(body,(front?1.53:-.84)*width,-.123,k*(front?.406:.33)*(young?1.32:1))
   const paddle=group(fin)
   paddle.rotation.x=k*PI/2
   const profile=[[0,.14,.078],[.27,.259,.101],[.74,.262,.078],[1.18,.146,.052],[1.38,.06,.032],[1.43,0,0]]
   const blade=shoreSurface(paddle,profile.length,10,(i,a)=>{
    const [y,w,h]=profile[i]
    return [w*cos(a)-.38*y-.119*y*y,y,h*sin(a),i>3?0x0a6486:i===3?0x5bddd0:side]
   })
   blade.scale.setScalar(front?1:.66)
   paddles.push([fin,k,front])
  }
 }
 batch(detail)
 return w=>{
  // Deform the connected tail, leaving the head and limbs rigid.
  for(let i=0;i<24*10;i++){
   const u=Math.max(0,-original[3*i]-.47)
   const phase=w-.97*u
   vertices.setZ(i,original[3*i+2]+.163*u*sin(phase))
   // Apply the inverse transpose of the lateral bend to the surface normal.
   const slope=u>0?.163*(.97*u*cos(phase)-sin(phase)):0
   normals.setX(i,rest[3*i]-slope*rest[3*i+2])
  }
  vertices.needsUpdate=normals.needsUpdate=true
  for(const [fin,k,front] of paddles)fin.rotation.x=k*(.29+.24*cos(w+(front?0:1.32)))
 }
}

export function heritage(root,id,state){
 const still=group(root),updates=[]
 const {sin,cos,PI}=Math,tau=2*PI
 const ink=0x1a3853,slate=0x38526a,chalk=0xfff2d9,red=0xd84129,gold=0xffbb32,wood=0x783f30
 const greens=[0x076253,0x138756,0x4dae49,0x9bd54a]
 const autumn=[0xd95126,0xf97820,0xffb124,0xffcc3b]
 const stone=[0x455470,0x6b7a92,0x8395a1,0xbdc4b8]
 const sides=[-1,1]
 function inscription(){
  // Traditional right-to-left order, as on the cliff in photo 94.
  const c=document.createElement('canvas')
  c.width=512;c.height=146
  const ctx=c.getContext('2d')
  if(!ctx)return
  ctx.fillStyle='#bd291b';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='900 108px "Kaiti SC",KaiTi,serif'
  ctx.fillText('花奇屏銀',256,74,458)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  mesh(root,new T.PlaneGeometry(7,2),new T.MeshBasicMaterial({map,transparent:true}),-4.67,8.04,-27.63)
 }
 // Background greenery uses fewer segments than the hero and collectibles.
 function bud(parent,color,x,y,z,rx,ry,rz){
  const ball=shape('heritage-bud',()=>new T.SphereGeometry(1,8,5))
  const part=mesh(parent,ball,color,x,y,z)
  part.scale.set(rx,ry,rz)
  return part
 }
 // Garden pines have a bent trunk, exposed branches and spreading pads of
 // needles. Form each pad from a lobed ring with a dark, low skirt.
 function crown(p,x,y,z,r,h,palette,seed){
  const branch=group(p,x,y,z)
  branch.scale.set(r,h,.93*r)
  const rings=[[-.51,0],[-.31,.88],[-.059,1],[.31,.74],[.57,0]]
  shoreSurface(branch,rings.length,9,(i,a,j)=>{
   const [v,w]=rings[i],lobes=1+.13*cos(4*a+seed)+.06*sin(a*7)
   const c=palette[Math.min(3,Math.max(0,i-1))]
   return [w*lobes*cos(a),v+w*.093*sin(seed+5*a),w*lobes*sin(a),c,.81+.14*cos(a*3+seed)]
  })
 }
 function pine(x,y,z,s){
  const p=group(still,x,y-.22,z)
  p.scale.setScalar(s)
  p.rotation.y=sin(x*2.17)*1.33
  const trunk=[[0,0,.26],[.29,.56,.22],[.24,1.17,.163],[-.08,1.61,.132],[-.23,2.27,.096],[.041,2.9,.053],[.26,3.1,.012]]
  shoreSurface(p,trunk.length,7,(i,a,j)=>{
   const [cx,h,r]=trunk[i]
   return [cx+r*cos(a),h,r*sin(a),j%2?0x774237:0x956553]
  })
  for(const [u,v,w,lift,r] of [[1.29,1.27,.26,.23,1.08],[-1.18,1.74,-.24,.37,1],
       [.67,2.26,-.43,.25,.74],[-.37,2.35,.72,.34,.8],[.21,2.79,-.15,.41,.93]]){
   const g=group(p,0,v,0)
   bar(g,wood,[v<1.7?.15:-.17,-.23,0],[u*.72,lift-.36,w*.74],.077)
   bar(g,wood,[u*.72,lift-.36,w*.74],[u,lift,w],.056)
   crown(g,u,lift,w,r,.83*r,greens,x+v)
   crown(g,u-r*.39,lift+r*.22,w+.03,r*.64,r*.57,greens,x-v)
  }
 }
 function broadleaf(x,y,z,s,amber=false){
  const p=group(still,x,y-.14,z),palette=amber?autumn:greens
  p.scale.setScalar(s)
  cyl(p,wood,0,.8,0,.1,.22,1.96,7)
  const yaw=x*1.32
  for(let i=0;i<4;i++){
   const a=yaw+i*2.4,b=1.39+i*.31,r=.73-i*.072,m=i===3?0:.63
   bar(p,wood,[0,.8,0],[m*cos(a),b,m*sin(a)],.072)
   crown(p,m*cos(a),b+.21,m*sin(a),r+.21,r*1.7,palette,a)
   crown(p,m*cos(a),b+.75,m*sin(a),r*.93,r*1.69,palette,a+2)
  }
 }
 // Each stony buttress has a different battered profile and a sloping moss
 // line. Recessed joins between beds and mineral seams catch the side light.
 function outcrop(p,x,y,z,r,h,d,seed,grass=true,colors=stone){
  const g=group(p,x,y,z)
  g.scale.set(r,h,d)
  const rows=[[-1.03,1.17,0],[-.66,1.2,1],[-.635,1.12,0],[-.61,1.18,1],[-.32,1.015,2],[-.3,.99,1],[-.275,1.03,2],[-.117,.984,2],[-.036,.86,3],[.003,.63,3],[.018,.001,2]]
  const small=r<2.64
  if(small)rows.splice(1,5)
  const n=small?7:10
  const surface=shoreSurface(g,rows.length,n,(i,a,j)=>{
   const [yy,k,b]=rows[i],wave=sin(3*a+seed)
   const width=k*(1+.113*wave+.099*cos(5*a-seed*3)+.061*sin(j*28+seed+i*.56))
   const c=grass&&i>rows.length-4?greens[i-rows.length+4]:colors[b]
   const slope=yy<-.16?.118:.037
   return [width*cos(a)+yy*.143*sin(seed),yy+slope*k*(sin(a+seed)+.27*wave),
           width*sin(a)+yy*.133*cos(seed),c,.75+.19*sin(seed+42*j)+.045*i]
  })
  // Preserve creases along strata rather than smoothing through the ridges.
  surface.geometry=surface.geometry.toNonIndexed()
  surface.geometry.computeVertexNormals()
 }
 function crag(x,y,z,r,d){
  outcrop(still,x,y,z,r,y+3,d,x+z*.26)
  for(let n=0;n<4;n++){
   const a=x+2.4*n
   outcrop(still,x+r*.72*cos(a),y-.15-.35*n,z+d*.72*sin(a),r*.45,y+3,d*.43,a,n%3!==0)
  }
 }
 function ridge(x,z,r,h){
  for(let i=0;i<4;i++){
   const y=h*(.72+.33*sin(i*2+x))
   const mountain=group(still,x+r*(.79*i-1.36),-2.4,z-6+i*2)
   const hues=[0x3d6c87,0x477e8c,0x509f93,0x64ae92,0x7cba8e,0x93c981]
   const radii=[1.18,.92,.71,.56,.32,0]
   shoreSurface(mountain,radii.length,15,(row,a)=>{
    const w=r*radii[row]*(1+.16*sin(a*4+x)+.13*cos(a*6+row*.75))
    return [w*cos(a)+row*.21*sin(x+1),(1-(1-row*.2)**1.32)*(y+2.4)+.092*w*cos(a*2+i),
     w*sin(a),hues[row]]
   })
  }
 }
 function shrubs(x,y,z,r,amber=false){
  for(let n=0;n<4;n++){
   const a=n*tau/4,s=r*(.47+.105*sin(7*n+x))
   crown(still,x+r*.47*cos(a),y+s*.14,z+r*.46*sin(a),s*1.32,s*1.74,amber?autumn:greens,x+n)
  }
 }
 // Bending ribbons taper to a narrow tip. The ridge down the centre takes
 // a highlight even where the edge of a leaf turns towards the camera.
 function blade(parent,x,y,z,h,w,yaw,bend,color){
  const clump=group(parent,x,y,z)
  clump.rotation.y=yaw
  const widths=[.38,1,.89,.61,.3,0]
  shoreSurface(clump,widths.length,4,(i,a)=>{
   const u=i/5
   return [w*widths[i]*cos(a)+.06*h*sin(u*7),u*h,
    w*.28*widths[i]*sin(a)+u*u*bend*h,color,.46+u*.77]
  })
 }
 function reeds(x,z,y){
  for(let j=0;j<14;j++){
   const a=2.4*j,X=x+.83*sin(a),Z=z+.65*cos(a)
   const h=.91+.61*cos(a*3)
   blade(still,X,y-.06,Z,h+.41,.126,a,.44,greens[1+j%3])
   if(j%3)continue
   bar(still,0x627738,[X,y,Z],[X,y+.98+h,Z],.028)
   bud(still,0x975536,X,y+1.12+h,Z,.08,.34,.093)
   const leaf=group(still,x+1.14*cos(a),y+.054,z+1.31*sin(a))
   leaf.rotation.y=a
   bud(leaf,j%2?0x3b9764:0x61b84e,0,0,0,.58,.044,.45)
   if(j===6)for(let t=0;t<7;t++){
    const petal=group(leaf)
    petal.rotation.y=t*tau/7
    bud(petal,t%2?0xffb8c9:0xffe9de,.163,.21,0,.253,.079,.099).rotation.z=.67
   }
  }
 }
 function peony(x,y,z,s){
  const p=group(still,x,y,z)
  p.scale.setScalar(s)
  for(let i=0;i<7;i++){
   const g=group(p);g.rotation.y=i*tau/7
   orb(g,greens[1+i%3],.74,0,0,.86,.14,.34).rotation.z=.2+.32*cos(i*3)
  }
  for(const [x0,y0,z0,size] of [[.1,1.4,0,1],[-1,.91,.12,.72],[1.15,.75,.22,.53]]){
   bar(p,0x2c833d,[0,0,0],[x0,y0,z0],.055)
   const b=group(p,x0,y0,z0)
   b.scale.setScalar(size);b.rotation.x=.62;b.rotation.z=.23*x0
   peonyHead(b)
  }
 }
 if(id===0){
  for(const k of sides){
   ridge(k*22,-38,8,19)
   for(let j=0;j<6;j++){
    const z=3-j*5.55+(k===1?1:-1),y=j*1.45+1.05*cos(j*4+k)+.4
    const x=k*(12.85+.6*sin(j))
    crag(x,y,z,3.55,3.95)
    pine(x+.36,y,z,1+.55*cos(j*4+k))
    shrubs(x-k*2,y,z-.5,1.13,(j+k+3)%3===0)
    for(let i=0;i<4;i++){
     const h=.55+.45*sin(2*i+j)
     outcrop(still,x-k*(3.06+.48*cos(i*3.2+j)),y-.58-i*.52,z-1.34+.89*i,.89,Math.max(h*1.82+1.46,y+2.3-i*.52),.89,j+i,i%2===1)
    }
    crag(k*19,y+2.25+2*sin(j),z,4.8,6)
    pine(k*18,y+2.25+2*sin(j),z,1.8)
   }
  }
  // The cave is carved into the foot of the rear outcrop, separate from the exit.
  for(const [x,y,z,r] of [[-9,11,-34,6],[8,12.7,-37,7],[2,15.5,-41,7],[-2,10.9,-35,5]]){
   crag(x,y,z,r,r)
   pine(x-1,y,z,1.54)
   shrubs(x+1,y,z+2.7,1.92)
  }
  crag(3,5.5,-32,7,5)
  // Layer the entrance like the fractured limestone above the real cave.
  // Its dark recess stays distinct from the actual exit in front of it.
  const mouth=group(still,5.06,5.4,-28.63)
  for(let i=0;i<3;i++){
   const m=bud(mouth,[0x1c364d,0x16304b,0x0e2036][i],-.19*i,0,.31*i,3.42-.29*i,4.28-.44*i,.47)
   m.rotation.z=-.14
  }
  for(let i=0;i<=13;i++){
   const a=i*PI/13,w=1.13+.33*sin(3*a)
   outcrop(mouth,3.71*cos(a),.74+4.54*sin(a),.61*cos(a*4),w,1.83,.98+.22*sin(i*2),i,i%3===0)
  }
  // A light stone face for the inscription, plus a ledge carrying the wild shrub.
  outcrop(still,-5.11,9.32,-29.86,4.84,3.5,1.76,4,false)
  for(let i=0;i<5;i++)outcrop(still,-7.3+i*1.4,6.91+.24*sin(i),-28.59,1.23,.66+.19*i,.68,i,true)
  const signFace=group(still,-4.67,8.04,-27.45)
  const slab=new T.Shape()
  const outline=[[-3.85,-.69],[-3.51,.84],[-1.95,1.26],[-.43,1.16],[.1,1.28],[2.79,1.12],[3.71,.69],[3.53,-.84],[.78,-1.12],[-2.3,-1.2]]
  for(const [i,[x,y]] of outline.entries())i?slab.lineTo(x,y):slab.moveTo(x,y)
  mesh(signFace,new T.ExtrudeGeometry(slab,{depth:2.01,bevelThickness:.27,bevelSize:.16,bevelSegments:1}),0xd1d2ba,0,0,-2.51)
  inscription()
  peony(-5,9.23,-28.15,1.18)
  shrubs(-7.84,9.29,-28.41,.83)
  shrubs(3.32,10.26,-28.72,1.12)
 }
 function boat(x,z,size,hue){
  const g=group(root),hull=group(g)
  g.scale.setScalar(size)
  const water=id===4?0:-1.5
  // Form the gunwales and the curved bow of a shallow wooden fishing boat.
  const stations=[[-1.67,.21,.43],[-1.26,.51,.23],[0,.68,.19],[1,.48,.25],[1.47,.26,.41],[1.77,0,.58]]
  shoreSurface(hull,stations.length,12,(i,a,j)=>{
   const [x,b,y]=stations[i]
   return [x,y+Math.min(.235,.51*sin(a)),b*cos(a),j===1||j===5?chalk:j===2||j===4?gold:wood]
  })
  bar(hull,wood,[0,.48,0],[0,3.81,0],.052)
  const cloth=[],colors=[],ix=[],tone=new T.Color()
  // The battens and the fabric share the same wind-filled section.
  function sailPoint(u,j){
   const wrap=sin(PI*u)
   return [(.71-.104*j)*(u*2-1)-.36,.71+.452*j-.152*u,.195+.18*wrap+.061*sin(j*.6)]
  }
  for(let j=0;j<=6;j++){
   const l=sailPoint(0,j),r=sailPoint(1,j)
   for(let k=0;k<=4;k++){
    const a=sailPoint(k/4,j)
    cloth.push(...a)
    tone.set([2,3,6].includes(j)?hue:chalk).toArray(colors,colors.length)
    const i=5*j+k
    if(j&&k)ix.push(i-6,i-5,i-1,i-1,i-5,i)
    if(k)bar(hull,0xeeb977,sailPoint((k-1)/4,j),a,.027)
   }
   if(j){
    bar(hull,wood,l,sailPoint(0,j-1),.025)
    bar(hull,wood,r,sailPoint(1,j-1),.025)
   }
  }
  const sail=new T.BufferGeometry()
  sail.setAttribute('position',new T.Float32BufferAttribute(cloth,3))
  sail.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  sail.setIndex(ix);sail.computeVertexNormals()
  mesh(hull,sail,paint)
  bar(hull,wood,[0,3.5,0],[1.53,.55,0],.028)
  box(hull,hue,.33,3.61,0,.66,.26,.05)
  batch(hull)
  updates.push(t=>{
   g.position.set(x+.83*sin(.31*t+x),water+.073*sin(t*1.51+z),z+.37*cos(.42*t))
   g.rotation.set(.045*sin(t+z),x*.022+.15*sin(t*.33),.038*cos(t*1.5+x))
  })
 }
 if(id===1){
  ridge(-24,-39,8,9)
  ridge(18,-47,8,7)
  for(let i=0;i<8;i++){
   const z=7-i*6
   crag(-20,.45,z,4.9,4.25)
   broadleaf(-18,.45,z,1.25+i%3*.37,i%3===1)
   shrubs(-17.7,.45,z+1.77,1.5)
  }
  boat(14,-19,1.12,red)
  boat(10,-33,.85,0x117fe3)
  for(let j=0;j<5;j++)reeds(11.11+1.51*cos(j),3-6*j,-1.5)
  crag(26,.3,-42,8.5,7.24)
  for(let j=0;j<7;j++)broadleaf(20.63+j*1.5,.3,-42+1.4*cos(j),1.5+.83*sin(j),j===2)
  const path=new T.CatmullRomCurve3([[-13,0,13],[-14,0,0],[-12,0,-15],[-12,0,-25],[-6,0,-32],[4,0,-36],[16,0,-35],[27,0,-40]].map(v=>new T.Vector3(...v)))
  function roadAt(parent,u){
   const p=group(parent),v=path.getTangent(u)
   p.position.copy(path.getPoint(u))
   p.rotation.y=Math.atan2(-v.x,-v.z)
   return p
  }
  for(let i=0;i<62;i++){
   const g=roadAt(still,i/62)
   box(g,slate,0,-.94,0,5,1.89,1.77)
   box(g,0xe77b43,1.78,.023,0,1.31,.036,1.7)
   box(g,chalk,1.14,.046,0,.09,.02,1.7)
   if(i%2)box(g,gold,-.66,.026,0,.1,.03,1.45)
   if(i%3===0){
    cyl(g,ink,2.42,.33,0,.078,.078,.72,7)
    box(g,i%2?0xff8025:chalk,2.42,.67,0,.16,.29,4.46)
   }
  }
  for(const z of [-5,-21]){
   box(still,ink,-10.2,1.3,z,.11,2.6,.11)
   box(still,chalk,-10.2,2.44,z,3.08,1.3,.14).rotation.y=.6
   sign(root,z===-5?'S601':'骑行道',-10.15,2.44,z+.075,3.02,1.24,'#047e82','#ffffff').rotation.y=.6
  }
  for(const n of [0,1]){
   const rider=group(root),bike=group(rider)
   for(const z of [-.7,.7]){
    ring(bike,ink,0,.44,z,.4,.055).rotation.y=PI*.5
    bar(bike,gold,[0,.4,z],[0,.83,.19],.052)
    bar(bike,chalk,[0,.4,z],[0,.34,0],.06)
   }
   bar(bike,ink,[0,.43,-.7],[0,1.14,-.48],.04)
   bar(bike,ink,[0,.9,.28],[0,.32,0],.12)
   orb(bike,n?0x0275cf:red,0,1.23,.05,.26,.48,.24).rotation.x=-.55
   orb(bike,0xf9bb7f,0,1.69,-.25,.21,.23,.21)
   orb(bike,chalk,0,1.81,-.25,.25,.17,.32)
   for(const k of sides)bar(bike,0xf9bb7f,[k*.19,1.45,-.08],[k*.18,1.12,-.45],.071)
   batch(bike)
   updates.push(t=>{
    const u=(t*.043+n*.067+.22)%1,v=path.getTangent(u)
    rider.position.copy(path.getPoint(u))
    rider.position.x-=v.z*1.77;rider.position.z+=v.x*1.77
    rider.rotation.y=Math.atan2(-v.x,-v.z)
    rider.position.y=.065+.02*sin(7*t+n)
   })
  }
 }
 if(id===2){
  const basalt=[0x123551,0x21486a,0x396886,0x639da1]
  for(const k of sides){
   for(let i=0;i<11;i++){
    const x=k*(11.34+1.18*cos(i*2+k)),z=7-3.39*i+2.01*sin(k*i*3.37),y=-1.47
    const h=.84+.59*(sin(i*1.67)*1.32+1)
    outcrop(still,x,y+h,z,2.31,h+.43,2.44,i,false,basalt)
    outcrop(still,x+k*3.19,y+2.36*h,z-1.32,3.05,h*2.4+.64,3.18,i+k,false,basalt)
    for(let j=0;j<12;j++){
     const r=(1.66+.73*sin(j*4.51))*(.98+.54*cos(i))
     blade(still,x-k*(.9+.54*cos(j*1.84)),y+h*.56,z+1.34*sin(j*2.4),r,.137,j*2.4,.28,
       [0x008b77,0x35c28b,0x8ccf71,0x087476,0x49bb70][j%5])
    }
    // Foreground plant beds frame the route without covering the targets.
    const mx=k*(7.56+1.36*cos(i*2.29+k)),mz=z+1.38
    for(let j=0;j<5;j++){
     const a=2.4*j
     blade(still,mx+.4*cos(a),y,mz+.36*sin(a),.76+.51*sin(i+a),.124,a,.51,
      i%3===0?0xe9a35f:0x48c4a0)
    }
    for(let j=0;j<5;j++){
     const r=.36+.24*cos(i+j*33)
     mesh(still,shape('reef-rock',()=>new T.DodecahedronGeometry(1)),basalt[1+j%3],mx-.47*k-.43*cos(i+j),y+.08,mz+sin(j)).scale.set(r,r*.61,r*.78)
    }
   }
  }
  for(let i=0;i<=18;i++){
   const a=i*PI/18
   outcrop(still,8.8*cos(a),-.27+8.8*sin(a),-31,1.68,2.45,1.9,i,false,basalt)
  }
  for(let n=0;n<4;n++){
   const school=group(root),dir=n%2?1:-1
   for(let i=0;i<9;i++){
    const p=group(school,sin(i*5)*2.3,.7*cos(i*2),sin(i*4)*1.35)
    bud(p,n%2?0xbedefa:0xd3fff4,0,0,0,.37,.128,.096)
    for(const k of sides){
     mesh(p,shape('reef-fin',()=>new T.OctahedronGeometry()),0xf7b856,-.381,.061*k,0).scale.set(.134,.068,.037)
     mesh(p,shape('reef-eye',()=>new T.OctahedronGeometry()),ink,.23,.026,k*.071).scale.setScalar(.043)
    }
   }
   batch(school)
   updates.push(t=>{
    const a=t*.51+2*n
    school.position.set(dir*(9.23+2.23*cos(a)),.34+n*.97+.39*sin(2*a),-7*n+sin(a)*3)
    school.rotation.y=Math.atan2(-cos(a),-dir*sin(a))
   })
  }
  for(const n of [0,1]){
   const animal=group(root),swim=lakeDragon(animal)
   const tint=paint.clone()
   tint.transparent=true
   animal.traverse(m=>{if(m.isMesh)m.material=tint})
   animal.scale.setScalar(n?1.14:.93)
   updates.push(t=>{
    const a=t*(n?.307:.41)+(n?2.18:-.241),w=t*3.3+n
    animal.position.set(8.1*sin(a),n?2.15+.62*sin(t*.8):2.81+.59*cos(t*.91),
      (n?-21.3:-8.44)+4.1*cos(a))
    animal.rotation.y=Math.atan2(4.1*sin(a),8.1*cos(a))
    animal.rotation.z=.077*cos(t*.8+n)
    swim(w)
    // Let the camera follow a dive through a shoal without the swimmer
    // eclipsing the player or clipping the near plane as it passes behind.
    if(state){
     const dx=state.hero.x-animal.position.x,dz=animal.position.z-state.hero.z
     const dive=clamp((dz+.8)/3,0,1)*clamp((6.8-Math.abs(dx))*.6,0,1)
     tint.opacity=1-dive
     if(animal.userData.projected!==(dive<.5)){
      animal.userData.projected=dive<.5
      animal.traverse(m=>{if(m.isMesh)m.castShadow=dive<.5})
     }
     animal.visible=dive<.99
    }
   })
  }
 }
 if(id===3){
  ridge(22,-46,9,9)
  ridge(-23,-43,9,6)
  crag(-3.6,3.32,-34,8,7.36)
  const tower=group(still,-6.55,3.17,-29.38)
  tower.scale.set(.669,.472,.669)
  cyl(tower,stone[1],0,.14,0,2.85,3.04,.41,8)
  for(let i=0;i<7;i++){
   const r=2.13-.134*i,h=1.81-.085*i,y=.31+i*1.81-i*(i-1)*.0425
   const floor=group(tower,0,y,0)
   floor.rotation.y=PI/8
   cyl(floor,i%2?0xdad8c9:0xe3e0cb,0,h*.5,0,r*.959,r,h,8)
   cyl(floor,stone[0],0,.043,0,r*1.034,r*1.08,.175,8)
   cyl(floor,slate,0,h-.19,0,r*1.18,r*1.11,.147,8)
   cyl(floor,0x748089,0,h-.075,0,r*.964,r*1.18,.17,8)
   for(let k=0;k<8;k++){
    const face=group(floor)
    face.rotation.y=tau*(k+.5)/8
    const corner=group(face,0,h-.132,r*1.089)
    corner.rotation.y=-PI/8
    bar(corner,ink,[-.37,-.066,.031],[-.5,.122,.18],.047)
    if(k%2===1){
     box(face,ink,0,h*.4,r*.899,.24*r,.43*h,.1)
     orb(face,ink,0,h*.61,r*.9,.12*r,.115*r,.054)
     box(face,stone[2],0,h*.21,r*.93,.36*r,.078,.19)
    }
    box(face,0x9a9e93,r*.327,h*.45,r*.899,.061*r,.69*h,.088)
   }
  }
  cyl(tower,slate,0,11.68,0,.19,1.49,.98,8)
  cyl(tower,0x946333,0,12.55,0,.042,.119,1.12,8)
  for(let i=0;i<3;i++)orb(tower,gold,0,12.06+i*.25,0,.28-.057*i,.166,.28-.057*i)
  for(const k of sides){
   for(let j=0;j<6;j++){
    const x=k*(13.42+.5*cos(j)),y=.38*j,z=4-j*6.4
    crag(x,y,z,4.3,4.25)
    broadleaf(x+2.21*k,y,z-2.07,.93+j%2*.38,j%4===1)
    shrubs(x-k*1.06,y,z+1.73,1.32)
    if((j+(k+1)/2)%2===0){
     const house=group(still,x+.17*k,y,z-.28)
     house.rotation.y=-k*.87
     box(house,chalk,0,1.08,0,4.31,2.17,2.92)
     box(house,slate,0,.2,0,4.36,.44,2.99)
     box(house,wood,0,.8,1.47,.96,1.64,.087)
     box(house,wood,0,1.71,1.63,1.54,.14,.5)
     box(house,ink,0,.84,1.52,.039,1.57,.04)
     for(const side of sides){
      orb(house,gold,side*.14,.86,1.54,.049,.049,.049)
      orb(house,red,side*.67,1.44,1.73,.168,.22,.168)
      bar(house,gold,[side*.67,1.71,1.73],[side*.67,1.03,1.73],.032)
      const roof=box(house,slate,0,2.37,side*.9,4.43,.21,2.08)
      roof.rotation.x=side*.43
      for(let j=-7;j<=7;j++){
       const tile=bar(house,0x4e6175,[j*.25,2.872,0],[j*.25,2.027,side*1.85],.047)
       tile.position.y+=.038
      }
      box(house,ink,0,1.97,side*1.871,4.48,.14,.203)
      box(house,wood,0,1.91,side*1.548,4.16,.12,.18)
      box(house,ink,1.39*side,1.28,1.49,.68,.89,.092)
      for(let j=-1;j<2;j++)box(house,wood,1.39*side+.19*j,1.28,1.56,.05,.92,.05)
      for(let j=-2;j<=2;j++){
       const y=3.28-.41*Math.abs(j)
       box(house,chalk,side*2.09,y*.5,.68*j,.21,y,.69)
       box(house,ink,side*2.09,y,.68*j,.31,.153,.76)
      }
     }
    }
   }
  }
  for(let j=0;j<8;j++)broadleaf(-9+j*1.53,3.32,-32-.76*cos(j),.64+.31*cos(j*2),j===6)
  boat(14,-35,1.14,red)
 }
 if(id===4){
  ridge(-22,-45,9,7)
  ridge(21,-48,10,8)
  const quay=group(still,1,0,-31.7)
  quay.scale.y=.56
  box(quay,stone[0],0,.91,0,29,2.15,9.8)
  for(let j=0;j<3;j++){
   box(quay,stone[j],0,1.87+.17*j,0,29.1+.14*j,.18,9.88+j*.12)
   for(let k=0;k<16;k++)box(quay,j%2?stone[1]:stone[0],-14+k*1.82+j*.23,.35+j*.53,4.92,1.77,.5,.16)
  }
  for(let i=0;i<11;i++)
   box(quay,stone[2],-4.15,.13+i*.19,6.61-i*.16,3.6,.24,.39)
  // Three receding storeys of the red library rising directly above the quay.
  function hall(x,z,stories,width){
   const p=group(quay,x,2.27,z)
   p.scale.x=stories>1?.65:.83
   for(let j=0;j<stories;j++){
    const y=j*2.94,w=width-.68*j,d=2.53-.25*j
    box(p,0xb52623,0,y+1.17,0,w*2,2.38,d*2)
    box(p,red,0,y+.14,0,w*2+.83,.33,d*2+.76)
    for(let i=-2;i<=2;i++){
     box(p,0x7f2e27,w*i*.385,y+1.12,d+.045,w*.31,1.66,.14)
     box(p,0x461c27,w*i*.385,y+1.29,d+.13,w*.273,1.25,.06)
     for(const k of sides)box(p,red,w*(i*.385+.06*k),y+1.29,d+.18,.081,1.31,.082)
    }
    for(let i=0;i<=5;i++){
     const a=w*(i-2.5)*.39
     cyl(p,red,a,y+1.21,d+.36,.097,.14,2.57,9)
     cyl(p,gold,a,y+2.05,d+.36,.155,.15,.12,9)
     box(p,wood,a,y+2.187,d+.43,.26,.34,.78)
     box(p,0x1d6671,a,y+2.168,d+.47,.57,.157,.41)
     for(const k of sides)box(p,red,a+k*.183,y+2.13,d+.55,.441,.139,.29).rotation.z=.66*k
    }
    for(const k of sides){
     const front=group(p,0,y+2.28,0)
     if(k<0)front.rotation.y=PI
     // Each pitched roof curls upward at the gable ends. Parallel clay
     // tile ridges, a dark fascia and painted dougong finish the silhouette.
     const e=w+1.06,F=d+1.03
     function roofPoint(u,v){
      const lift=.69*Math.pow(Math.abs(u),6)
      return [u*(e-.71*v),1.07*v*v+lift*(1-.66*v),F*(1-v)]
     }
     const tiles=[],indices=[],shades=[]
     const tone=new T.Color()
     const cols=78
     for(let v=0;v<=5;v++)for(let u=0;u<=cols;u++){
      const point=roofPoint(u*2/cols-1,v/5)
      const ridge=u%3===0
      point[1]+=.14+(ridge?.054:0)
      tiles.push(...point)
      tone.set(ridge?0x637780:slate).toArray(shades,shades.length)
      const j=v*(cols+1)+u
      if(v!==0&&u!==0)indices.push(j-cols-2,j-cols-1,j-1,j-1,j-cols-1,j)
     }
     const panels=new T.BufferGeometry()
     panels.setAttribute('position',new T.Float32BufferAttribute(tiles,3))
     panels.setAttribute('color',new T.Float32BufferAttribute(shades,3))
     panels.setIndex(indices)
     panels.computeVertexNormals()
     mesh(front,panels,paint)
     for(let j=-8;j<8;j++)bar(front,ink,roofPoint(j/8,0),roofPoint((j+1)/8,0),.157)
     for(const side of sides)for(let j=0;j<5;j++){
      const ridge=bar(front,ink,roofPoint(side,j/5),roofPoint(side,(j+1)/5),.108)
      ridge.position.y+=.113
     }
     for(const corner of sides){
      const edge=group(front,corner*e,.69,F)
      bar(edge,ink,[0,0,0],[corner*.23,.48,-.09],.093)
      bar(edge,slate,[corner*.23,.48,-.09],[corner*.29,.87,-.26],.059)
      orb(edge,gold,corner*.25,.54,-.117,.09,.113,.091)
      if(k===1){
       orb(edge,red,-corner*.34,-.81,-.16,.26,.41,.26)
       bar(edge,gold,[-corner*.34,-.25,-.16],[-corner*.34,-1.56,-.16],.052)
       cyl(edge,gold,-corner*.34,-.81,-.16,.268,.268,.09,10)
      }
     }
    }
    box(p,slate,0,y+3.22,0,w*2+1.19,.23,.27)
   }
  }
  hall(3.4,-.5,3,4.2)
  hall(-8.46,-1.21,1,3.27)
  for(let j=0;j<7;j++)broadleaf(-12+4.06*j,1.26,-36.12,1.22,j%2===0)
  for(let i=-6;i<=6;i++){
   box(quay,stone[3],i*2.19,2.29,4.034,2.133,.05,.821)
   if(i%2===0)box(quay,stone[2],i*2.19,2.29,3.12,2.133,.05,.836)
  }
  for(const x of [-12,-4.55,-.8,9.38,12.1])shrubs(x,1.32,-30.71,1.23)
  for(let i=0;i<29;i++){
   if(i>=8&&i<=11)continue
   box(quay,stone[3],i-14,2.86,4.64,.145,1.44,.145)
   box(quay,stone[2],i-14,3.29,4.64,1.02,.17,.17)
  }
  for(const k of sides){
   for(let i=0;i<3;i++)boat(k*(12.74+i*1.19),-1-i*9+k*2,.91+.26*(i%2),[red,gold,0x1d79de][i])
   reeds(k*13.35,-24,0)
   for(let i=0;i<4;i++){
    const p=group(still,k*10.5,0,-i*7+.49*k)
    cyl(p,0xff6137,0,.24,0,.24,.42,.51,9)
    cyl(p,chalk,0,.48,0,.202,.247,.14,9)
    ring(p,0xb2edf4,0,.061,0,.61,.035).rotation.x=PI*.5
   }
  }
 }
 batch(still)
 return t=>{for(const fn of updates)fn(reduced.matches?0:t)}
}
