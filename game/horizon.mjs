// A lap spans one day. The heading is shared by the disc, sky, lake and
// shadows and stays in world space when the driver turns. Each camera sets
// its own phase so split views and replays never advance one another's sun.
export function lakeDay(f){
 const ease=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)}
 const evening=ease((f-.64)/.24)
 const glow=1-ease((f-.045)/.19)+evening
 const angle=evening?3.94-.53*ease((f-.8)/.19):1.46-.38*ease(f/.19)
 return {x:Math.sin(angle),z:Math.cos(angle),glow,evening}
}
const horizonSun={value:new T.Vector4(1,0,0,0)}
const duskFog=new T.Color(0xffae94),dawnFog=new T.Color(0xffdac3)
const duskLight=new T.Color(0xffa869),dawnLight=new T.Color(0xffc888)
const duskFloor=new T.Color(0x9f91c4),dawnFloor=new T.Color(0x978dc1)
function horizonFrame(s,seasonal,active){
 const {x,z,glow,evening}=lakeDay(s/length)
 const k=active?glow:0
 horizonSun.value.set(x,z,k,evening)
 if(!seasonal){
  // Never accumulate the previous viewport's tint. The year and travel
  // modes already supply a freshly interpolated palette on every pass.
  world.fog.color.setHex(0xc2e5ff)
  sun.color.setHex(0xffe6c3);sun.intensity=2.33
  skylight.groundColor.setHex(0x9bacd3)
 }
 if(k){
  world.fog.color.lerp(evening?duskFog:dawnFog,.81*k)
  sun.color.lerp(evening?duskLight:dawnLight,.77*k)
  sun.intensity*=1-.08*k
  skylight.groundColor.lerp(evening?duskFloor:dawnFloor,.76*k)
  const p=sun.target.position
  // A higher key light than the visible disc keeps the roadway legible.
  sun.position.lerp(V(p.x+51*x,p.y+32,p.z+51*z),k)
 }
 world.background.copy(world.fog.color)
}
const paintedSky=`
 uniform vec4 horizonSun;
 varying vec3 skyRay;
 vec3 sunset(vec3 src){
  vec3 dir=normalize(skyRay);
  float h=max(dir.y,0.), dusk=horizonSun.w;
  float altitude=mix(.205,.142,dusk)+.13*(1.-horizonSun.z);
  vec3 axis=normalize(vec3(horizonSun.x,altitude,horizonSun.y));
  float dist=length(dir-axis);
  float halo=exp(-dist*3.5);
  // Preserve the detail of the original clouds. Bright edges catch
  // sunlight while the shaded parts turn lilac against the warm horizon.
  float cloud=smoothstep(.16,.72,src.r-.24*src.b+.11);
  vec3 low=mix(vec3(1.,.65,.32),vec3(1.,.42,.14),dusk);
  vec3 middle=mix(vec3(.81,.45,.71),vec3(.74,.25,.56),dusk);
  vec3 high=mix(vec3(.19,.44,.85),vec3(.24,.13,.59),dusk);
  vec3 col=mix(low,middle,smoothstep(.015,.32,h));
  col=mix(col,high,smoothstep(.2,.57,h));
  vec3 edge=mix(vec3(1.,.56,.54),vec3(1.,.35,.29),dusk);
  vec3 clouds=mix(edge,vec3(1.,.91,.59),smoothstep(.31,.89,src.r));
  col=mix(col,clouds,cloud*.94);
  col+=.11*(src.rgb-.32);
  col=mix(col,vec3(1.,.77,.35),min(1.,halo*1.15));
  col+=vec3(.43,.29,.17)*exp(-dist*11.);
  col=mix(col,vec3(1.,1.,.86),1.-smoothstep(.053,.056,dist));
  return mix(src,pow(clamp(col,0.,1.),vec3(2.2)),horizonSun.z);
 }
`
function lightSky(shader){
 shader.uniforms.horizonSun=horizonSun
 shader.vertexShader='varying vec3 skyRay;\n'+shader.vertexShader.replace(
  '#include <begin_vertex>','#include <begin_vertex>\nskyRay=position+vec3(0.,151.,0.);')
 shader.fragmentShader=skySampling+paintedSky+shader.fragmentShader.replace(
  '#include <map_fragment>',`vec4 skyColor=sampleSky(map,vMapUv);
   skyColor.rgb=mix(skyColor.rgb,vec3(.014,.32,.73),smoothstep(.765,.90,vMapUv.y));
   if(horizonSun.z>0.)skyColor.rgb=sunset(skyColor.rgb);
   diffuseColor*=skyColor;`)
}
