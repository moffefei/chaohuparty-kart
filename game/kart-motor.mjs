// Loop the mechanics, not a recording of one particular race. Each kart
// sets its own firing rate, intake, tyre scrub, wind and deck joint speed.
function kartLoop(ctx,kind){
 const rate=24000,n=2*rate,overlap=1200
 const buffer=ctx.createBuffer(1,n,rate),data=buffer.getChannelData(0)
 // Independent noise streams must not consume any gameplay random numbers.
 let seed=kind.charCodeAt(0)*331,low=0,mid=0,high=0
 const {PI,sin,cos}=Math
 for(let i=0;i<n+overlap;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const white=seed/2147483648-1,t=i/rate,a=2*PI*t
  low+=(white-low)*.045
  mid+=(white-mid)*.22
  high+=(white-high)*.68
  let y
  switch(kind){
   case 'engine':{
    // Uneven combustion at the two exhausts. The opening of the port
    // lets out a short puff of turbulent air on alternate strokes.
    const p=64*a+.34*sin(2.5*a)+.21*sin(5.5*a)+.085*sin(13*a)
    const port=(1+cos(p))*.5
    y=(.62*sin(p)+.41*sin(2*p-.35)+.22*sin(3*p)+.1*sin(6*p))*
      (.85+.21*cos(.5*p)+.11*sin(3*a))+.16*sin(.5*p)+low+port*port*(mid+high*.3)
    break
   }
   case 'air':
    y=(mid-low+high*.22)*(.91+.08*sin(a)+.06*sin(3.5*a))
    break
   case 'road':
    y=(low+.3*mid)*(.9+.09*sin(9*a)+.12*sin(16.5*a))
    break
   case 'timber':{
    // Every second .68 m panel has a joint. Vary the hollow knock a
    // little as the two axles pass the pilings at different times.
    const p=(22*t)%1
    y=Math.exp(-6*p)*(sin(7*p*PI*2)+.45*sin(19*p*PI*2)+mid)*
      (.75+.28*sin(5.5*a)+.1*sin(3*a))+.32*low
    break
   }
   case 'rubber':{
    const p=796*a+3*sin(8*a)+1.7*sin(17.5*a)
    y=(high-mid+.31*sin(p)+.18*sin(1.37*p))*(.81+.17*sin(15*a)+mid*.31)
    break
   }
   case 'rotor':
    y=(mid+.33*sin(142*a)+.3*sin(159*a+.42*sin(6*a))+.13*sin(307*a))*
      (.74+.22*sin(36*a)+.13*sin(41*a))
    break
  }
  if(i<n)data[i]=y
  else data[i-n]+=(y-data[i-n])*(1-(i-n)/overlap)
 }
 // Equal starting loudness for the six layers, with headroom for peaks.
 let sum=0,peak=0
 for(const y of data){sum+=y*y;peak=Math.max(peak,Math.abs(y))}
 const scale=Math.min(.2/Math.sqrt(sum/n),.96/peak)
 for(let i=0;i<n;i++)data[i]*=scale
 return buffer
}

export function makeKartMotor(ctx,output){
 const loops=new Map(),slots=Array(4).fill(null)
 // Keep sustained revs behind the track sounds and item cues in every seat.
 const engineTrim=10**(-10/20) // -10 dB before the tunnel reflection
 function voice(index){
  const mix=ctx.createGain(),level=ctx.createGain()
  level.gain.value=0
  mix.connect(level)
  const stereo=ctx.createStereoPanner?.()
  if(stereo)level.connect(stereo).connect(output)
  else level.connect(output)
  const sources=new Map()
  let tunnelReturn
  // Only schedule changes. A static pause, full throttle or a straight
  // kilometre of tarmac should not enqueue the same automation every frame.
  const previous=new WeakMap()
  function set(param,value,tau){
   if(previous.get(param)===value)return
   previous.set(param,value)
   param.setTargetAtTime(value,ctx.currentTime,tau)
  }
  function layer(kind,amp,rate,cut=0){
   let v=sources.get(kind)
   if(!amp){
    // Release situational loops when the tyres leave the planks, the
    // rotor flies away, or the driver parks, even during a long race.
    if(v){
     set(v.gain.gain,0,.017)
     v.src.stop(ctx.currentTime+.12)
     sources.delete(kind)
    }
    return
   }
   if(!v){
    if(!loops.has(kind))loops.set(kind,kartLoop(ctx,kind))
    const src=ctx.createBufferSource(),gain=ctx.createGain()
    src.buffer=loops.get(kind);src.loop=true
    src.playbackRate.value=rate;gain.gain.value=0
    let filter
    if(cut){
     filter=ctx.createBiquadFilter()
     filter.type='lowpass';filter.frequency.value=cut;filter.Q.value=-4
     src.connect(filter).connect(gain)
    }else src.connect(gain)
    gain.connect(mix)
    src.start(ctx.currentTime,index*.413)
    v={src,gain,filter}
    sources.set(kind,v)
   }
   set(v.gain.gain,amp,.025)
   set(v.src.playbackRate,rate,.045)
   if(v.filter)set(v.filter.frequency,cut,.035)
  }
  function drive(car,d){
   const {time,brake,tunnel=0,count=1}=d
   const speed=Math.min(car.speed/30,1.65),roll=Math.min(1,speed)
   const flight=car.drone
   const flying=flight||car.jumpHeight>0||car.detour?.height
   const grounded=flying?0:roll
   const boost=flight||car.hit||car.ban||brake?0:Math.min(1,(car.boost||0)*6)
   const rev=car.launch?.85:(d.throttle||0)*.31
   const load=car.hit||brake||flight?0:time<0?rev:Math.max(boost,d.throttle??1)
   const drift=Math.abs(car.drift?.slide||0)
   const scrub=grounded*Math.max(drift,brake?.84:0)
   const pitch=1+index*.031+((car.id??2)%5-2)*.012
   const wood=car.detour?.height===0
   const rpm=.46+(flight?.04:.78*speed)+load*(.36-.18*roll)+.085*boost+.072*drift
   layer('engine',engineTrim*(.136+.117*load+.069*roll)*(flight?.32:1),rpm*pitch,390+speed*240+load*765)
   layer('road',grounded*(wood?.043:.11),.56+speed*.47)
   layer('timber',wood?grounded*.15:0,Math.max(.24,speed))
   layer('rubber',.235*scrub,(.82+.19*roll+.055*(car.drift?.level||0))*pitch,3650)
   const jet=car.drift?.jet>0?car.drift.jetLevel:0
   // The short blue burst whistles; the stronger gold jet roars lower.
   const hiss=jet===1?1.25:jet===2?.79:1
   layer('air',.074*speed+.17*boost+.038*(car.slip||0)+(flying?.065:0),
    (.74+.22*speed+.13*boost)*hiss,820+820*speed+1800*boost*hiss)
   const lift=flight?Math.max(0,Math.min(1,(.74-flight.age/flight.duration)*6)):0
   layer('rotor',.243*lift,(1.02+.12*lift)*pitch)

   // One short, dark reflection. No feedback path or tail after pause.
   if(tunnel&&!tunnelReturn){
    const wall=ctx.createDelay(.1),damp=ctx.createBiquadFilter()
    wall.delayTime.value=.073
    damp.type='lowpass';damp.frequency.value=1300
    tunnelReturn=ctx.createGain();tunnelReturn.gain.value=0
    mix.connect(wall).connect(damp).connect(tunnelReturn).connect(level)
   }
   if(tunnelReturn)set(tunnelReturn.gain,.32*tunnel,.06)
   if(stereo)set(stereo.pan,d.reduce?0:Math.max(-1,Math.min(1,d.pan||0)),.045)
   set(level.gain,(stereo?1:Math.SQRT1_2)/Math.pow(count,.55),.012)
  }
  function stop(){
   const now=ctx.currentTime
   level.gain.setTargetAtTime(0,now,.004)
   sources.get('engine').src.onended=()=>(stereo||level).disconnect()
   for(const {src} of sources.values())src.stop(now+.03)
  }
  return {drive,stop}
 }
 function release(i){
  if(slots[i]){slots[i].stop();slots[i]=null}
 }
 function update(index,car,drive){
  if(index<0||index>=slots.length)return
  if(car.finish||car.done){release(index);return}
  const motor=slots[index]??=voice(index)
  motor.drive(car,drive)
 }
 function silence(from=0){
  for(let i=from;i<slots.length;i++)release(i)
 }
 return {update,silence}
}
