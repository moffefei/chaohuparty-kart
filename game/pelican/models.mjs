const geometryBank=new Map(), palette=new Map()
const unitBox=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,12,8)
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.79})
const upVector=new T.Vector3(0,1,0)
function shape(key,make){
 if(!geometryBank.has(key))geometryBank.set(key,make())
 return geometryBank.get(key)
}
function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 g.position.set(x,y,z)
 parent.add(g)
 return g
}
function mesh(parent,geometry,color,x=0,y=0,z=0){
 if(!color?.isMaterial&&!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.72}))
 const m=new T.Mesh(geometry,color?.isMaterial?color:palette.get(color))
 m.position.set(x,y,z)
 parent.add(m)
 return m
}
function box(parent,color,x,y,z,w,h,d){
 const m=mesh(parent,unitBox,color,x,y,z)
 m.scale.set(w,h,d)
 return m
}
function orb(parent,color,x,y,z,rx,ry,rz){
 const m=mesh(parent,sphere,color,x,y,z)
 m.scale.set(rx,ry,rz)
 return m
}
function cyl(parent,color,x,y,z,top,bottom,h,n=16){
 const geom=shape('c'+[top,bottom,n],()=>new T.CylinderGeometry(top,bottom,1,n))
 const m=mesh(parent,geom,color,x,y,z)
 m.scale.y=h
 return m
}
function bar(parent,color,a,b,radius){
 const ab=new T.Vector3(...b).sub(new T.Vector3(...a))
 const m=cyl(parent,color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,radius,radius,ab.length(),8)
 m.quaternion.setFromUnitVectors(upVector,ab.normalize())
 return m
}
function ring(parent,color,x,y,z,r,tube){
 return mesh(parent,shape('r'+[r,tube],()=>new T.TorusGeometry(r,tube,8,36)),color,x,y,z)
}

// Bake static dioramas in their parent's local space. Indexed meshes keep
// smooth normals and don't need one draw per petal or roof tile.
function batch(parent){
 const parts=[]
 let total=0,orderCount=0
 parent.updateWorldMatrix(true,true)
 parent.traverse(m=>{
  if(!m.isMesh)return
  parts.push(m)
  const count=m.geometry.attributes.position.count
  total+=count
  orderCount+=m.geometry.index?.count??count
 })
 if(!parts.length)return
 const v=new Float32Array(total*3),n=new Float32Array(total*3),c=new Float32Array(total*3)
 const ix=total>65535?new Uint32Array(orderCount):new Uint16Array(orderCount)
 const inverse=parent.matrixWorld.clone().invert(),local=new T.Matrix4(),normal=new T.Matrix3(),a=new T.Vector3()
 let base=0,cursor=0
 for(const m of parts){
  local.multiplyMatrices(inverse,m.matrixWorld)
  normal.getNormalMatrix(local)
  const g=m.geometry
  if(!g.attributes.normal)g.computeVertexNormals()
  const {position,normal:norm,color}=g.attributes
  for(let i=0;i<position.count;i++){
   const j=3*(base+i)
   a.fromBufferAttribute(position,i).applyMatrix4(local).toArray(v,j)
   a.fromBufferAttribute(norm,i).applyNormalMatrix(normal).toArray(n,j)
   if(color)a.fromBufferAttribute(color,i).toArray(c,j)
   else m.material.color.toArray(c,j)
  }
  const reverse=local.determinant()<0
  const indices=g.index?.array
  const last=indices?.length??position.count
  for(let j=0;j<last;j+=3){
   ix[cursor++]=base+(indices?indices[j]:j)
   ix[cursor++]=base+(indices?indices[j+(reverse?2:1)]:j+(reverse?2:1))
   ix[cursor++]=base+(indices?indices[j+(reverse?1:2)]:j+(reverse?1:2))
  }
  base+=position.count
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(v,3))
 g.setAttribute('normal',new T.BufferAttribute(n,3))
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.setIndex(new T.BufferAttribute(ix,1))
 parent.clear()
 return mesh(parent,g,paint)
}

function sign(parent,text,x,y,z,w,h,bg,fg){
 const image=document.createElement('canvas')
 image.width=640;image.height=Math.ceil(640*h/w)
 const ctx=image.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,640,image.height)
 ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(9,9,622,image.height-18)
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='900 '+Math.floor(image.height*.63)+'px system-ui,"PingFang SC",sans-serif'
 ctx.fillStyle=fg;ctx.fillText(text,320,image.height*.51,588)
 const map=new T.CanvasTexture(image)
 map.colorSpace=T.SRGBColorSpace
 return mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
}
function clearScene(scene){
 const geometries=new Set(),materials=new Set()
 scene.traverse(m=>{
  if(m.isInstancedMesh)m.dispose()
  if(m.geometry)geometries.add(m.geometry)
  if(m.material)materials.add(m.material)
  m.shadow?.dispose()
 })
 for(const g of geometries)g.dispose()
 for(const mat of materials){mat.map?.dispose();mat.dispose()}
 scene.clear()
 geometryBank.clear()
 palette.clear()
}

function slab(parent,color,x,top,z,w,h,d,r=.48){
 const s=new T.Shape(),l=-w/2,b=-d/2
 s.moveTo(l+r,b)
 s.lineTo(-l-r,b);s.quadraticCurveTo(-l,b,-l,b+r)
 s.lineTo(-l,-b-r);s.quadraticCurveTo(-l,-b,-l-r,-b)
 s.lineTo(l+r,-b);s.quadraticCurveTo(l,-b,l,-b-r)
 s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b)
 const geo=new T.ExtrudeGeometry(s,{depth:h-.1,bevelEnabled:true,bevelSize:.055,bevelThickness:.05,bevelSegments:2,curveSegments:4})
 const o=mesh(parent,geo,color,x,top-h+.05,z)
 o.rotation.x=-Math.PI/2
 return o
}
function feather(parent){
 const g=group(parent)
 const shape=new T.Shape()
 shape.moveTo(0,-.46)
 for(const [x,y] of [[-.2,-.357],[-.3,-.097],[-.12,-.016],[-.304,-.02],[-.29,.24],[-.098,.31],[-.26,.31],[-.165,.53],[.063,.736],[.22,.42],[.272,.12],[.108,.03],[.265,.037],[.22,-.176],[.09,-.19],[.19,-.23],[.115,-.359],[0,-.46]]){
  shape.lineTo(x,y)
 }
 mesh(g,new T.ExtrudeGeometry(shape,{depth:.072,bevelSize:.017,bevelThickness:.022,bevelSegments:1}),0xffab08,0,0,-.036)
 bar(g,0xffef81,[0,-.72,.059],[.035,.53,.059],.037)
 g.rotation.z=-.55
 batch(g)
 return g
}
