// Blend the last strip of clouds into the beginning, preserving orientation.
export const skySampling=`vec4 sampleSky(sampler2D tex,vec2 uv){
 float u=fract(uv.x);
 vec2 a=vec2(.145+.85*u,uv.y);
 // Take derivatives before wrapping so the seam keeps the same mip level.
 vec2 dx=dFdx(uv),dy=dFdy(uv);
 return mix(textureGrad(tex,a,dx,dy),textureGrad(tex,a-vec2(.85,0.),dx,dy),smoothstep(.84,1.,u));
}
`
let shadePlane
// A world-space water surface. Sample the same panorama as the sky, including
// its horizontal wrap. Wave phase stays attached to the lake as the car turns.
export function lakeMaterial(){
 return new T.ShaderMaterial({
  uniforms:{shadowSpan:{value:new T.Vector4()},bridgeImage:{value:null},mirrorMix:{value:0},waveTime:{value:0},waterHue:{value:new T.Color(.035,.5,.61)},
   horizonHue:{value:new T.Color(.58,.81,.92)},skyMap:{value:skyTex},horizonSun},
  vertexShader:`varying vec3 P;varying vec4 projected;void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projected=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
  fragmentShader:skySampling+`varying vec3 P;varying vec4 projected;
   uniform sampler2D skyMap,bridgeImage;
   uniform float mirrorMix;
   uniform vec4 shadowSpan,horizonSun;
   uniform float waveTime;
   uniform vec3 waterHue,horizonHue;
   void main(){
    vec3 view=P-cameraPosition;
    vec2 ray=normalize(view.xz);
    float d=length(view),t=waveTime;
    vec2 q=P.xz;
    vec2 drift=sin(q.yx*vec2(.137,.086)+q*vec2(-.09,.16)+vec2(.28,-.35)*t);
    q+=drift*1.33+.5*sin(drift.yx*3.2);
    float swell=sin(.47*q.x+.31*q.y+t*.85)+.55*sin(q.y*.96-.31*q.x-t*.93);
    float chop=sin(dot(q,vec2(.21,-.57))+t*.9)+cos(q.x*.58+q.y*.13-t*.5);
    float ripples=sin(q.x*2.7+q.y*4.5+chop*2.+swell+t*1.35)*.6+
      sin(q.y*6.4-q.x*1.1+swell*1.7-t*1.78)*.4;
    float detail=1.-smoothstep(.12,1.2,length(fwidth(q)));
    float wave=.26*swell+.15*chop+ripples*detail;
    float incidence=clamp(-view.y/d,0.,1.);
    float u=atan(ray.x,ray.y)/6.2831853;
    vec2 coord=vec2(.22-2.*u+.009*wave,.29+.43*incidence+.036*wave);
    vec3 sky=pow(sampleSky(skyMap,coord).rgb,vec3(.45455));
    float fresnel=.18+.46*pow(1.-incidence,4.);
    vec3 deep=mix(waterHue,vec3(.04,.33,.42),.24);
    vec3 col=mix(deep,sky,fresnel);
    col+=vec3(.029,.049,.055)*wave;
    float light=pow(max(dot(ray,normalize(vec2(-37.,28.))),0.),7.);
    float glint=smoothstep(.91,1.32,ripples+.19*swell+.15*chop);
    col+=vec3(1.,.93,.72)*(.14+light*.56)*glint*detail;
    col=mix(col,horizonHue,smoothstep(38.,390.,d)*.84);
    if(horizonSun.z>0.){
     float across=length(ray-horizonSun.xy);
     float streak=exp(-across*across*93.);
     vec3 reflection=mix(vec3(.96,.49,.5),vec3(.95,.25,.33),horizonSun.w);
     vec3 dusk=mix(vec3(.21,.27,.55),reflection,.42*fresnel+.39*smoothstep(40.,350.,d));
     dusk+=vec3(.92,.53,.16)*exp(-across*3.)*(.59+.21*wave);
     dusk+=vec3(1.,.87,.37)*streak*smoothstep(-.2,.63,wave);
     col=mix(col,dusk+.04*wave,horizonSun.z*.84);
    }
    if(mirrorMix>.0){
     // Project a soft shadow from the span onto the ripples.
     vec2 ab=shadowSpan.zw-shadowSpan.xy;
     vec2 ap=P.xz-shadowSpan.xy-vec2(3.,-2.);
     float len2=dot(ab,ab);
     float dist=length(ap-ab*clamp(dot(ap,ab)/max(1.,len2),0.,1.));
     col*=1.-.55*mirrorMix*step(1.,len2)*(1.-smoothstep(10.,18.,dist+.7*wave));
     vec2 uv=projected.xy/projected.w*.5+.5;
     vec4 span=texture2D(bridgeImage,uv+vec2(.003*wave,.008*wave+.005*chop));
     col=mix(col,pow(span.rgb,vec3(.455))*.79,span.a*mirrorMix);
    }
    gl_FragColor=vec4(col,1.);
   }`
 })
}

// Terrain uses a fixed Cartesian grid, not strips extruded across hairpins.
// Each land vertex belongs to a single cell even where two sections approach.
export function raiseTerrain(){
 const {step,runs}=map.grid,excavated=tunnelExcavation()
 const lookup=new Map(),pos=[],col=[],faces=[],crops=[]
 const key=(x,z)=>x+z*8192
 const turf=new T.Color(0x8ca954),pine=new T.Color(0x347263),cliff=new T.Color(0x728775)
 for(const [z,x,packed,cover] of runs){
  const samples=atob(packed),farms=atob(cover)
  for(let i=0;i<samples.length;i++){
   const u=x+i*step,y=samples.charCodeAt(i)*.5-3
   if(excavated(u,z))continue
   crops.push(farms.charCodeAt(i)/255)
   lookup.set(key(u,z),pos.length/3);pos.push(u,y,z)
   const paint=turf.clone().lerp(pine,clamp((y-1)/10,0,1)).lerp(cliff,clamp((y-26)/52,0,1))
   paint.multiplyScalar(.85+.09*Math.sin(u*.15+z*.6)+.08*Math.sin(u*.019-z*.035))
   col.push(paint.r,paint.g,paint.b)
  }
 }
 for(const [k,i] of lookup){
  const a=lookup.get(k+step),b=lookup.get(k+step*8192),c=lookup.get(k+step*8193)
  if(a!=null&&b!=null)faces.push(i,b,a)
  if(c!=null&&a!=null&&b!=null)faces.push(a,b,c)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(col,3))
 shape.setAttribute('cropland',new T.Float32BufferAttribute(crops,1))
 shape.setIndex(faces);shape.computeVertexNormals()
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Keep distant land in the same blue haze as the lake and its skyline.
 mat.onBeforeCompile=shader=>{
  const inputs='varying float field; varying vec2 groundXZ;\n'
  shader.vertexShader=inputs+'attribute float cropland;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    groundXZ=position.xz;
    field=cropland;`)
  shader.fragmentShader=inputs+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 uv=mat2(.92,.392,-.392,.92)*groundXZ;
    vec2 plot=uv/vec2(33.,21.);
    float r=fract(sin(dot(floor(plot),vec2(42.132,53.12)))*289.36);
    float bank=smoothstep(.017,.043,min(fract(plot.x),fract(plot.y)));
    vec3 grain=mix(vec3(.16,.31,.055),vec3(.56,.48,.092),r);
    grain*=.94+.06*cos(uv.x*3.);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.24,.069),grain,bank),smoothstep(.1,.68,field));
  `).replace('#include <fog_fragment>',`
    gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,vec3(.45,.68,.77),.63),smoothstep(42.,340.,vFogDepth)*.98);
  `)
 }
 world.add(new T.Mesh(shape,mat))
}

// Lay continuous abutments and revetments between the level lake and deck.
// Also make a matching shadow receiver; a flat plane would slice through grades.
export function roadworks(steps){
 const xyz=[],cols=[],courses=[],shadowVertices=[],marks=[0],shadeMarks=[0],tone=new T.Color()
 function quad(a,b,c,d,color){
  tone.setHex(color)
  for(const p of [a,b,c,b,d,c]){
   xyz.push(p.x,p.y,p.z);cols.push(tone.r,tone.g,tone.b)
   courses.push(color===0xa7a597?p.course:-1)
  }
 }
 function profile(d){
  const p=at(d),q=at(d,1).sub(p).multiplyScalar(1/roadOffset(1))
  // The subway is below the lakeside path. Keep its embankment at
  // street level, spanning the aperture cut into the lake mesh.
  const feature=courseFeature(d)
  const pt=(x,y)=>V(p.x+q.x*x,y,p.z+q.z*x)
  const h=feature===parkRun||feature===metroRun?baseAltitude(d):p.y
  const width=shoreline(d)+7*featureMix(metroRun,d,22),edge=width+2.6+h*.68
  const ledge=roadOffset(kerb)
  const wall=[pt(ledge-.18,h-.06),pt(width-.36,h-.06),pt(width,h-.17),pt(width+.24,h-.58),
   pt(edge-.65,-.23),pt(edge,-.478),pt(edge+.59,-.66)]
  const bank=[pt(-ledge+.18,h-.06),pt(-15.7,h-.06),pt(-16,h-.041),pt(-18.45,h-.041),
   pt(-18.72,h-.06),pt(-31,h-.06),pt(-39,h-.56),pt(-42,-1)]
  const under=[pt(-11.22,h-.025),pt(-11.22,h-.57),pt(-8.66,h-.77),pt(-8.66,h-1.49),
   pt(8.66,h-1.49),pt(8.66,h-.77),pt(11.22,h-.57),pt(11.22,h-.025)]
  wall[3].course=wall[4].course=d
  return {wall,bank,under,pt,h:p.y,floor:h}
 }
 function band(a,b,colors){
  for(let j=0;j<colors.length;j++)quad(a[j],b[j],a[j+1],b[j+1],colors[j])
 }
 let a=profile(0),last=inBridge(-1)
 for(let i=1;i<=steps;i++){
  const d=i*length/steps,b=profile(d),span=crossing(d-1)
  if(span){
   band(a.under,b.under,[0xeee5cf,0x9baabb,0x8495a9,0x687585,0x8495a9,0x9baabb,0xeee5cf])
   // End the deck below the asphalt. Leave the road markings continuous.
   quad(a.under[0],b.under[0],a.under[7],b.under[7],0xacb9c5)
  }else if(courseFeature(d-1)!==lakeRun){
   const cycle=d<1020||d>12030
   const grass=0x94c94c
   if(courseFeature(d-1)===parkRun){
    // The trestles carry the road deck. The park stays at natural grade.
    quad(a.pt(-10.6,a.floor-.12),b.pt(-10.6,b.floor-.12),a.pt(10.6,a.floor-.12),b.pt(10.6,b.floor-.12),grass)
   }
   band(a.bank,b.bank,[grass,cycle?0xf6e5c9:grass,cycle?0xbc6950:grass,cycle?0xf6e5c9:grass,grass,0x8da856,0x748953])
   band(a.wall,b.wall,[0x96cd58,0xe6d6b0,0x9f9179,0xa7a597,0xddcf9f,0x6fb8b1])
  }
  if(!!span!==last){
   quad(a.pt(-42,-1),a.pt(-42,a.h-.06),a.pt(shoreline(d)+2.6+a.h*.68,-1),a.pt(shoreline(d),a.h-.06),0x999989)
   last=!!span
  }
  const l=span?-10.5:-17,r=span?10.5:14.2
  const tl=a.pt(l,a.h+.035),tr=a.pt(r,a.h+.035),bl=b.pt(l,b.h+.035),br=b.pt(r,b.h+.035)
  for(const p of [tl,bl,tr,bl,br,tr])shadowVertices.push(p.x,p.y,p.z)
  marks.push(xyz.length/3);shadeMarks.push(shadowVertices.length/3)
  a=b
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 g.setAttribute('course',new T.Float32BufferAttribute(courses,1))
 const banks=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 tintGrass(banks)
 const season=banks.onBeforeCompile
 banks.onBeforeCompile=shader=>{
  season(shader)
  const vars='varying vec3 vergeP; varying float wallFace;\n'
  shader.vertexShader=vars+'attribute float course;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vergeP=position;
    wallFace=course;
  `)
  shader.fragmentShader=vars+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=vergeP.xz;
    float depth=length(cameraPosition-vergeP);
    float detail=1.-smoothstep(18.,115.,depth);
    float grain=sin(.7*p.x+sin(.92*p.y))*.043+cos(.9*p.y-p.x)*.026;
    float fine=fract(52.982*fract(dot(p,vec2(.067,.0058))*38.));
    diffuseColor.rgb*=1.+detail*(grain+.15*(fine-.5));
    if(wallFace>=0.){
     // Revetment blocks on the inclined lake side, with a darker wet toe.
     float row=vergeP.y*1.8;
     vec2 uv=vec2(wallFace*.74+.5*floor(row),row);
     vec2 joint=abs(fract(uv)-.5);
     float inset=1.-smoothstep(.44,.5,max(joint.x,joint.y));
     float stone=fract(sin(dot(floor(uv),vec2(16.26,74.13)))*191.32);
     diffuseColor.rgb*=mix(.68,1.+(inset-1.)*.4+(stone-.5)*.35,detail);
     diffuseColor.rgb*=.47+.53*smoothstep(-.29,1.4,vergeP.y);
    }
  `)
 }
 const land=new T.Mesh(g,banks)
 world.add(land);roadWindow(land,marks)
 const ground=new T.BufferGeometry()
 ground.setAttribute('position',new T.Float32BufferAttribute(shadowVertices,3))
 shadePlane=new T.Mesh(ground,new T.ShadowMaterial({color:0x0a2148,opacity:.41,depthWrite:false,side:T.DoubleSide}))
 shadePlane.receiveShadow=true;world.add(shadePlane);roadWindow(shadePlane,shadeMarks)
}
export function buildRiverSpans(){
 for(const span of map.spans){
  const p=group(world)
  buildCrossing(p,span)
  for(let j of [-.79,.79]){
   const g=locate(group(p),span.d+j*span.half)
   const h=g.position.y+1
   box(g,0xb5bccc,0,-1.54,0,19.2,.78,2.45)
   for(const s of [-1,1]){
    cylinder(g,0xc5c9ca,s*6,-h/2,0,.93,h)
    box(g,0x8297a5,s*6,-h+.85,0,3.1,1.48,4.24)
   }
  }
  for(let j=-span.half;j<=span.half;j+=4){
   const g=locate(group(p),span.d+j)
   for(const side of [-1,1]){
    const x=side*10.87
    box(g,0x95aaba,x,.19,0,.44,.45,4.25)
    for(const level of [.63,1.02])box(g,level===.63?0x597688:white,x,level,0,.145,.117,4.27)
    for(const z of [-1,1])box(g,0xd8e0df,x,.67,z,.128,.78,.14)
    box(g,orange,x,1.08,0,.2,.086,.38)
   }
  }
  batch(p);p.visible=false;sights.push({p,d:span.d,span})
 }
}

// Two concentric silhouettes use the actual view over 1.55–7.6 km and
// 7.6–36 km. Interpolate in both heading and lap distance, including the seam.
const distantRidges=[]
export function createSkyline(){
 for(const [i,packed] of map.ridges.entries()){
  const bytes=atob(packed),positions=[],colors=[],faces=[]
  const foot=new T.Color(i?0xd6e7ef:0x98c5ce),top=new T.Color(i?0xaccbdf:0x739eaf)
  for(let j=0;j<192;j++){
   const a=TAU*j/192,r=i?452:435,n=j*2,k=(n+2)%384
   for(const y of [-2,6])positions.push(r*Math.sin(a),y,r*Math.cos(a))
   colors.push(foot.r,foot.g,foot.b,top.r,top.g,top.b)
   faces.push(n,k,k+1,n,k+1,n+1)
  }
  const geo=new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(positions,3)
  pos.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces)
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
  const obj=new T.Mesh(geo,mat);obj.frustumCulled=false;sky.add(obj)
  distantRidges.push({bytes,pos,obj})
 }
}
function skylineFrame(s){
 const f=wrap(s)/length*192,k=Math.floor(f),u=f-k
 for(const [i,{bytes,pos,obj}] of distantRidges.entries()){
  const angle=j=>bytes.charCodeAt(k*192+j)*(1-u)+bytes.charCodeAt((k+1)%192*192+j)*u
  for(let j=0;j<192;j++){
   const slope=(angle((j+191)%192)+angle((j+1)%192)+2*angle(j))*.25
   pos.setY(j*2+1,(i?5.8:1.1)+Math.pow(slope,.77)*(i?1.15:.77)+Math.sin(j*TAU*34/192)*.55)
  }
  obj.position.y=-camera.position.y-.42
  obj.material.color.copy(sky.children[0].material.color)
  obj.material.color.lerp(duskFloor,horizonSun.value.z*.84)
  pos.needsUpdate=true
 }
}

// These non-indexed strips are ordered by station. Keep two draw ranges
// sharing the attributes so the visible window can straddle the finish.
const courseLayers=[]
export function roadWindow(mesh,marks){
 const replica=new T.BufferGeometry()
 for(const [key,attr] of Object.entries(mesh.geometry.attributes))replica.setAttribute(key,attr)
 const other=new T.Mesh(replica,mesh.material)
 other.userData.wrapCopy=true
 other.receiveShadow=mesh.receiveShadow;other.visible=false;world.add(other)
 courseLayers.push({mesh,other,marks})
}
export function renderCourse(s,mirror=true){
 skylineFrame(s)
 if(mirror)reflectSpan(s)
 else waterLight.mirrorMix.value=0
 const middle=wrap(s)
 for(const {mesh,other,marks} of courseLayers){
  const steps=marks.length-1,rate=steps/length,radius=mesh===shadePlane?95:475
  const lo=Math.floor((middle-radius)*rate),hi=Math.ceil((middle+radius)*rate)
  function range(obj,a,b){
   obj.geometry.setDrawRange(marks[a],marks[b]-marks[a]);obj.visible=b>a
  }
  range(mesh,Math.max(0,lo),Math.min(steps,hi))
  if(lo<0)range(other,steps+lo,steps)
  else if(hi>steps)range(other,0,hi-steps)
  else other.visible=false
 }
}

// Reflect only the approaching static span, reusing its instanced data.
// Mirroring the geometry about y=-.48 keeps the projection identical to the
// main camera's. The lake shader distorts this small transparent buffer.
let riverMirror
function reflectSpan(s){
 waterLight.mirrorMix.value=0
 const entry=sights.find(a=>(a.span||a.islet)&&Math.abs(a.d-s)<(a.span?.half??42)+118)
 if(!entry)return
 if(!riverMirror){
  const target=new T.WebGLRenderTarget(384,224)
  const stage=new T.Scene(),root=group(stage,0,-.96)
  root.scale.y=-1
  riverMirror={stage,root,target,cache:new Map(),bg:new T.Color()}
  waterLight.bridgeImage.value=target.texture
 }
 const {stage,root,target,cache,bg}=riverMirror
 const axis=waterLight.shadowSpan.value
 if(entry.span){
  const {d,half}=entry.span,a=at(d-half),b=at(d+half)
  axis.set(a.x,a.z,b.x,b.z)
 }else axis.set(0,0,0,0)
 if(!cache.has(entry)){
  const duplicate=group(root)
  for(const src of entry.p.children){
   if(src.material.map)continue
   const shape=src.clone()
   shape.castShadow=false
   shape.material=new T.MeshBasicMaterial({
    color:src.material.color,vertexColors:src.material.vertexColors,side:T.DoubleSide,
    clippingPlanes:[new T.Plane(V(0,-1,0),-.48)]
   })
   duplicate.add(shape)
  }
  cache.set(entry,duplicate)
 }
 for(const [key,item] of cache)item.visible=key===entry
 const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
 renderer.getClearColor(bg)
 renderer.setRenderTarget(target);renderer.setClearColor(0,0)
 // Submerged island and pier triangles must never reflect above the surface.
 const clip=renderer.localClippingEnabled
 renderer.localClippingEnabled=true
 renderer.render(stage,camera)
 renderer.localClippingEnabled=clip
 renderer.setRenderTarget(previous);renderer.setClearColor(bg,alpha)
 waterLight.mirrorMix.value=.54*shoreEase(((entry.span?.half??42)+118-Math.abs(entry.d-s))/66)
}
