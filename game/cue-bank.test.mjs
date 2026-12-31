import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {cueSlot} from './audio-mix.mjs'
import {bakeKartCue,cueTools} from './cue-bank.mjs'

// Check generated samples without a browser, media device or audio permission.
const ctx={
 createBuffer(channels,length,sampleRate){
  assert.equal(channels,1)
  const pcm=new Float32Array(length)
  return {pcm,sampleRate,duration:length/sampleRate,copyToChannel(data,channel){
   assert.equal(channel,0)
   pcm.set(data)
  }}
 }
}
const kinds=[
 'tick','go','ready','click','chargeBlue','chargeGold','jetBlue','jetGold','boost',
 'coin','streak','ring','parcel','ammo','bomb','blast','hit','shield','block',
 'hazard','seal','clear','card','gate','hook','chute','bell','splash','firework'
]
const cue=Object.fromEntries(kinds.map(k=>[k,bakeKartCue(ctx,k)]))
function energy({pcm,sampleRate},from=0,to=Infinity){
 const samples=pcm.subarray(Math.round(from*sampleRate),Math.round(to*sampleRate))
 return samples.reduce((sum,v)=>sum+v*v,0)/sampleRate
}

test('event buffers leave headroom, decay to silence and do not click at the edges',()=>{
 assert.equal(bakeKartCue(ctx,'unknown'),null)
 for(const [kind,b] of Object.entries(cue)){
  assert.ok(b.duration>0&&b.duration<=1.5,kind)
  assert.equal(Math.abs(b.pcm[0]),0,kind)
  assert.ok(Math.abs(b.pcm.at(-1))<.0001,kind)
  const peak=b.pcm.reduce((p,v)=>Math.max(p,Math.abs(v)),0)
  assert.ok(peak>=.12&&peak<=.38,kind)
  const rms=Math.sqrt(energy(b)/b.duration)
  assert.ok(rms>.01&&rms<.08,kind)
  assert.ok(energy(b,b.duration-.012)<energy(b)*.01,kind)
 }
})

test('countdown and paired hazard stand out over pickups; stronger jets carry farther',()=>{
 assert.ok(energy(cue.go)>2*energy(cue.tick))
 assert.ok(energy(cue.tick)>energy(cue.coin))
 assert.ok(energy(cue.hazard,0,.08)>.0001)
 assert.equal(energy(cue.hazard,.125,.145),0)
 assert.ok(energy(cue.hazard,.15,.235)>.0001)
 assert.ok(cue.chargeBlue.duration<.2&&cue.chargeGold.duration<.2)
 assert.ok(cue.jetBlue.duration<cue.jetGold.duration)
 assert.ok(energy(cue.jetGold)>energy(cue.jetBlue))
 assert.ok(energy(cue.bell,.32,.48)>0)
 assert.ok(energy(cue.firework,.42,.72)>0)
})

test('shared foley layers preserve delay and unnormalised gain when no peak is requested',()=>{
 const kit=cueTools(ctx)
 kit.layer(.02,.06,.01,.001,1,()=>1)
 kit.layer(.02,.06,.02,.001,1,()=>1)
 const b=kit.finish()
 assert.equal(energy(b,0,.02),0)
 assert.equal(b.duration,.08)
 const peak=b.pcm.reduce((p,v)=>Math.max(p,v),0)
 assert.ok(peak>.029&&peak<=.03)
})

test('party gifts, cheering and the podium still use the shared audio sample rate',()=>{
 const code=readFileSync(new URL('./fair-sounds.mjs',import.meta.url),'utf8')
 const bake=runInNewContext(code+'\nbakeFairCue',{ctx,cueTools})
 for(const kind of ['pop','jump','trick','land','star','win','finish','magnet','double','pulse','rocket','bubble','clone']){
  const b=bake(kind)
  assert.ok(b.pcm.every(Number.isFinite)&&b.pcm.some(v=>Math.abs(v)>.01),kind)
  assert.ok(b.duration>0&&b.duration<=1.5)
 }
 assert.equal(bake('missing'),null)
})

test('crowded pickups yield to critical cues, preserving older warnings',()=>{
 const active=new Set([{priority:2},{priority:0},{priority:1},{priority:0}])
 assert.equal(cueSlot(active,1),null)
 assert.equal(cueSlot(active,2,4),Array.from(active)[1])
 for(const v of active)v.priority=2
 assert.equal(cueSlot(active,0,4),false)
 assert.equal(cueSlot(active,2,4),Array.from(active)[0])
})
