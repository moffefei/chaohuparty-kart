// The kite, suspension and pickup are all in kart space. -Z is the nose.
// Sample the same lower skin at the ribs for the line ends as for the mesh.
const paragliderParts=new Map()
function wingSkin(u,v,side){
 const d=u*u,tip=Math.abs(u)**8
 const width=(1-.21*d-.26*tip)
 const pocket=Math.abs(Math.sin(pi*10*u))
 const thickness=Math.sqrt(v*(1-v))*(.74-.38*v)*width
 return V(3.5*Math.sin(1.09*u)/Math.sin(1.09),
  -1.08*d-.13*tip+.19*Math.sin(pi*v)-.31*v+thickness*(side>0?.57+.33*pocket:-.36-.22*pocket),
  .28+.46*d+width*((v-.5)*2.48+.055*pocket*(2*v-1)))
}
function wingParts(small){
 if(paragliderParts.has(small))return paragliderParts.get(small)
 const cols=small?40:100,rows=small?7:16
 const pos=[],uv=[],indices=[]
 for(const side of [1,-1]){
  const start=pos.length/3
  for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
   const u=i/cols,v=.5-.5*Math.cos(pi*j/rows)
   pos.push(...wingSkin(2*u-1,v,side).toArray())
   uv.push(u,1-v)
   if(i===cols||j===rows)continue
   const a=start+i*(rows+1)+j,b=a+rows+1
   if(side>0)indices.push(a,a+1,b,b,a+1,b+1)
   else indices.push(a,b,a+1,b,b+1,a+1)
  }
 }
 for(const tip of [0,cols]){
  for(let j=0;j<rows;j++){
   const a=tip*(rows+1)+j,b=a+(rows+1)*(cols+1)
   indices.push(a,b,a+1,b,b+1,a+1)
  }
 }
 const sail=new T.BufferGeometry()
 sail.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 sail.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 sail.setIndex(indices);sail.computeVertexNormals()
 // A continuous pair of swept stripes follows the swoop of the sewn panels.
 const cloth=texture((c,w,h)=>{
  c.scale(w/1000,h/500)
  c.fillStyle='#ff670c';c.fillRect(0,0,1000,500)
  for(let i=0;i<20;i++)if(i%2){c.fillStyle='#ffd35450';c.fillRect(i*50,0,50,500)}
  for(let i=0;i<2;i++){
   c.save()
   if(i){c.translate(1000,0);c.scale(-1,1)}
   for(const [color,a,b] of [['#fffcdf',108,368],['#008bfa',65,307],['#0050c2',50,228],['#fffbdd',22,122]]){
    c.beginPath();c.moveTo(0,0);c.lineTo(a,0)
    c.bezierCurveTo(a-16,165,b-150,335,b,500)
    c.lineTo(0,500);c.closePath();c.fillStyle=color;c.fill()
   }
   c.restore()
  }
  for(let i=0;i<=20;i++){
   c.fillStyle='#13254144';c.fillRect(i*50-1,0,2,500)
   c.fillStyle='#ffffff66';c.fillRect(i*50+1,0,2,500)
  }
  c.fillStyle='#ffe9a9';c.fillRect(0,474,1000,10)
  c.fillStyle='#102955';c.fillRect(0,484,1000,16)
 },1024,512).map
 const material=new T.MeshStandardMaterial({map:cloth,side:T.DoubleSide,roughness:.69,emissiveMap:cloth,emissive:0xffffff,emissiveIntensity:.21})
 const parts={sail,material,line:new T.CylinderGeometry(1,1,1,5)}
 paragliderParts.set(small,parts)
 return parts
}

export function makeCanopy(parent,small=false){
 const wing=group(parent),parts=wingParts(small)
 const foil=set(wing,new T.Mesh(parts.sail,parts.material),0,4.42,0)
 if(!small&&!reduce)wingStreams(foil)
 const rig=[]
 for(const side of [-1,1]){
  const buckle=V(side*1.05,1.96,.34)
  for(const z of [-.34,.42])rig.push({a:V(.99*side,.79,z),b:buckle,r:.028})
  for(const row of (small?[.49]:[.21,.78])){
   for(const slot of [0,1,2]){
    const a=V(side*(.91+slot*.48),2.73-slot*.09,.21+row*.54)
    rig.push({a:buckle,b:a,r:.016})
    for(const rib of [1+slot*3,3+slot*3]){
     rig.push({a,b:V(),attach:wingSkin(side*rib/10,row,-1),r:small?.017:.012})
    }
   }
  }
 }
 const lines=new T.InstancedMesh(parts.line,paint(0x173354),rig.length)
 lines.instanceMatrix.setUsage(T.DynamicDrawUsage)
 lines.boundingSphere=new T.Sphere(V(0,2.7,.4),4.4)
 wing.add(lines)
 wing.userData={rig,lines,foil}
 wing.visible=false
 return wing
}

const lineTool=new T.Object3D(),lineAxis=V(0,1,0),lineDir=V()
export function poseCanopy(wing,amount,steer=0,t=0){
 wing.visible=amount>.001
 if(!wing.visible)return
 const {foil,lines,rig}=wing.userData
 const f=clamp(amount,0,1),bank=reduce?0:clamp(steer,-1,1)
 foil.scale.set(.19+.81*f,.5+.5*f,.24+.76*f)
 foil.position.set(.22*bank*f,3.55+.87*f,.79*(1-f))
 foil.rotation.set(reduce?0:.024*Math.sin(t*2.6),-.04*bank,f*(reduce?0:-bank*.105+.014*Math.sin(t*2)))
 foil.updateMatrix()
 for(let i=0;i<rig.length;i++){
  const {a,b,attach,r}=rig[i]
  if(attach)b.copy(attach).applyMatrix4(foil.matrix)
  lineTool.position.addVectors(a,b).multiplyScalar(.5)
  lineDir.subVectors(b,a)
  lineTool.scale.set(r,lineDir.length(),r)
  lineTool.quaternion.setFromUnitVectors(lineAxis,lineDir.normalize())
  lineTool.updateMatrix()
  lines.setMatrixAt(i,lineTool.matrix)
 }
 lines.instanceMatrix.needsUpdate=true
}

let wingTokenModel
export function makeWingPickup(parent){
 if(!wingTokenModel){
  const coin=new T.Group(),parts=wingParts(true)
  cylinder(coin,paint(0x092d64,false),0,0,-.12,1,.2,'z')
  ring(coin,paint(0xffb92b,false),0,0,0,1.015,.063)
  ring(coin,paint(0xfff8dc,false),0,0,.028,.933,.018)
  const sail=set(coin,new T.Mesh(parts.sail,parts.material),0,.57,.26)
  sail.scale.set(.238,.405,.136);sail.rotation.x=.29
  for(const side of [-1,1])for(const rib of [.32,.91]){
   const end=wingSkin(side*rib,.57,-1)
   sail.updateMatrix()
   rod(coin,paint(0xfffcdf,false),[side*.08,-.44,.23],end.applyMatrix4(sail.matrix).toArray(),.024)
  }
  orb(coin,paint(0xffb518,false),0,-.51,.21,.18,.18,.14)
  batch(coin)
  wingTokenModel=coin
 }
 const token=wingTokenModel.clone()
 parent.add(token)
 return token
}

// Tapering vapour ribbons move with the outer cells and the canopy,
// so an interrupted run or open card never advances it on its own.
function wingStreams(foil){
 const pts=[],indices=[],uv=[]
 for(const side of [-1,1]){
  const tip=wingSkin(.98*side,.94,-1)
  const first=pts.length/3
  for(let j=0;j<=20;j++){
   const f=j/20,edge=first+j*2
   for(const n of [-1,1]){
    pts.push(tip.x+side*(.62*f+.08*Math.sin(6*f))+n*(.062-.052*f),tip.y-.4*f*f,tip.z+4.4*f)
    uv.push((n+1)/2,f)
   }
   if(j)indices.push(edge-2,edge,edge-1,edge-1,edge,edge+1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 const vapor=texture((ctx,w,h)=>{
  const grad=ctx.createLinearGradient(0,h,0,0)
  grad.addColorStop(0,'#fff9caed');grad.addColorStop(.4,'#d2fcff88');grad.addColorStop(1,'#ffffff00')
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 },16,128,true)
 vapor.side=T.DoubleSide
 set(foil,new T.Mesh(geo,vapor),0,0,0)
}
