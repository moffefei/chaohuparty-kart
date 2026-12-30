// A stylised Chaohusaurus. The long, tapering tail accounts for about half
// the animal. The eyes, head and overall scale are enlarged for the race.
// A single indexed surface buffer holds the body, four paddles and face.
function chaohuSkin(){
 const positions=[],parts=[],tints=[],triangles=[]
 const ring=(n,i,point)=>{
  for(let j=0;j<n;j++){
   const k=parts.length,next=j+1===n?k+1-n:k+1
   const [x,y,z,part,tint]=point(Math.cos(TAU*j/n),Math.sin(TAU*j/n))
   positions.push(x,y,z);parts.push(part);tints.push(tint.r,tint.g,tint.b)
   if(i)triangles.push(k-n,next,next-n,k-n,k,next)
  }
 }
 // Tail tip to snout. Each station specifies height of the spine and
 // vertical and transverse radii. A low caudal crest follows the downbend.
 const outline=[
  [-10,-.92,.01,.01],[-9.61,-.58,.22,.051],[-8.5,-.16,.45,.096],
  [-7.4,.09,.59,.143],[-6.3,.13,.56,.18],[-4.6,.14,.51,.26],
  [-2.4,.13,.7,.43],[-.6,.03,.91,.59],[.96,-.04,1.21,.85],
  [2.6,-.07,1.43,1.03],[4.17,.02,1.38,1.06],[5.2,.2,1.08,.87],
  [5.86,.3,.84,.69],[6.48,.36,.89,.78],[7.09,.37,.99,.89],
  [7.51,.31,.9,.82],[8.04,.21,.59,.52],[8.6,.17,.39,.36],
  [9.65,.19,.22,.21],[9.94,.23,.15,.13],[10,.24,.01,.01]
 ]
 const pale=new T.Color(0xfff0c3),ocean=new T.Color(0x0676ad),night=new T.Color(0x10265a)
 const radii=new T.CatmullRomCurve3(outline.map(([x,y,r])=>V(x,y,r)),false,'catmullrom')
 const widths=new T.CatmullRomCurve3(outline.map(([x,y,r,w])=>V(x,y,w)),false,'catmullrom')
 for(let i=0;i<=80;i++){
  const p=radii.getPoint(i/80),w=widths.getPoint(i/80).z
  ring(24,i,(c,s)=>[p.x,p.y+p.z*s,w*c,1,ocean.clone().lerp(night,Math.max(0,s))])
 }
 for(const side of [-1,1]){
  // Distinct elbows, gently swept blades and rounded tips. Smaller pelvic pair.
  for(const front of [true,false]){
   const scale=front?1:.67
   const base=front?5.04:.05
   const blade=[[0,.35,.22],[.19,.39,.237],[.35,.35,.164],[.5,.52,.16],
    [.64,.59,.145],[.77,.51,.122],[.88,.353,.09],[.97,.183,.059],[1,.004,.005]]
   blade.forEach(([u,r,h],i)=>{
    const a=.54+.59*u
    ring(14,i,(c,s)=>[
     base+scale*(-1.87*u*u-.19*u+r*c),
     -.29+scale*(-1.72*u+h*s*Math.cos(a)+r*c*.22),
     side*((front?.67:.44)+scale*(2.11*u-.47*u*u+h*s*Math.sin(a)+r*c*.32)),front?2:3,
     night.clone().lerp(ocean,clamp(.26+c*.46+u*.38,0,1)).lerp(pale,Math.max(0,(u-.86)*6.8))
    ])
   })
  }
  function oval(x,y,z,a,b,d,col){
   const pigment=new T.Color(col)
   for(let i=0;i<=8;i++){
    const angle=pi*i/8
    ring(18,i,(c,s)=>[x+c*a*Math.sin(angle),y+s*b*Math.sin(angle),side*(z+d*Math.cos(angle)),0,pigment])
   }
  }
  oval(7.22,.48,.775,.495,.491,.193,0x081745)
  oval(7.23,.48,.827,.427,.421,.178,0xffb62d)
  oval(7.25,.506,.888,.339,.34,.15,0x041131)
  oval(7.373,.638,1.012,.091,.091,.031,0xf9ffff)
  oval(8.306,.392,.367,.116,.061,.056,0x031732)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 mesh.setAttribute('part',new T.Float32BufferAttribute(parts,1))
 mesh.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 mesh.setIndex(triangles);mesh.computeVertexNormals()
 return mesh
}

function chaohuWaterLight(clock){
 return new T.ShaderMaterial({
  uniforms:{t:clock},side:T.DoubleSide,vertexColors:true,
  vertexShader:`
   uniform float t;
   attribute float part;
   varying vec3 tint,skin;
   varying float shell;
   void main(){
    vec3 p=position;
    float size=length(modelMatrix[0].xyz);
    float beat=t*(3.46-size)+size*22.;
    // A travelling lateral wave starts behind the skull. The flippers
    // oscillate around their shoulder and hip, sharing the torso movement.
    float limb=part>1.5?(part<2.5?5.04:.05):p.x;
    float u=clamp((6.25-limb)/16.25,0.,1.);
    float phase=beat-8.*u;
    if(part>1.5){
     float reach=max(0.,abs(p.z)-(part<2.5?.67:.44));
     p.y+=.25*reach*sin(phase+sign(p.z)*.52);
     p.x+=.115*reach*cos(phase);
    }
    p.z+=sin(phase)*(.11+1.69*u*u);
    p.x+=.97*u*u+.18*u*u*cos(phase*2.);
    p.y+=.2*u*sin(phase-.8);
    vec4 world=modelMatrix*vec4(p,1.);
    vec3 n=normalize(mat3(modelMatrix)*normal);
    vec3 eye=normalize(cameraPosition-world.xyz);
    vec3 light=normalize(vec3(-.44,.86,.22));
    float rim=pow(max(0.,1.-abs(dot(n,eye))),3.);
    tint=color*(.89+.44*dot(n,light))+.078*rim*vec3(.4,.9,1.);
    if(part<.5)tint=color;
    skin=position;shell=part;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:`
   uniform float t;
   varying vec3 tint,skin;
   varying float shell;
   void main(){
    vec3 rgb=tint;
    if(shell>.5&&shell<1.5){
     float x=skin.x,y=skin.y;
     float back=smoothstep(-9.7,-6.,x)*(1.-smoothstep(4.7,6.35,x));
     float belt=.17+.23*smoothstep(4.,6.8,x);
     float belly= -.6+.48*smoothstep(4.,6.,x)+.26*smoothstep(7.,10.,x);
     float scale=smoothstep(-8.,.7,x);
     belly+=.38*(1.-scale);
     float ray=.5+.5*cos(x*3.86+1.45*y-.55*sin(x*1.41));
     rgb=mix(rgb,vec3(.005,.029,.14),back*smoothstep(.21,.76,y+ray*.67)*.79);
     rgb=mix(rgb,vec3(.08,.82,.74),back*(1.-smoothstep(.04,.29,abs(y-belt+.06*sin(x*2.5)))));
     float dotRow=length(vec2(.35*sin(x*1.65),y+.115+.025*sin(x*3.)));
     rgb=mix(rgb,vec3(1.,.595,.085),back*(1.-smoothstep(.093,.155,dotRow)));
     float edge=belly+.066*sin(x*1.32)*back-.98*(1.-smoothstep(-10.,-8.,x));
     vec3 white=mix(vec3(.43,.65,.76),vec3(1.,.95,.75),smoothstep(-1.45,-.35,y));
     rgb=mix(rgb,white,1.-smoothstep(edge-.08,edge+.015,y));
     float lip=-.02+.052*(x-8.)*(x-8.);
     rgb=mix(rgb,vec3(.003,.016,.05),smoothstep(7.02,7.22,x)*(1.-smoothstep(.022,.066,abs(y-lip))));
     float light=sin(x*4.+t*.6+sin(skin.z*6.))+cos(skin.z*3.-y*4.+t*.47);
     rgb+=.18*vec3(.32,.76,1.)*(1.-smoothstep(0.,.29,abs(light)))*smoothstep(0.,1.2,y);
    }
    rgb=mix(rgb,vec3(.012,.25,.37),smoothstep(34.,94.,1./gl_FragCoord.w));
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }`
 })
}

// Clear a sightline between roof ribs. Stagger the wide crossings so
// normal cruising gives several broadside views from either direction.
export function chaohuBays(start,spacing){
 return [[9,.18,.52],[12,.88,-3.85],[17,.18,-2.28],[22,.18,-5.6]]
  .map(([bay,offset,phase])=>({bay,phase,center:start+(bay+offset)*spacing}))
}

// Families circle above the glass. Two more swim past the side windows,
// remaining visible from the cutaway pack camera.
export function makeChaohusaurus(parent,start,end,clock,windows){
 const skin=chaohuSkin(),light=chaohuWaterLight(clock),family=[]
 function add(size,home,phase,side=0){
  const body=new T.Mesh(skin,light)
  body.name=size>.6?'巢湖龙':'巢湖龙幼体'
  body.scale.setScalar(size)
  parent.add(body)
  family.push({body,home,phase,side,young:size<.6})
 }
 for(const {center,phase} of windows){
  add(1,center,phase)
  add(.48,center+2.2,phase-.36)
 }
 for(const side of [-1,1]){
  const offset=side<0?74:14
  add(.76,offset,0,side)
  add(.41,offset+side*12,-.87,side)
 }
 const span=end-start-240,speed=3.7
 return (s,cut)=>{
  const t=clock.value
  for(const {body,home,phase,side,young} of family){
   const a=.35*t+phase,u=Math.sin(a),v=Math.cos(a)
   // On the right, swimmers approach the drivers head on.
   const offset=(home+span-(t*speed*side)%span)%span
   const d=side?start+120+offset:home-6*v
   body.visible=s>d-107&&s<d+42&&(side!==0||d>cut+8)
   if(!body.visible)continue
   let x,h,angle
   if(side){
    // Swim beyond the opaque bank before wrapping at either ramp.
    const turn=Math.max(0,1-Math.min(offset,span-offset)/32)
    x=side*(14.8+.74*u+20*turn*turn)
    h=young?8.4:5.8
    const dx=side*.74*.35*v-Math.sign(offset-span/2)*speed*40/32*turn
    angle=Math.atan2(-side*speed,dx)
   }else{
    x=8.5*u-(young?3*v:0)
    h=young?16.86:13.98
    angle=Math.atan2(6*u,8.5*v+(young?3*u:0))
   }
   body.position.copy(at(d,x/roadOffset(1),h+.24*Math.sin(2*a)))
   body.rotation.set(.17*Math.sin(a+.53),yaw(d)+angle,.052*Math.cos(2*a),'YXZ')
  }
 }
}
