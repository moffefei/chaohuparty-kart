import test from 'node:test'
import assert from 'node:assert/strict'
import {makeKartMotor} from './kart-motor.mjs'
import {raceGrid} from './race.mjs'

// Record Web Audio automation without opening a physical audio device.
function setup(stereo=true){
 const samples=[],voices=[],panners=[],delays=[]
 let changes=0
 const param=()=>({setTargetAtTime(value,time,tau){
  assert.ok(Number.isFinite(value)&&time>=0&&tau>0)
  this.value=value;changes++
 }})
 const node=()=>({connect(to){this.to=to;return to},disconnect(){this.to=null}})
 const ctx={
  currentTime:0,
  createBuffer(channels,n){
   assert.equal(channels,1)
   const pcm=new Float32Array(n)
   samples.push(pcm)
   return {getChannelData:()=>pcm}
  },
  createGain:()=>({...node(),gain:param()}),
  createBiquadFilter:()=>({...node(),frequency:param(),Q:param()}),
  createDelay(){
   const delay={...node(),delayTime:param()}
   delays.push(delay)
   return delay
  },
  createBufferSource(){
   return {...node(),playbackRate:param(),
    start(){assert.ok(this.buffer&&this.loop);voices.push(this)},
    stop(time){assert.ok(time>ctx.currentTime&&!this.end);this.end=time}
   }
  }
 }
 if(stereo)ctx.createStereoPanner=()=>{
  const p={...node(),pan:param()}
  panners.push(p)
  return p
 }
 return {ctx,samples,voices,panners,delays,changes:()=>changes,motor:makeKartMotor(ctx,node())}
}

test('load, braking, boost, boardwalk, drift and flight respond independently without per-frame rescheduling',()=>{
 const {motor,voices,changes,samples,delays}=setup(false)
 const [c]=raceGrid(2,0,1),d={time:0,throttle:0}
 motor.update(0,c,d)
 assert.equal(voices.length,1)
 const motorRate=()=>voices[0].playbackRate.value
 const idle=motorRate()
 c.speed=30;d.throttle=1
 motor.update(0,c,d)
 const cruising=motorRate(),start=changes()
 for(let i=0;i<100;i++)motor.update(0,c,d)
 assert.equal(changes(),start)
 assert.ok(cruising>idle)
 c.drift={slide:.8,level:1}
 motor.update(0,c,d)
 const tyre=voices.at(-1),blueRate=tyre.playbackRate.value
 c.drift.level=2
 motor.update(0,c,d)
 assert.ok(tyre.playbackRate.value>blueRate)
 c.drift.slide=0
 d.brake=true
 motor.update(0,c,d)
 assert.ok(motorRate()<cruising)
 d.brake=false;c.boost=1
 motor.update(0,c,d)
 assert.ok(motorRate()>cruising&&tyre.end)
 d.tunnel=1;c.detour={height:0}
 motor.update(0,c,d)
 assert.equal(delays.length,1)
 assert.ok(delays[0].delayTime.value>0)
 c.detour=null;c.drone={age:1,duration:5}
 motor.update(0,c,d)
 const rotor=voices.at(-1)
 assert.ok(motorRate()<cruising&&!rotor.end)
 c.drone.age=4
 motor.update(0,c,d)
 assert.ok(rotor.end)
 assert.equal(samples.length,6)
 for(const pcm of samples){
  const peak=pcm.reduce((m,x)=>Math.max(m,Math.abs(x)),0)
  const rms=Math.sqrt(pcm.reduce((sum,x)=>sum+x*x,0)/pcm.length)
  assert.ok(peak<1&&rms>.09&&rms<.21)
 }
})

test('four seats share loop buffers and release voices once on finish, pause and restart',()=>{
 const {motor,voices,samples,panners,ctx}=setup()
 const cars=raceGrid(1,0,4),d={count:4,time:1}
 for(const [i,c] of cars.entries())motor.update(i,c,{...d,pan:i%2?.55:-.55})
 assert.equal(voices.length,4)
 assert.equal(samples.length,1)
 assert.notEqual(voices[0].playbackRate.value,voices[1].playbackRate.value)
 assert.deepEqual(panners.map(p=>p.pan.value),[-.55,.55,-.55,.55])
 motor.update(0,cars[0],{...d,reduce:true,pan:-.55})
 assert.equal(panners[0].pan.value,0)
 cars[1].finish=1
 motor.update(1,cars[1],d)
 motor.silence(2)
 assert.ok(!voices[0].end&&voices.slice(1).every(v=>v.end))
 ctx.currentTime=.5
 motor.silence();motor.silence()
 assert.ok(voices[0].end<.55)
 for(const v of voices)v.onended()
 assert.ok(panners.every(p=>!p.to))
 motor.update(0,cars[0],{...d,count:1})
 assert.equal(samples.length,1)
 assert.equal(voices.length,5)
})
