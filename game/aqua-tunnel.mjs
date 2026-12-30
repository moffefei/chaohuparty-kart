// The bore, the water outside it and the shoals follow the same road stations.
// Section dimensions below are in world metres, independent of lane width.
export function makeAquaTunnel({start,end}){
 const root=new T.Group(),roof=group(root),clock={value:0},cut={value:0},L=end-start
 let seed=527
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const point=(d,x,h)=>{
  const p=at(d,x/roadOffset(1),h)
  p.station=d;p.lateral=x
  return p
 }
 const sectionShader='attribute vec2 section; varying vec2 coord;'
 const clipShader='varying vec2 coord; uniform float cut;'

 function build(parent,mat){
  const positions=[],colors=[],section=[],trig=[],geo=new T.BufferGeometry()
  function vert(v,c){
   const i=positions.length/3
   positions.push(v.x,v.y,v.z)
   if(mat)section.push(v.station,v.lateral)
   if(typeof c==='number')c=new T.Color(c)
   colors.push(c.r,c.g,c.b)
   return i
  }
  function quad(a,b,c,d){trig.push(a,b,c,c,b,d)}
  function done(){
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   if(mat)geo.setAttribute('section',new T.Float32BufferAttribute(section,2))
   geo.setIndex(trig)
   const obj=new T.Mesh(geo,mat||new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
   parent.add(obj)
   return obj
  }
  return {vert,quad,done}
 }
 // Extrude a coloured transverse section along the spline.
 function run(shape,profile,segments=240){
  const n=profile.length
  for(let i=0;i<=segments;i++){
   const d=start+L*i/segments
   for(let j=0;j<n;j++){
    const [x,y,c]=profile[j],k=shape.vert(point(d,x,y),c)
    if(i&&j)shape.quad(k-n-1,k-n,k-1,k)
   }
  }
 }
 const ledges=build(root),arches=build(roof,new T.ShaderMaterial({
  uniforms:{cut},side:T.DoubleSide,vertexColors:true,
  vertexShader:sectionShader+`varying vec3 tint;
   void main(){coord=section;tint=color;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:clipShader+`varying vec3 tint;
   void main(){
    if(coord.x<cut)discard;
    gl_FragColor=vec4(tint,1.);
    #include <colorspace_fragment>
   }`
 }))
 for(const side of [-1,1]){
  const profile=[
   [10.34,-.12,0x073654],[10.42,.58,0x164268],[10.45,.6,0xffa225],
   [10.47,.78,0xffd96e],[10.49,.81,0x14385c],[10.51,1.3,0x366081],
   [10.52,1.34,0x83f6ff],[10.54,1.51,0xdfffff],[10.56,1.55,0x46778e],
   [11.58,1.55,0x224665],[11.86,-.42,0x092d4c]
  ]
  run(ledges,profile.map(([x,y,c])=>[side*x,y,c]))
  // Lower the bed clear of the lake at the ramp mouths too.
  for(let i=0;i<=240;i++){
   const d=start+L*i/240,y=Math.min(-.08,-.62-altitude(d))
   const k=ledges.vert(point(d,11.6*side,-.28),0x092d4c)
   ledges.vert(point(d,18*side,y-1.45),0x16698a)
   ledges.vert(point(d,24.2*side,y-1.76),0x0e5571)
   if(i){ledges.quad(k-3,k-2,k,k+1);ledges.quad(k-2,k-1,k+1,k+2)}
  }
  for(const d of [start,end]){
   const top=-.525-altitude(d)
   const a=ledges.vert(point(d,11.5*side,top),0x288faa)
   ledges.vert(point(d,24.2*side,top),0x288faa)
   ledges.vert(point(d,11.5*side,top-4),0x134664)
   ledges.vert(point(d,24.2*side,top-4),0x134664)
   ledges.quad(a,a+1,a+2,a+3)
  }
  for(let d=start+4;d<end;d+=7){
   const p=(s,h)=>ledges.vert(point(d+s,10.43*side,h),0xe6ffff)
   ledges.quad(p(-.77,.18),p(-.55,.5),p(.68,.18),p(.91,.5))
  }
 }
 ledges.done()
 // Half-ellipse and short uprights. Keep structural bands thin against the schools.
 const arc=[[11.42,1.49]]
 for(let i=0;i<=28;i++)arc.push([11.42*Math.cos(i*pi/28),3.65+7.11*Math.sin(i*pi/28)])
 arc.push([-11.42,1.49])
 function band(d,tone){
  for(let j=0;j<arc.length;j++){
   const [x,y]=arc[j],n=tone.length
   for(let i=0;i<n;i++){
    const [z,r,c]=tone[i]
    const k=arches.vert(point(d+z,x*r,1.48+(y-1.48)*r),c)
    if(i&&j)arches.quad(k-n-1,k-n,k-1,k)
   }
  }
 }
 const frames=Math.round(L/21)
 // Double-width viewing bays leave the marine reptiles in clear water.
 const windows=chaohuBays(start,L/frames)
 for(let j=1;j<frames;j++)if(!windows.some(w=>w.bay===j))band(start+j*L/frames,[
  [-.27,1.014,0x184765],[-.26,.977,0x092946],[-.1,.972,0x1d5272],
  [-.08,.971,0x70edff],[.055,.971,0xe0ffff],[.07,.973,0x1a405d],
  [.25,.98,0x0d3257],[.27,1.014,0x1a536f]
 ])
 for(const j of [6,24]){
  const [x,y]=arc[j]
  run(arches,[[x-.05,y-.04,0x467c97],[x,y-.055,0xd8fcff],[x+.05,y-.04,0x508a9d]])
 }
 const panel=exit=>texture((c,w,h)=>{
  c.fillStyle='#072844';c.fillRect(0,0,w,h)
  c.strokeStyle='#77fafd';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10)
  c.fillStyle='#f2ffff';c.textAlign='center';c.font='900 76px system-ui';c.fillText(exit?'湖底隧道出口':'中庙湖底隧道',w*.5,96)
  c.font='bold 28px system-ui';c.fillStyle='#95faff';c.fillText(exit?'C H A O H U    /    E X I T':'C H A O H U    /    L A K E    T U N N E L',w*.5,145)
  for(const j of [-1,1]){
   c.save();c.translate(w/2+j*348,87);c.scale(-j,1)
   c.fillStyle='#ffca48';c.beginPath();c.ellipse(6,0,44,22,0,0,TAU);c.fill()
   c.beginPath();c.moveTo(-24,0);c.lineTo(-63,-27);c.lineTo(-53,0);c.lineTo(-63,27);c.fill()
   c.fillStyle='#092949';c.beginPath();c.arc(27,-4,5,0,TAU);c.fill()
   c.restore()
  }
 },896,180)
 const portals=[]
 for(const d of [start,end]){
  const portal=group(roof)
  portals.push(portal)
  band(d,[
   [-1.6,1.23,0x657f94],[-1.64,1.20,0xf5ffff],[-1.64,1.12,0xc2dded],
   [-1.7,1.11,0x0677da],[-1.71,1.046,0x01326b],[-1.71,1.044,0x80faff],
   [-1.71,1.01,0xf6ffff],[-1.71,.96,0x163153],[1.71,.96,0x396485],[1.71,1.23,0x85bdd2]
  ])
  const gate=locate(group(portal),d)
  box(gate,paint(0x152d50,false),0,10.68,1.65,12.3,2.57,.56)
  mesh(gate,plane,panel(d===end),0,10.68,1.95,12.1,2.43,1)
  for(const sign of [-1,1]){
   box(gate,paint(0x718caa,false),sign*12.54,.91,0,3.28,2.7,3.54)
   for(let j=0;j<6;j++)box(gate,paint(j%2?0xffbd22:0x163049,false),sign*(11.34+j*.46),1,1.80,.46,1.74,.12).rotation.z=sign*.28
  }
  batch(portal)
 }
 arches.done()
 // A second opaque shell bounds the underwater volume. Its surface meets the
 // waterline progressively on each ramp, leaving clear skylights at the mouths.
 const water=build(roof,new T.ShaderMaterial({
  uniforms:{t:clock,cut},vertexColors:true,side:T.DoubleSide,
  vertexShader:sectionShader+`varying vec3 wp;varying vec3 tint;
    void main(){coord=section;wp=position;tint=color;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:clipShader+`varying vec3 wp;varying vec3 tint;uniform float t;
    void main(){
     float aperture=smoothstep(0.,11.,cut-coord.x);
     if(wp.y>-.47||abs(coord.y)<17.5*sqrt(aperture))discard;
     vec2 q=wp.xz+wp.y*vec2(.38,-.3);
     float k=sin(q.x*.82+sin(q.y*.79+t*.32)+t*.6)+sin(q.y*1.25+sin(q.x*.93-t*.53));
     float f=sin(q.x*.29-q.y*.48+t*.7)+cos(q.x*.46+q.y*.18-t*.51);
     float rip=pow(max(0.,1.-abs(k+.37*f)),3.);
     float shaft=pow(.5+.5*cos(q.x*.41-q.y*.22+t*.27+f*.15),7.);
     vec3 col=tint*(.93+.17*f)+vec3(.14,.27,.3)*(rip*.65+shaft*.48)*(.15+tint.g);
     col=mix(col,vec3(.023,.279,.385),smoothstep(36.,116.,length(wp-cameraPosition)));
     if(tint.b>1.1){
      float sheen=smoothstep(.015,.59,abs(normalize(wp-cameraPosition).y));
      col=mix(vec3(.142,.375,.52),vec3(.028,.21,.32),sheen);
      col+=.022*f+.058*rip;
      col=mix(col,vec3(.34,.61,.77),smoothstep(40.,390.,length(wp-cameraPosition)));
      if(cameraPosition.y<-.48)col=vec3(.075,.52,.65)+.15*f+.25*rip;
     }
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`
 }))
 run(water,[[-23,-4,0x05254e],[-23,4,0x035a80],[-21,14,0x0192b3],[-12,19,0x11bfd5],[-3,19.92,0x8ef9ec],[8,19.92,0x48d4e8],[21,14,0x038faf],[23,4,0x035e88],[23,-4,0x05254e]])
 // Fill the two crescent-shaped slivers between water and glass at
 // each end. No ray from a submerged driver should pop out into the sky.
 const surface=new T.Color(.2,.72,1.5)
 for(const side of [-1,1]){
  for(let i=0;i<=400;i++){
   const d=start+L*i/400,level=-.5-altitude(d)
   const v=clamp((level-3.65)/7.11,0,1),edge=Math.sqrt(1-v*v)*11.52
   const k=water.vert(point(d,edge*side,level),surface)
   water.vert(point(d,24.3*side,level),surface)
   // Continue the underside just outside the map cutout for high cameras.
   water.vert(point(d,73*side,level-.18),surface)
   water.vert(point(d,23.9*side,Math.min(-3,level-2.4)),0x0e5571)
   if(i){
    water.quad(k-4,k-3,k,k+1)
    water.quad(k-3,k-2,k+1,k+2)
    water.quad(k-3,k-1,k+1,k+3)
   }
  }
 }
 water.done()
 const glass=build(roof,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:clock,cut},
  vertexShader:sectionShader+`varying vec3 wp;
   void main(){coord=section;wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:clipShader+`varying vec3 wp;uniform float t;
   void main(){
    if(coord.x<cut)discard;
    vec3 normal=normalize(cross(dFdx(wp),dFdy(wp)));
    float edge=pow(1.-abs(dot(normal,normalize(cameraPosition-wp))),4.);
    float line=pow(max(0.,cos(dot(wp,vec3(.5,.84,.36))+t*.2)),65.);
    gl_FragColor=vec4(.26,.91,1.,.055+.23*edge+.075*line);
    #include <colorspace_fragment>
   }`
 }))
 run(glass,arc.map(([x,y])=>[x,y,white]))
 glass.done().material.forceSinglePass=true
 // Ribbon leaves on both banks, and clusters of rising air bubbles.
 const bed=build(roof),air=[],bases=[]
 for(let d=start+70;d<end-70;d+=5){
  for(const sign of [-1,1]){
   const x=sign*(12.5+rand()*5),h=1.8+rand()*4.3
   for(let i=0;i<7;i++){
    const tip=h*(.36+rand()*.7),lean=rand()*2-1,w=.12+rand()*.22
    for(let j=0;j<=6;j++){
     const t=j/6,y=tip*t-.9,u=d+lean*t*2+Math.sin(t*6+i)*.24
     const c=new T.Color(i%2?0x134258:0x052e54).lerp(new T.Color(i%2?0x53dec1:0x1dad9f),t*t)
     const k=bed.vert(point(u-w*(1-t),x,y),c)
     bed.vert(point(u+w*(1-t),x,y),c)
     if(j)bed.quad(k-2,k-1,k,k+1)
    }
   }
   for(let j=0;j<6;j++){
    const b=point(d+rand()*2,x,rand()*9)
    air.push(b.x,b.y,b.z);bases.push(altitude(d))
   }
  }
 }
 for(let d=start+70;d<end-70;d+=2.8){
  for(const sign of [-1,1]){
   const x=sign*(12.2+rand()*5.4),h=.8+rand()*2.25
   const stone=new T.Color([0x277780,0x245779,0x387776][Math.floor(rand()*3)])
   for(let j=0;j<=6;j++){
    const a=j*pi/3,u=Math.cos(a),v=Math.sin(a)
    const k=bed.vert(point(d+u*2.35,x+v*1.71,-2),0x0b3b56)
    bed.vert(point(d+u*1.27,x+v*.89,h*(.57+rand()*.27)-1),stone)
    bed.vert(point(d,x,h-1),stone)
    if(j){
     bed.quad(k-3,k-2,k,k+1);bed.quad(k-2,k-1,k+1,k+2)
    }
   }
  }
 }
 bed.done()
 const bubbles=new T.BufferGeometry()
 bubbles.setAttribute('position',new T.Float32BufferAttribute(air,3))
 bubbles.setAttribute('base',new T.Float32BufferAttribute(bases,1))
 roof.add(new T.Points(bubbles,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{t:clock},
  vertexShader:`uniform float t;attribute float base;void main(){
   vec3 p=position;
   p.y=base+mod(p.y-base+t*1.1,min(10.,-.6-base));
   p.x+=.21*sin(t+position.z);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   gl_PointSize=clamp((64.+42.*sin(position.y))/max(1.,gl_Position.w),1.,10.);
  }`,
  fragmentShader:`void main(){
   float r=length(gl_PointCoord-.5);if(r>.47)discard;
   gl_FragColor=vec4(.7,.99,1.,.16+.62*smoothstep(.26,.45,r));
  }`
 })))
 // One articulated, instanced carp mesh. Local X goes from forked tail to
 // snout. The body wave grows towards the tail while the head stays steady.
 const fishPos=[],fishTone=[],indices=[]
 function vertex(x,y,z,tone){
  fishPos.push(x,y,z);fishTone.push(tone);return fishTone.length-1
 }
 const profile=[[-.36,.037,.022],[-.25,.069,.045],[-.14,.114,.072],[0,.151,.101],[.14,.16,.105],[.27,.14,.093],[.38,.098,.068],[.46,.053,.035],[.5,.025,.017]]
 for(let i=0;i<profile.length;i++){
  const [x,ry,rz]=profile[i]
  for(let j=0;j<12;j++){
   const a=j*TAU/12,v=Math.sin(a)
   const k=vertex(x,ry*v,rz*Math.cos(a),.75-.54*v)
   const n=j===11?k-11:k+1
   if(i)indices.push(k-12,k,n,n-12,k-12,n)
  }
 }
 function fin(coords,c=0){
  const base=fishTone.length
  for(const [x,y,z] of coords)vertex(x,y,z,c)
  for(let j=2;j<coords.length;j++)indices.push(base,base+j-1,base+j)
 }
 for(const j of [-1,1]){
  fin([[-.30,.036*j,0],[-.54,.169*j,0],[-.478,.027*j,0],[-.39,0,0],[-.31,0,0]])
  fin([[.17,.022,.093*j],[.028,-.105,.162*j],[.088,-.115,.146*j],[.20,-.017,.09*j]],.23)
  for(const [r,k] of [[.038,2],[.026,3],[.009,4]]){
   const circle=[]
   for(let i=0;i<10;i++){
    const a=TAU*i/10,x=r*Math.cos(a)
    circle.push([.342+x-(k===4?.007:0),.025+r*Math.sin(a)+(k===4?.009:0),(.082-.28*x+.003*k)*j])
   }
   fin(circle,k)
  }
  fin([[.48,-.006,.036*j],[.415,-.019,.069*j],[.47,-.018,.044*j]],3)
 }
 fin([[-.18,.09,0],[-.11,.19,0],[.02,.219,0],[.13,.132,0]])
 fin([[-.19,-.075,0],[-.195,-.156,0],[-.054,-.112,0]])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(fishPos,3))
 geo.setAttribute('tone',new T.Float32BufferAttribute(fishTone,1))
 geo.setIndex(indices)
 const params=[],matrices=[],pivot=new T.Object3D()
 const palette=[0xff9d27,0xffda51,0xaee6f2,0x478bbc,0xff7445]
 function spawn(d,x,h,dir,len,swim,c,offset){
  pivot.position.copy(point(d,x,h))
  pivot.rotation.set(.04*Math.sin(d),yaw(d)+dir,.11*Math.sin(d),'YXZ')
  pivot.scale.setScalar(len);pivot.updateMatrix()
  matrices.push(pivot.matrix.clone())
  const rgb=new T.Color(c)
  params.push(rgb.r,rgb.g,rgb.b,swim,offset,len,d)
 }
 for(let d=start+117;d<end-111;d+=18){
  const dir=rand()<.5?1:-1,phase=rand()*38
  if(!windows.some(w=>Math.abs(d+3.5-w.center)<21))for(let j=0;j<5;j++){
   spawn(d+rand()*7,0,12.67+j*.67+rand()*.4,dir>0?0:pi,j===0?5.27:2.37+rand()*1.73,
    1, palette[(j+Math.floor(d/18))%5],phase-j*3.8)
  }
  for(const side of [-1,1]){
   const facing=rand()<.5?-1:1
   for(let j=0;j<5;j++){
    spawn(d+rand()*12,side*(17.7+rand()*2.4),4+j*1.16+rand(),pi*.5*facing,
     1.92+rand()*2.38,0,palette[(j+Math.floor(d/22))%5],rand()*6)
   }
  }
 }
 const fishMaterial=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{t:clock,cut},
  vertexShader:`uniform float t;attribute vec4 species;attribute vec3 school;uniform float cut;attribute float tone;
   varying vec3 tint;
   void main(){
    if(species.w>.5&&school.z<cut){gl_Position=vec4(2.,2.,2.,1.);return;}
    vec3 p=position;
    float wave=t*5.1+school.x;
    float tail=max(.0,.32-p.x);
    p.z+=sin(wave+p.x*6.)*.124*tail*tail;
    p.y+=.034*sin(wave*.31);
    p.x+=mix(2.25*sin(t*.52+school.x),mod(school.x+t*2.7,38.)-19.,species.w)/school.y;
    vec4 world=instanceMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*viewMatrix*world;
    tint=mix(species.rgb*tone,vec3(1.,.95,.81),smoothstep(.89,1.41,tone)*.73);
    tint*=.97+.095*sin(position.x*31.)*smoothstep(.3,1.,tone);
    tint+=.145*exp(-pow(abs(position.y-.055)*25.,2.));
    if(tone==.0)tint=mix(species.rgb,vec3(.04,.113,.219),.37);
    if(tone==2.||tone==4.)tint=vec3(1.);
    if(tone==3.)tint=vec3(.001,.009,.026);
    tint=mix(tint,vec3(.015,.237,.335),smoothstep(24.,110.,gl_Position.w));
   }`,
  fragmentShader:`varying vec3 tint;void main(){
   gl_FragColor=vec4(tint,1.);
   #include <colorspace_fragment>
  }`
 })
 // Small batches share the body buffers. Keep the schools just behind the
 // camera alive, and skip distant ones hidden by the blue haze.
 const schools=[]
 for(let i=0;i<matrices.length;i+=60){
  const n=Math.min(60,matrices.length-i),part=new T.BufferGeometry()
  part.setAttribute('position',geo.attributes.position)
  part.setAttribute('tone',geo.attributes.tone)
  part.setIndex(geo.index)
  const data=new T.InstancedInterleavedBuffer(new Float32Array(params.slice(i*7,(i+n)*7)),7)
  part.setAttribute('species',new T.InterleavedBufferAttribute(data,4,0))
  part.setAttribute('school',new T.InterleavedBufferAttribute(data,3,4))
  const school=new T.InstancedMesh(part,fishMaterial,n)
  for(let j=0;j<n;j++)school.setMatrixAt(j,matrices[i+j])
  school.frustumCulled=false
  schools.push({school,near:params[7*i+6]-168,far:params[7*(i+n)-1]+84})
  roof.add(school)
 }
 const reptiles=makeChaohusaurus(roof,start,end,clock,windows)
 function frame(s,time,open,ahead=s){
  // Clip the cover only up to the lead kart, keeping the side aquarium and
  // the distant tube. Restore every per-view value for the next viewport.
  cut.value=open?ahead+14:0
  portals[0].visible=cut.value<start
  portals[1].visible=cut.value<end
  for(let i=0;i<schools.length;i++){
   const {school,near,far}=schools[i]
   school.visible=s>near&&s<far
  }
  clock.value=reduce?0:time
  reptiles(s,cut.value)
 }
 return {root,frame}
}
