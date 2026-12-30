// Roadside miniatures, viewed from +Z. The plinth and sign belong to the route.
export function hefeiNature(i,p){
 const foam=0xfaffff,ice=0xa4e5ff,sea=0x00aadc,leaf=0x169755,lime=0x87cf30,ink=0x102846
 function oval(g,c,x,y,z,w,h,d,tilt=0){
  const m=orb(g,c,x,y,z,w,h,d)
  m.rotation.z=tilt
  return m
 }
 function stroke(g,c,r,...points){
  const path=new T.CatmullRomCurve3(points.map(v=>V(...v)))
  mesh(g,new T.TubeGeometry(path,points.length*4,r,8,false),c,0,0,0,1,1,1)
 }
 function pool(){
  oval(p,sea,0,.13,0,6,.56,5.25)
  for(const s of [-1,1])oval(p,ice,s*2,.57,s*2.65,2.2,.12,.42)
 }
 if(i===3){
  pool()
  // The trailing legs, folded neck and two separate fans give the egret its silhouette.
  for(const s of [-1,1]){
   rod(p,ink,[-1,6,s*.25],[-4.55,3.74,s*.47],.115)
   for(const dy of [-.18,.18])rod(p,ink,[-4.51,3.76,s*.47],[-5.45,3.4+dy,s*.49],.085)
  }
  oval(p,ice,-2.46,5.92,0,1.9,.46,.7,.37)
  oval(p,foam,-.62,6.49,0,2.67,1.07,1.05,.31)
  for(const s of [-1,1]){
   const wing=group(p,-.36,6.74,s*.45)
   wing.rotation.x=s*.53
   wing.rotation.z=s>0?.46:-.18
   if(s<0)wing.scale.y=1.1
   oval(wing,s>0?foam:ice,0,1.81,0,1.42,2.28,.45)
   for(let n=0;n<7;n++){
    const a=.22*n-.55
    oval(wing,n<2?ice:foam,-2.78*Math.sin(a),1.14+2.77*Math.cos(a),.03,.47,2.03-n*.13,.29,a)
   }
   for(let n=-2;n<=2;n++)oval(wing,foam,n*.51,2.03,.29,.45,1.55,.28,-n*.16)
  }
  stroke(p,foam,.45,[1,6.98,0],[2.12,7.69,0],[1.59,8.84,0],[1.87,9.68,0],[2.9,9.88,0])
  oval(p,foam,2.98,9.94,0,1.06,.76,.73,.08)
  oval(p,foam,1.58,10.12,0,1.03,.14,.24,.23)
  mesh(p,new T.ConeGeometry(.37,2.75,12),orange,4.71,9.86,0,1,1,1).rotation.z=-1.64
  for(const s of [-1,1]){
   oval(p,gold,3.42,9.97,s*.49,.52,.34,.19)
   oval(p,ink,3.23,10.06,s*.665,.232,.232,.105)
   oval(p,foam,3.29,10.15,s*.757,.069,.069,.048)
  }
  for(const [x,y,z,k] of [[-2.4,1.13,2,.79],[2.41,2.18,1.23,1]]){
   rod(p,leaf,[x,.3,z],[x,y,z],.145)
   oval(p,leaf,x,.75,z,2.73,.34,2.29).rotation.x=.13
   const bloom=group(p,x,y,z)
   bloom.scale.setScalar(k)
   for(let n=0;n<9;n++){
    const petal=group(bloom)
    petal.rotation.y=n*TAU/9
    oval(petal,n%2?0xff408b:0xff96bd,1,.73,0,.48,1.34,.58,n%2?-.52:-.92)
   }
   oval(bloom,gold,0,1.5,0,.88,.52,.88)
  }
  for(let n=-1;n<=1;n++){
   const x=4.12+.76*n,h=4.44+.55*n
   rod(p,leaf,[4.1,.26,-1.64],[x,h,-1.64],.11)
   oval(p,0xb05613,x,h,-1.64,.26,.87,.26,-n*.15)
  }
 }
 if(i===4){
  pool()
  // A pearl belly, sky-blue lateral line and thin forked tail read against both sky and water.
  const silver=new T.MeshStandardMaterial({color:0xf4ffff,metalness:.22,roughness:.23})
  const body=new T.LatheGeometry([[-3.8,.11],[-3,.22],[-1,.55],[1.32,.69],[2.48,.62],[3.2,.47],[3.7,.16],[3.73,0]].map(([x,r])=>new T.Vector2(r,x)),14)
  for(const [x,y,z,k,a] of [[.51,9.57,0,1.23,.35],[-4.24,5.38,1,.68,1.05],[2.93,5.14,1.97,.69,.69]]){
   const fish=group(p,x,y,z)
   fish.rotation.set(0,x<0?pi:0,a,'YXZ')
   fish.scale.setScalar(k)
   mesh(fish,body,silver,0,0,0,1,1,.82).rotation.z=-pi/2
   for(const s of [-1,1]){
    oval(fish,ice,-4.15,.44*s,0,1.06,.31,.16,-s*.61)
    oval(fish,sea,-4.24,.37*s,.065,1,.11,.095,-s*.56)
    oval(fish,sea,-.38,.12,s*.376,2.68,.115,.19)
    oval(fish,ice,1.07,-.47,s*.48,.81,.26,.17,.41)
    oval(fish,ink,2.59,.105,s*.443,.27,.27,.13)
    oval(fish,foam,2.66,.21,s*.557,.087,.087,.04)
   }
   oval(fish,ice,-.82,.62,0,.82,.31,.12,-.5)
   oval(fish,ice,3.24,-.3,0,.49,.11,.29,.36)
  }
  stroke(p,foam,.16,[-1.71,2.42,0],[-2.36,4.73,0],[-1.75,6.74,0],[-.18,7.81,0])
  stroke(p,ice,.26,[-.81,2.11,.45],[-1.58,4.28,.46],[-1.33,5.77,.46],[-.8,6.63,.45])
  oval(p,foam,-.18,7.81,0,.21,.22,.21)
  oval(p,ice,-.8,6.63,.45,.28,.29,.28)
  for(const s of [-1,1]){
   const wave=group(p,s*1.4,.16,s*.84)
   wave.rotation.y=s>0?0:pi
   stroke(wave,sea,.84,[-2,.99,0],[.59,1.24,0],[2.14,2.72,0],[2.05,3.82,0],[1.15,4.21,0])
   stroke(wave,foam,.33,[-2,1.42,.62],[.38,1.76,.62],[1.74,3.33,.62],[1.08,4.08,.62])
   for(let n=0;n<5;n++){
    oval(wave,n%2?foam:ice,1.55+.39*n,3.91-n*.55,.11,.79,.65,.78)
    oval(wave,n%2?foam:ice,2.55+.35*n,5.38+Math.sin(n*2)*1.28,.9,.18,.44,.21,-.46)
   }
  }
  oval(p,sea,0,.95,2.72,4.64,1.17,1.37,.04)
  for(let n=-3;n<=3;n++)oval(p,foam,n*1.14,1.82+.25*Math.sin(n*2),3.31,.94,.53,.93)
 }
 if(i===6){
  // Layered rock faces, a bent stem and overlapping cupped petals.
  for(const [x,y,z,w,h] of [[-2.36,2,-.55,3.14,3.4],[1.28,2.88,-1.28,3.77,4.61],[2.96,1.15,1.71,2.12,1.93],[-1.51,.95,2.78,2.52,1.63]]){
   mesh(p,gem,0x506780,x,y*.79,z,w,h*.82,w*.76).rotation.z=.19
   mesh(p,gem,0x8194a1,x,y*1.26,z,w*.94,h*.61,w*.77).rotation.z=-.16
   mesh(p,gem,leaf,x,y*1.26+h*.41,z,w*.92,h*.24,w*.74)
  }
  stroke(p,leaf,.36,[-2.37,1.59,3],[-.71,3.4,2.78],[-1.42,6.29,1.21],[.37,8,.26])
  for(const [x,y,z,a] of [[-2,4,2,1.01],[1,4.74,2.42,-1.23],[-2.3,5.77,.96,.48],[2.76,5.45,.11,-.45]]){
   const spray=group(p,x,y,z)
   spray.rotation.z=a
   for(const s of [-1,0,1])oval(spray,s?leaf:lime,s*.91,1.41,s*.1,.67,1.97,.37,-s*.53)
   rod(spray,leaf,[0,.38,.31],[0,2.62,.33],.058)
  }
  const flower=group(p,.13,8.62,1)
  flower.rotation.set(.16,.15,-.25)
  for(const [n,r,h,w,z,t] of [[11,2.21,1.91,1.52,0,.23],[10,1.78,1.66,1.27,.59,.46],[9,1.36,1.19,.85,1.15,.71]]){
   for(let j=0;j<n;j++){
    const petal=group(flower,0,0,z)
    petal.rotation.z=j*TAU/n+z
    const m=oval(petal,j%2?foam:0xfff2e8,0,r,0,w,h,.55,.15)
    m.rotation.x=t+.15*Math.sin(j*3)
   }
  }
  oval(flower,orange,0,0,1.57,1.09,1.09,.76)
  for(let n=0;n<15;n++){
   const a=n*2.4,r=.25+Math.sqrt(n)*.205
   oval(flower,n%3?gold:0xffeb56,r*Math.cos(a),r*Math.sin(a),2.14,.245,.3,.38,a)
  }
 }
 if(i===7){
  pool()
  // Each line follows the same sagging top rope, forming actual diamond openings.
  const hemp=0xffdf8b,timber=0x9a421b,coral=0xf54426
  for(const s of [-1,1]){
   rod(p,timber,[4.85*s,0,-1.26],[5.32*s,11.79,-1.26],.31)
   for(const y of [1.69,9.86,10.97,11.45])cylinder(p,hemp,(4.85+.04*y)*s,y,-1.26,.36,.23)
  }
  function knot(x,y){return [x*1.04,9.07+(.071-.005*y)*x*x-.74*y,-1.26+.21*Math.sin(x)+y*.16]}
  for(const s of [-5,5])rod(p,hemp,knot(s,0),knot(s,10),.11)
  for(let x=-5;x<=5;x++){
   for(let y=0;y<10;y++){
    if((x+y)%2===0)continue
    for(const s of [-1,1])if(Math.abs(x+s)<=5)rod(p,s>0?0x009eac:0x1268bb,knot(x,y),knot(x+s,y+1),.096)
   }
   if(x<5)rod(p,hemp,knot(x,0),knot(x+1,0),.149)
   oval(p,x%2?coral:gold,...knot(x,0),.47,.55,.47)
  }
  const hull=new T.Shape()
  hull.moveTo(-5.51,3.28)
  hull.quadraticCurveTo(0,1.72,5.51,3.28)
  hull.quadraticCurveTo(4.51,.44,2.75,.44)
  hull.lineTo(-2.75,.44)
  hull.quadraticCurveTo(-4.51,.44,-5.51,3.28)
  mesh(p,new T.ExtrudeGeometry(hull,{depth:1.93,bevelThickness:.14,bevelSize:.12,bevelSegments:2,curveSegments:10}),timber,0,0,.84,1,1,1)
  for(const z of [.85,2.78])stroke(p,gold,.18,[-5.46,3.26,z],[0,2.52,z],[5.46,3.26,z])
  stroke(p,coral,.19,[-4.87,2.29,2.88],[0,1.55,2.88],[4.87,2.29,2.88])
  // A hand netting shuttle threaded with coral line, propped in the boat.
  const shuttle=group(p,.43,5.41,1.87)
  shuttle.rotation.z=-.61
  for(const s of [-1,1]){
   rod(shuttle,hemp,[.73*s,-3.37,0],[.73*s,2.36,0],.205)
   rod(shuttle,hemp,[.73*s,2.29,0],[0,3.7,0],.205)
  }
  rod(shuttle,hemp,[0,1,0],[0,2.37,0],.145)
  for(let n=-4;n<=4;n++)oval(shuttle,n%2?coral:orange,0,n*.346,0,1.11,.31,.54,.19)
  for(const s of [-1,1]){
   const ring=group(p,s*3.08,2.41,3.05)
   mesh(ring,new T.TorusGeometry(.85,.27,8,24),foam,0,0,0,1,1,1)
   for(let n=0;n<4;n++){
    const a=pi*n/2+.69
    oval(ring,coral,.85*Math.cos(a),.85*Math.sin(a),0,.31,.425,.318,a)
   }
  }
 }
}
