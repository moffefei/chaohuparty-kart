// The lake and skyline are painted once per canvas size. All sparks use the
// trip clock, including the reduced-motion family portrait at 12 seconds.
let rideNight
function buildRideNight(w,h,short){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d'),unit=Math.min(h,w*1.3),px=Math.max(.6,unit/850),tau=2*Math.PI
 let seed=1763
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function band(start,end,...colors){
  const g=c.createLinearGradient(0,start,0,end)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  c.fillStyle=g;c.fillRect(0,start,w,end-start)
 }
 function line(x,y,X,Y,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function dot(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 const water=Math.round(h*.56),deck=Math.round(h*(short?.715:.78)),ivory='#ffefaa',blue='#74f3ff'
 band(0,water,'#050d38','#142366','#46398d','#ac609e','#ffb07c')
 for(let i=0;i<240*w/unit;i++){
  const x=w*rand(),y=.45*h*rand(),r=px*(.18+rand())
  dot(x,y,r,i%2?'#dfedff9f':'#ffe4b99c')
  if(i%14===0){
   line(x-4*r,y,x+4*r,y,r,'#fbfdffb3')
   line(x,y-6*r,x,y+6*r,r,'#fbfdffb3')
  }
 }
 // Distant hills and the alternating glass towers on the Binhu shore.
 for(const offset of [0,1]){
  c.fillStyle=offset?'#382c68':'#674280'
  c.beginPath();c.moveTo(0,water)
  for(let x=0;x<w+unit*.024;x+=unit*.024){
   const k=x/unit+offset*2
   c.lineTo(x,water-unit*(.056-.02*offset+.024*Math.sin(k*14)+.017*Math.sin(k*39)+.011*rand()))
  }
  c.lineTo(w,water);c.fill()
 }
 function tower(x,width,height,face){
  const y=water-height
  c.fillStyle=face;c.fillRect(x,y,width,height)
  c.fillStyle='#1816397a';c.fillRect(x+width*.67,y,width*.33,height)
  c.fillStyle=rand()>.5?'#fbb481':'#86dfff';c.fillRect(x,y,width,px)
  for(let i=2*px;i<width-2*px;i+=4*px)for(let j=4*px;j<height;j+=5*px)
   if(rand()>.5){
    c.fillStyle=rand()>.5?'#ffd899bc':'#7cc7ffd9'
    c.fillRect(x+i,y+j,2*px,2*px)
   }
 }
 for(let x=0;x<w;){
  const a=unit*(.011+rand()*.022)
  tower(x,a,unit*(.015+rand()**2*.056),'#211f58')
  x+=a+rand()*4*px
 }
 // Lit crown and skybridge, echoing the twin towers in the course.
 const gate=w*.36
 for(const d of [-1,1]){
  const a=unit*.033,x=gate+d*a,y=(.119+d*.007)*unit
  tower(x-a/2,a,y,'#163973')
  for(let i=-1;i<=1;i++){
   const tx=x+a*.3*i,ty=water-y-unit*(.009-d*i*.006)
   line(tx,water-y,tx,ty,unit*.008,blue)
  }
  line(x,water-y,x,water-y-unit*.036,px*1.6,ivory)
  dot(x,water-y-unit*.036,px*1.8,'#ff525f')
 }
 tower(gate-unit*.017,unit*.034,unit*.065,'#48447b')
 // A cable-stayed bridge to the left and the lakeside wheel to the right.
 const pier=w*.119,span=Math.min(.15*unit,.182*w),r=Math.min(.068*unit,.097*w),wheel=w*.864
 for(const d of [-1,1]){
  for(let i=1;i<=9;i++){
   line(pier,water-span*(.41+.045*i),pier+d*span*i*.11,water-.097*span,px,ivory)
  }
  line(pier+d*span*.075,water,pier,water-span*.86,px*5,'#d9f5ff')
  line(wheel+d*r*.48,water,wheel,water-r,px*4,'#fad98b')
 }
 line(pier-span,water-.09*span,pier+span,water-.09*span,px*4,'#ff885d')
 line(pier-span,water-.12*span,pier+span,water-.12*span,px*2,ivory)
 for(const k of [.84,1]){
  c.lineWidth=px*2;c.strokeStyle=k===1?ivory:'#fd6bab'
  c.beginPath();c.arc(wheel,water-r,r*k,0,tau);c.stroke()
 }
 for(let i=0;i<18;i++){
  const a=i*tau/18,x=wheel+r*Math.cos(a),y=water-r+r*Math.sin(a)
  line(wheel,water-r,x,y,px,'#ffd5ca9e')
  dot(x,y,px*3.2,[ivory,blue,'#ff7aa2'][i%3])
 }
 dot(wheel,water-r,px*5,ivory)
 line(0,water-px*3,w,water-px*3,px*6,'#161848')
 for(let i=0;i<w;i+=unit*.007)dot(i,water-px*3,px*1.4,rand()>.25?ivory:blue)
 band(water,deck,'#584088','#1b377c','#151e58')
 // Ripples compress the upside-down skyline toward the far bank.
 const shore=document.createElement('canvas')
 shore.width=w;shore.height=water
 shore.getContext('2d').drawImage(canvas,0,0)
 c.globalAlpha=.45
 for(let j=0;j<deck-water;j+=2){
  const dx=(rand()-.5)*(3*px+j*.22)
  c.drawImage(shore,0,water-2-j*1.35,w,2,dx,water+j,w,2)
 }
 c.globalAlpha=1
 for(let i=0;i<600*w/unit;i++){
  const d=rand(),x=rand()*w
  c.fillStyle=i%3?'#548bff66':'#fff1df55'
  c.fillRect(x,water+(deck-water)*d,unit*(.004+d*rand()*.036),px*(1+d))
 }
 // Amber-lit timber boards, viewed over the front wheels of the riders.
 band(deck,h,'#996078','#6a405c','#35213e')
 for(let j=0;j<6;j++){
  const y=deck+(h-deck)*j*(j+3)/54,next=deck+(h-deck)*(j+1)*(j+4)/54
  line(0,y,w,y,2*px,'#392142')
  line(0,y+2*px,w,y+2*px,px,j===0?'#ffeca7':'#f6a469')
  for(let k=-Math.ceil(7*w/h);k<=Math.ceil(7*w/h);k++){
   const off=(k+.5*(j%2))*.67
   line(w*.5+off*(y-water),y,w*.5+off*(next-water),next,1.5*px,'#3a2447cc')
  }
 }
 for(let i=0;i<350*w/unit;i++){
  c.fillStyle=i%2?'#ffad6f35':'#4c213833'
  c.fillRect(w*rand(),deck+(h-deck)*rand(),unit*rand()*.06,px)
 }

 // A reusable spark sprite gives every particle a bright core without
 // creating a radial gradient, filter or per-pixel shadow per particle.
 const paints=['#ff982e','#ff3277','#17b5ff','#35e7bd','#ae67ff']
 const lights=paints.map(color=>{
  const sprite=document.createElement('canvas')
  sprite.width=sprite.height=48
  const s=sprite.getContext('2d'),g=s.createRadialGradient(24,24,0,24,24,24)
  g.addColorStop(0,'white');g.addColorStop(.105,'#fffadd')
  g.addColorStop(.19,color);g.addColorStop(.37,color+'70');g.addColorStop(1,color+'00')
  s.fillStyle=g;s.fillRect(0,0,48,48)
  return sprite
 })
 const portrait=Math.max(0,Math.min(1,(1.22-w/h)*1.4))
 function shell(at,x,y,r,tint,kind='bloom'){
  const sparks=[],heart=kind==='heart',willow=kind==='willow'
  const center=Math.abs(.5-x)<.1,edge=Math.abs(.5-x)>.34,count=heart?84:willow?110:90
  for(let i=0;i<count;i++){
   const a=tau*(i+rand()*.43)/count
   const scale=heart?1:willow?.73+rand()*.33:i%4===1?.48+rand()*.19:.82+rand()*.21
   const dx=heart?Math.sin(a)**3:Math.cos(a)*scale
   const dy=heart?(5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a)-13*Math.cos(a)-2)/16:Math.sin(a)*scale
   sparks.push({dx,dy,k:rand(),glint:rand(),drag:heart?2.8:1.9+rand()*.7})
  }
  const radius=r*unit*(1+portrait*(center?.30:edge?-.48:-.4))
  return {at,x:w*x,y:h*(y+portrait*(center?-.009:edge?-.025:.138)),radius,tint,sparks,willow,heart}
 }
 const shells=[
  shell(-.075,.5,.25,.226,0,'willow'),
  shell(.64,.24,.31,.132,2),shell(.87,.76,.25,.154,1),
  shell(1.77,.44,.22,.133,3),shell(2.22,.66,.32,.126,4),
  shell(2.92,.15,.29,.12,0),shell(3.13,.83,.3,.103,0),
  shell(3.52,.5,.262,.197,1,'heart'),
  shell(4.67,.32,.26,.154,2),shell(5.02,.71,.23,.166,0,'willow'),
  shell(5.65,.49,.335,.13,3),shell(6.31,.12,.235,.096,4),
  shell(6.52,.86,.27,.106,1),shell(7.06,.5,.229,.194,0,'willow'),
  shell(7.76,.23,.3,.153,1),shell(8.06,.74,.33,.125,3),
  shell(8.8,.51,.24,.183,2),shell(9.47,.33,.34,.11,4),
  shell(9.63,.67,.34,.1,1),
  shell(10.44,.1,.232,.112,0,'willow'),shell(10.57,.9,.247,.109,0,'willow'),
  shell(10.95,.251,.243,.158,3),shell(11.08,.75,.274,.159,1),
  shell(11.17,.5,.249,.221,0,'willow'),shell(11.29,.5,.251,.132,1,'heart')
 ]
 return {canvas,w,h,short,px,water,deck,paints,lights,shells}
}

export function drawRideFireworks(c,w,h,t,short=false){
 if(!rideNight||rideNight.w!==w||rideNight.h!==h||rideNight.short!==short)rideNight=buildRideNight(w,h,short)
 const {canvas,px,water,deck,paints,lights,shells}=rideNight
 c.save()
 c.drawImage(canvas,0,0)
 c.globalCompositeOperation='lighter'
 c.lineCap='round'
 for(const {at,x,y,radius:r,tint,sparks,willow,heart} of shells){
  const age=t-at
  if(age<-.8||age>2.36)continue
  const color=paints[tint],spark=lights[tint]
  function glow(x,y,size,alpha,image=spark){
   c.globalAlpha=alpha
   c.drawImage(image,x-size*.5,y-size*.5,size,size)
  }
  if(age<0){
   // Lift from the water's edge with a dwindling powder trail.
   const angle=(x/w-.5)*r
   for(let i=16;i>=0;i--){
    const u=-age/.8+i*.018
    if(u<=1)glow(x-u*angle,y+(water-y)*u*(.57+.43*u),i===0?30*px:(20-i)*px,1-i/17,lights[0])
   }
   continue
  }
  const fade=Math.min(1,(2.36-age)/1.28),power=Math.min(1,age*5)*fade
  glow(x,y,r*(2+age*.42),power*.13)
  glow(x,y,r*.57,Math.max(0,1-age*3)*.86,lights[0])
  // Time-parametric drag and gravity let a frozen or replayed frame
  // reproduce the same falling trails without retaining previous frames.
  const gravity=r*(willow?.13:heart?.046:.097)
  c.save();c.beginPath();c.rect(0,0,w,water);c.clip()
  c.strokeStyle=color
  for(let j=2;j>=0;j--){
   const dt=(heart?.04:willow?.133:.123)*(.81+age*.67)
   const b=Math.max(0,age-j*dt),a=Math.max(0,b-dt)
   if(!b)continue
   c.beginPath()
   for(const p of sparks){
    const A=r*(1-Math.exp(-a*p.drag)),B=r*(1-Math.exp(-b*p.drag))
    c.moveTo(x+A*p.dx,y+A*p.dy+gravity*a*a)
    c.lineTo(x+B*p.dx,y+B*p.dy+gravity*b*b)
   }
   c.lineWidth=px*(j===0?1.64:j===1?1.13:.68)
   c.globalAlpha=power*(j===0?.94:j===1?.61:.26);c.stroke()
  }
  c.fillStyle=heart?'#ffbdcb':'#ffe5aa'
  for(const p of sparks){
   const d=r*(1-Math.exp(-age*p.drag)),X=x+d*p.dx,Y=y+d*p.dy+gravity*age*age
   if(Y>=water)continue
   const size=px*(10+13*p.k+4*Math.sin(9*age+36*p.glint))
   const alpha=power*(.68+p.glint*.32)
   glow(X,Y,size,alpha)
   if(p.k>.89){
    c.fillRect(X-size*.34,Y-px*.5,size*.68,px)
    c.fillRect(X-px*.5,Y-size*.5,px,size)
   }
   for(let i=1;i<=5;i++){
    const a=age-(i+p.k)*.111
    if(a<=0)continue
    const distance=r*(1-Math.exp(-a*p.drag))
    const sx=x+distance*p.dx+(p.glint-.5)*px*4,sy=y+distance*p.dy+gravity*a*a
    c.globalAlpha=alpha*(.88-i*.15)
    c.fillRect(sx,sy,px*(1+p.glint),px*(2+p.k))
   }
  }
  c.restore()
  // Broad colored shafts break up into narrow sparkles in the lake.
  c.fillStyle=color
  for(let j=0;j<72;j++){
   const p=sparks[j],u=j/72
   c.globalAlpha=power*(1-u)*(.12+.47*p.glint)
   c.fillRect(x+r*((p.k-.5)*(.42+u)-.09+.03*Math.sin(4*t+j)),water+(deck-water)*u,r*(.04+p.glint*.22),px*(1+u*2))
  }
 }
 c.restore()
}
