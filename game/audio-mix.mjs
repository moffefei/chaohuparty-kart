// The radio and the game share only a final peak guard. Muting or pausing
// a kart never changes a song's volume preference or playback position.
const effectKey='beiyoo.chaohu.kart.effects.v1'
let effectLevel=80,effectsBus,peakGuard,kartMotor
const cueCache=new Map(),voices=new Set(),recentCues=new Map()
const priorityCues=new Set(['go','tick','hazard','seal','block','hit','finish','chute','hook','jetGold'])
const lightCues=new Set(['coin','click','pop','ring','splash','firework'])
function gameOutput(){
 if(!ctx.createDynamicsCompressor)return ctx.destination
 if(!peakGuard){
  const guard=ctx.createDynamicsCompressor()
  guard.threshold.value=-9
  guard.knee.value=5
  guard.ratio.value=9
  guard.attack.value=.003
  guard.release.value=.16
  guard.connect(ctx.destination)
  peakGuard=guard
 }
 return peakGuard
}
function effectOutput(){
 if(!effectsBus){
  effectsBus=ctx.createGain()
  effectsBus.gain.value=muted?0:effectLevel/100
  effectsBus.connect(gameOutput())
 }
 return effectsBus
}
function armAudio(){
 try{
  ctx??=new AudioContext()
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{} // Keep driving in browsers without Web Audio.
}
function resumeOnGesture(){
 if(ctx&&ctx.state!=='running')armAudio()
}

function stopVoice(v){
 if(!voices.delete(v))return
 const t=ctx.currentTime
 v.gain.gain.setTargetAtTime(0,t,.003)
 v.source.stop(t+.018)
}
function silenceEffects(){
 quietLake()
 kartMotor?.silence()
 for(const v of voices)stopVoice(v)
 recentCues.clear()
}
function soundAllowed(){
 return ctx?.state==='running'&&!muted&&!document.hidden&&!book.open&&!pitOptions.open&&
  !splitBreak.open&&!logbook.open&&!shelf.open
}

// Prioritise gameplay warnings. A dense row of pickups must not steal
// a start signal, a shield impact or the unfolding canopy.
export function cueSlot(active,priority,limit=8){
 if(active.size<limit)return null
 let oldest
 for(const voice of active)if(!oldest||voice.priority<oldest.priority)oldest=voice
 return oldest.priority<=priority?oldest:false
}
function fx(kind,pan=0,pitch=1,level=1){
 if(!soundAllowed()||onTrip&&(journey?.finished?journey.showPaused:journey?.paused))return
 const priority=priorityCues.has(kind)?2:lightCues.has(kind)?0:1
 const now=ctx.currentTime
 const lane=pan<-.18?-1:pan>.18?1:0
 const key=kind+':'+lane
 if(now-(recentCues.get(key)??-1)<(kind==='firework'?.18:priority===0?.062:.04))return
 const oldest=cueSlot(voices,priority)
 if(oldest===false)return
 let buffer=cueCache.get(kind)
 if(!buffer){
  buffer=bakeKartCue(ctx,kind)??bakeFairCue(kind)
  if(!buffer)return
  cueCache.set(kind,buffer)
 }
 if(oldest)stopVoice(oldest)
 recentCues.set(key,now)
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=buffer
 source.playbackRate.value=pitch
 source.connect(gain)
 const stereo=ctx.createStereoPanner?.()
 gain.gain.value=level*(stereo?1:Math.SQRT1_2)
 if(stereo){
  stereo.pan.value=reduce?0:clamp(pan,-.75,.75)
  gain.connect(stereo).connect(effectOutput())
 }else gain.connect(effectOutput())
 const v={source,gain,priority}
 voices.add(v)
 source.onended=()=>{
  voices.delete(v);source.disconnect();gain.disconnect();stereo?.disconnect()
 }
 source.start()
}
function fairSound(kind,pan=0){
 fx(kind,pan,kind==='finish'?1:.98+(state.time%1)*.04)
}
function seatPan(c){
 if(sharedView)return clamp(c.x/7,-.62,.62)
 // Side by side in a wide two-seat race, otherwise use a softer spread.
 if(cars.length===2&&innerWidth<innerHeight*1.22)return c.grid===1?-.23:.23
 return c.grid%2?-.55:.55
}
function seatCue(c,kind){
 fx(kind,seatPan(c),kind==='coin'?1+c.chainSize*.036:1+(c.grid-2)*.022,
  1/Math.pow(cars.length,.31))
}
function motor(on,inputs){
 if(!on||!soundAllowed()){kartMotor?.silence();return}
 kartMotor??=makeKartMotor(ctx,effectOutput())
 const count=inputs?cars.length:1
 for(let i=0;i<count;i++){
  const c=inputs?cars[i]:state,input=inputs?.[i]
  const tunnel=Math.max(featureMix(metroRun,c.s,35),featureMix(lakeRun,c.s,35),featureMix(ridgeRun,c.s,35))
  const throttle=input?input.throttle:driveManual()?(keyboardPedal()?1:padInput.throttle):undefined
  const brake=input?input.brake:held.has('0')||padInput.brake
  kartMotor.update(i,c,{time:c.time,count,reduce,pan:input?seatPan(c):0,tunnel,throttle,brake})
 }
 kartMotor.silence(count)
}

function showEffects(){
 const level=muted?0:effectLevel
 for(const id of ['effectsVolume','splitVolume']){
  $(id).value=level
  $(id).nextElementSibling.textContent=level+'%'
 }
 for(const id of ['pitSound','splitSound']){
  $(id).setAttribute('aria-pressed',String(!muted))
  $(id).textContent='音效　'+(muted?'关':'开')
 }
 $('wave').setAttribute('d',muted?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8M19 5q6 7 0 14')
 $('sound').setAttribute('aria-label',muted?'开启音效':'关闭音效')
}
function changeEffects(value){
 muted=!value
 if(muted)silenceEffects()
 else{effectLevel=value;armAudio()}
 if(effectsBus)effectsBus.gain.setTargetAtTime(value/100,ctx.currentTime,.009)
 showEffects()
}
function saveEffects(){localSave(effectKey,{muted,level:effectLevel})}
function initEffects(){
 document.addEventListener('pointerdown',resumeOnGesture,true)
 document.addEventListener('keydown',resumeOnGesture,true)
 try{
  const pref=JSON.parse(localGet(effectKey))
  if(pref?.level>0&&Number.isFinite(pref.level))effectLevel=Math.min(100,pref.level)
  muted=pref?.muted===true
 }catch{}
 showEffects()
 for(const id of ['effectsVolume','splitVolume']){
  const slider=$(id)
  slider.oninput=()=>changeEffects(Number(slider.value))
  slider.onchange=()=>{saveEffects();fx('click')}
 }
 $('sound').onclick=$('splitSound').onclick=()=>{
  changeEffects(muted?effectLevel:0)
  saveEffects()
  if(!muted)fx('click')
 }
}

// Turn the same travel clock into audible landmarks. Crossing a cue is
// independent of camera direction, frame rate and how many frames are drawn.
function ridePassage(from,to){
 for(const {start} of meetings)if(from<start&&to>=start)fx('bell',-.44,1.17,.48)
 if(reduce)return
 const route=routeArts.find(a=>a.garden&&from>=a.f.start&&to<=a.f.end)
 if(!route)return
 const gap=route.garden.d
 const a=fishingPhase(gap-from,true),b=fishingPhase(gap-to,true)
 if(a<.456&&b>=.456)fx('splash',.48,1.15,.66)
 if(a<.707&&b>=.707)fx('splash',.61,.82,1.12)
}
function shellSounds(from,to){
 if(reduce||!rideNight)return
 for(const shell of rideNight.shells){
  if(shell.at<=from||shell.at>to)continue
  fx('firework',shell.x/rideNight.w*1.4-.7,shell.willow?.83:1.04,shell.heart?1.3:.78)
 }
}
let lakeWash,lakeLoop
function quietLake(){
 if(!lakeLoop)return
 const t=ctx.currentTime
 lakeLoop.gain.gain.setTargetAtTime(0,t,.008)
 lakeLoop.src.stop(t+.05)
 lakeLoop=null
}
function rideAmbience(){
 if(!soundAllowed()||journey.paused||journey.finished){quietLake();return}
 if(!lakeLoop){
  lakeWash??=kartLoop(ctx,'air')
  const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
  src.buffer=lakeWash;src.loop=true;gain.gain.value=0
  filter.frequency.value=1130;filter.Q.value=-5
  src.connect(filter).connect(gain).connect(effectOutput())
  src.onended=()=>gain.disconnect()
  src.start()
  lakeLoop={src,gain}
 }
 const gust=journey.wind>0
 if(lakeLoop.gust===gust)return
 lakeLoop.gust=gust
 lakeLoop.src.playbackRate.setTargetAtTime(gust?.87:.53,ctx.currentTime,.28)
 lakeLoop.gain.gain.setTargetAtTime(gust?.18:.086,ctx.currentTime,.24)
}
