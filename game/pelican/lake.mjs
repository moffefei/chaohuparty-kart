// Ripples and caustics in lake coordinates. The boat's wake is tied to
// heading and speed. There is no second scene render or screen-space filter.
function lakeWater(scene,id,y,hero){
 const below=id===2
 const material=new T.MeshStandardMaterial({roughness:below?.96:.65})
 const time={value:0},hull={value:new T.Vector4()},motion={value:0}
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{lakeTime:time,kayak:hull,hullSpeed:motion})
  shader.vertexShader='varying vec2 lakeUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n lakeUV=vec2(position.x,-position.y-9.);')
  shader.fragmentShader=`
   varying vec2 lakeUV;
   uniform float lakeTime;
   uniform vec4 kayak;
   uniform float hullSpeed;
   float grain(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1073,.1031,.1167));
    h+=dot(h,h.yzx+17.37);
    return fract((h.x+h.y)*h.z);
   }
   float wash(vec2 p){
    vec2 f=fract(p),i=floor(p);
    f=f*f*(3.-2.*f);
    return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),
      mix(grain(i+vec2(0,1)),grain(i+vec2(1)),f.x),f.y);
   }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=lakeUV;
   float t=lakeTime;
   float depth=wash(p*.18)+.25*wash(p*.47);
   #ifdef UNDERWATER
    vec2 q=p*1.9;
    q+=vec2(sin(q.y+t*.46),sin(q.x+t*.3))*.47;
    float beams=sin(q.y+t*.57)+cos(q.x-t*.63)+.51*sin(q.x+q.y);
    float lines=1.-smoothstep(.03,.32,abs(beams));
    float silt=wash(p*4.)*.07;
    diffuseColor.rgb=mix(vec3(.012,.136,.188),vec3(.15,.635,.51),depth*.81)+silt;
    diffuseColor.rgb+=vec3(.13,.26,.16)*lines*(.42+.54*depth);
   #else
    vec2 q=p*vec2(1.15,5.);
    q.x+=sin(q.y*.62+t)*.18;
    float wave=wash(q+vec2(.56*t,.6*t))+.44*wash(q*2.23-vec2(.79*t,.22*t));
    float sun=mix(.46,1.,smoothstep(.0,.87,depth));
    vec3 tint=mix(vec3(.009,.258,.566),vec3(.055,.815,.784),depth*.83);
    diffuseColor.rgb=tint*(.81+.19*wave)+vec3(.155,.228,.207)*smoothstep(.85,1.1,wave);
    diffuseColor.rgb+=vec3(1.,.94,.63)*smoothstep(1.135,1.28,wave)*sun;
    vec2 d=p-kayak.xy;
    float aft=dot(d,kayak.zw);
    float beam=abs(dot(d,vec2(-kayak.w,kayak.z)));
    float wake=abs(beam-.34*aft-.58+.14*wave);
    diffuseColor.rgb+=vec3(.75,.95,1.)*(1.-smoothstep(.02,.15,wake))*smoothstep(-1.35,.6,aft)
     *(1.-smoothstep(.5,4.5,aft))*hullSpeed;
   #endif
  `)
 }
 if(below)material.defines={UNDERWATER:1}
 const bed=mesh(scene,new T.PlaneGeometry(168,155),material,0,y-.012,-9)
 bed.rotation.x=-Math.PI/2
 bed.receiveShadow=true
 if(below){
  // Sun shafts fade before they reach the lake bed.
  const rayMap=paintedMap(64,128,(c,w,h)=>{
   const across=c.createLinearGradient(0,0,w,0)
   across.addColorStop(0,'#9deaff00');across.addColorStop(.44,'#bcffff')
   across.addColorStop(1,'#65ecff00')
   c.fillStyle=across;c.fillRect(0,0,w,h)
   const fall=c.createLinearGradient(0,0,0,h)
   fall.addColorStop(0,'white');fall.addColorStop(1,'transparent')
   c.globalCompositeOperation='destination-in';c.fillStyle=fall;c.fillRect(0,0,w,h)
  })
  const light=new T.MeshBasicMaterial({map:rayMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.15})
  for(let i=0;i<9;i++){
   const ray=mesh(scene,shape('light-cone',()=>new T.PlaneGeometry(1,1)),light,Math.cos(i*2.4)*9,5.88,4-i*3.75)
   ray.rotation.z=-.39
   ray.scale.set(i%3===0?3:1.42,14,1)
  }
 }
 return t=>{
  time.value=t
  if(id===4){
   hull.value.set(hero.x,hero.z,Math.sin(hero.yaw),Math.cos(hero.yaw))
   motion.value=hero.speed
  }
 }
}
