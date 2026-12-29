// Midsummer light and the russet banks of late autumn share the same road.
// The colour channels below are interpolated in linear light, never as CSS filters.
const lakeMonths=[
 // date, sky tint, mist, sun, ground, shore, foliage, deep water, shallows, haze, warmth
 [1.3,0xd3e2f1,0xe2ebee,0xffebd3,0xa7b5ca,0xc2b384,0xb9bb9c,0x426d87,0x9fbfca,.0074,1.85],
 [2.5,0xefeef3,0xdae6f0,0xffead4,0xa1b7cd,0xb7b17a,0xc3cba6,0x387f97,0x8bc0d2,.0069,2.04],
 [3.7,0xfff9f0,0xe3efdf,0xffe9c6,0xb8c9df,0xa8cf5f,0xf8ffa3,0x279686,0x96d7c4,.0066,2.20],
 [5,0xfffcfa,0xcae7f3,0xffe6c3,0x9bacd3,0x89bf4b,0xe9ffd7,0x0e9fa8,0x7bd1db,.0054,2.33],
 [7.3,0xd2f1ff,0xa4d8ed,0xfff1db,0x9facbf,0x5d9f48,0xc2efbc,0x03869c,0x53d6e7,.0047,2.58],
 [8.6,0xe3f8ff,0xbfe0e8,0xffecc5,0x95b9d3,0x7cb44b,0xe3efb7,0x0399ab,0x6adcee,.0052,2.48],
 [9.7,0xfff4d6,0xf7e6cf,0xffdca4,0xc4b9ae,0xc0bd55,0xffdfa1,0x277e90,0x8fd1d3,.0055,2.28],
 [10.75,0xffe1bf,0xfbd4ac,0xffc585,0xb9a7ae,0xcc9945,0xffab61,0x337593,0x94bcc0,.0061,2.18],
 [11.55,0xffe8d3,0xf5ddc9,0xffd29f,0xc3b6b7,0xc0935d,0xe59e72,0x427493,0xa3c0c7,.0064,2.12],
 [12.35,0xe0eaf5,0xd9e8ef,0xffe5c5,0xadb5cb,0xbda979,0xc4b590,0x396e88,0x8eafbf,.0068,1.98]
]
let sunlitBank,waterLight,skylight
export function createShoreLight(asphalt,water,hemi){
 skylight=hemi
 waterLight=water.uniforms
 // Only the verge triangles carry the grass colour. Keep lane markings,
 // concrete edges and the bridge unchanged in any weather.
 sunlitBank={value:new T.Color(1,1,1)}
 tintGrass(asphalt)
}
function tintGrass(asphalt){
 asphalt.onBeforeCompile=shader=>{
  shader.uniforms.bank=sunlitBank
  shader.vertexShader='uniform vec3 bank;\n'+shader.vertexShader.replace('#include <color_vertex>',
   '#include <color_vertex>\nif(color.g > color.r && color.g > color.b) vColor.rgb *= bank;')
 }
}
const lawnBase=new T.Color(0x94c94c),lakeSky=new T.Color(),lakeTween=new T.Color()
export function lightLakeside(month,time){
 const i=lakeMonths.findIndex(row=>row[0]>month)
 const a=lakeMonths.at(i===-1?-1:i-1),b=lakeMonths[Math.max(0,i)]
 const k=T.MathUtils.smootherstep(month,i===0?a[0]-12:a[0],i===-1?b[0]+12:b[0])
 const tint=(color,j)=>color.setHex(a[j]).lerp(lakeTween.setHex(b[j]),k)
 tint(sky.children[0].material.color,1)
 tint(world.fog.color,2);world.background.copy(world.fog.color)
 tint(sun.color,3);tint(skylight.groundColor,4)
 const lawn=tint(lakeSky,5)
 sunlitBank.value.setRGB(lawn.r/lawnBase.r,lawn.g/lawnBase.g,lawn.b/lawnBase.b)
 tint(trees.color,6)
 tint(waterLight.waterHue.value,7);tint(waterLight.horizonHue.value,8)
 // ShaderMaterial writes display colours directly.
 waterLight.waterHue.value.convertLinearToSRGB()
 waterLight.horizonHue.value.convertLinearToSRGB()
 waterLight.waveTime.value=reduce?0:time
 world.fog.density=T.MathUtils.lerp(a[9],b[9],k)
 sun.intensity=T.MathUtils.lerp(a[10],b[10],k)
 shadePlane.material.opacity=.32+.17*(sun.intensity-1.8)
 if(verge){
  verge.color.copy(lawn).multiplyScalar(1.28)
  canopy.opacity=.055+.26*T.MathUtils.smoothstep(month,2.9,4.6)*(1-T.MathUtils.smoothstep(month,10.7,12.55))
 }
 leafCalendar(month,reduce?0:time)
}
export function restoreLakeside(){
 if(!sunlitBank)return
 world.background.setHex(0x9fdaff)
 world.fog.color.setHex(0xc2e5ff);world.fog.density=.0054
 sun.color.setHex(0xffe6c3);sun.intensity=2.33
 skylight.groundColor.setHex(0x9bacd3)
 sky.children[0].material.color.setHex(0xffffff)
 shadePlane.material.opacity=.41
 trees.color.setHex(0xffffff)
 sunlitBank.value.setRGB(1,1,1)
 waterLight.waterHue.value.setRGB(.035,.5,.61)
 waterLight.horizonHue.value.setRGB(.58,.81,.92)
 waterLight.waveTime.value=0
}
// Repeated rows form an avenue, interrupted by lookouts and sign clearances.
// Do not use the race RNG: returning to a block must recreate the same planting.
export function plantAvenue(parent,d,reserved){
 const row=Math.round(d/4)
 const size=.95+Math.sin(row*5.697)*.14
 const angle=row*2.192
 const beds=[1,1,2,2,0,0,2,1,0]
 const kind=beds[Math.floor(row/8)%beds.length]
 undergrowth(parent,row)
 if(row%3===1&&d>16&&!sights.some(a=>d>a.d-19&&d<a.d+42)){
  const x=-9.32-vergeShift-.44*Math.cos(angle)
  const tree=avenueTree(parent,kind,x,size,angle)
  shade(parent,tree.position.x,.037,0,3.7,3.5)
 }
 if(row%3===0&&!crossing(d,66)&&roadside(d)[2]>12&&row%17<9&&d>18&&!reserved&&!sights.some(a=>Math.abs(a.d-d)<18)){
  const x=9.46+vergeShift+.29*Math.cos(angle)
  const tree=avenueTree(parent,beds[(Math.floor(row/7)+4)%beds.length],x,.94*size,-angle)
  shade(parent,tree.position.x,.037,0,3,3.8)
 }
}

// A second soft shadow outside the dynamic shadow-map window. Cut-outs break
// up the canopy edge; branch shadows in the near field still come from Three.
let verge,canopy
function undergrowth(parent,row){
 if(!verge){
  let state=47872
  function r(){state=(Math.imul(state,1103515245)+12345)>>>0;return state/4294967296}
  canopy=texture((c,w)=>{
   for(let i=0;i<230;i++){
    const t=r()*TAU,d=Math.sqrt(r())*w*.38
    const x=w/2+d*Math.sin(t),y=w/2+d*Math.cos(t),radius=w*(.024+r()*.111)
    const grad=c.createRadialGradient(x,y,0,x,y,radius)
    grad.addColorStop(0,'#071a39ca');grad.addColorStop(.56,'#0d284682');grad.addColorStop(1,'#11304800')
    c.fillStyle=grad;c.fillRect(x-radius,y-radius,radius*2,radius*2)
   }
  },256,256,true)
  verge=texture((c,w,h)=>{
   for(let i=0;i<950;i++){
    const x=r()*w,high=(.1+r()**2*.83)*h*(.61+.34*Math.sin(x*.086)+.08*Math.sin(x*.129))
    const dx=r()*49-20,base=h+5,tip=base-high
    c.fillStyle=['#424844','#96948c','#645e4e','#ced1ae','#ddd4ae','#f3e5c2'][i%6]
    c.beginPath();c.moveTo(x,base);c.quadraticCurveTo(x,tip+9,x+dx,tip)
    c.quadraticCurveTo(x+4,tip+8,x+2+r()*3,base);c.fill()
    if(r()<.064){
     c.fillStyle='#fff4cc'
     c.beginPath();c.ellipse(x+dx,tip,1.85,7,r()-.5,0,TAU);c.fill()
    }
   }
  },512,128)
  verge.alphaTest=.42;verge.side=T.DoubleSide
 }
 const a=Math.sin(row*199.87)
 for(const side of [-1,1]){
  const x=side*(9.4+vergeShift+a*.56)
  mesh(parent,plane,verge,x,.25,0,5.3,.74+.18*a,1).rotation.y=1.35+.34*a
  mesh(parent,plane,verge,x-.3,.17,1,3.5,.49,1).rotation.y=-1.04+.52*a
 }
 if(row%3===1){
  const leaf=mesh(parent,plane,canopy,-7.14-vergeShift+a,.042,0,10+a,9-a,1)
  leaf.rotation.x=-pi/2;leaf.rotateZ(row)
 }
}
