// Short, non-musical foley. Bake each mono effect only on its first use so
// even a whole row of balloons costs just one Web Audio voice per hit.
const fairBuffers=new Map(),fairVoices=new Set()
function bakeFairCue(kind){
 const rate=24000,pcm=new Float32Array(rate*1.5)
 let end=0
 // Layers share a short attack and a curved release. Frequency sweeps use
 // an integrated phase to avoid discontinuities on the rubbery sounds.
 function layer(delay,span,gain,attack,fall,sample){
  const start=Math.round(delay*rate),n=Math.round(span*rate)
  for(let i=0;i<n;i++){
   const u=i/n
   pcm[start+i]+=gain*Math.min(1,i/(rate*attack))*Math.pow(1-u,fall)*sample(u)
  }
  end=Math.max(end,start+n)
 }
 function bend(delay,span,gain,frequency,attack=.003,fall=2){
  let phase=0
  layer(delay,span,gain,attack,fall,u=>{
   phase+=2*Math.PI*frequency(u)/rate
   return Math.sin(phase)
  })
 }
 // A pair of low passes gives the air a broad, tunable band of noise.
 function air(delay,span,gain,cut,attack=.003,fall=2){
  let fast=0,slow=0
  layer(delay,span,gain,attack,fall,()=>{
   const white=Math.random()*2-1
   fast+=cut*(white-fast);slow+=cut*.24*(white-slow)
   return fast-slow
  })
 }
 function pop(delay,pitch){
  bend(delay,.118,.11,u=>pitch*(.3+1.7*Math.exp(-10*u)),.001)
  air(delay,.054,.19,.83,.0008,3)
 }
 switch(kind){
  case 'pop':
   pop(0,460)
   bend(.022,.118,.037,u=>800+1200*u)
   break
  case 'jump':
   bend(0,.45,.078,u=>185+650*u+160*Math.sin(34*u)*(1-u),.009,1.25)
   air(0,.24,.135,.46,.052)
   break
  case 'trick':
   air(0,.36,.24,.56,.117,1.4)
   bend(.035,.34,.038,u=>730+920*Math.sin(Math.PI*u),.085,1.15)
   break
  case 'land':
   bend(0,.18,.12,u=>160-113*u)
   air(0,.24,.25,.34)
   air(.037,.12,.15,.51)
   break
  case 'star':
   bend(0,.48,.055,u=>1380+150*Math.exp(-50*u))
   bend(0,.24,.026,()=>2458)
   air(.008,.3,.07,.74,.021)
   break
  case 'win':
  case 'finish':{
   // Distant cheering, irregular palm strikes and a sliding whistle.
   const span=kind==='finish'?1.35:.72
   air(0,span,.13,.24,.126,1.15)
   for(let i=0;i<36*span;i++){
    const t=Math.random()*(span-.08)
    air(t,.039,.17*(1-t/span),.76,.001,3)
    bend(t,.036,.033*(1-t/span),u=>930-521*u,.001,3)
   }
   for(let i=0;i<8;i++){
    const pitch=229+Math.random()*218,start=Math.random()*.12
    const duration=span*(.53+Math.random()*.35),arc=.46+Math.random()*.46
    let phase=0
    layer(start,duration,.017,.083,1.22,u=>{
     phase+=2*Math.PI*pitch*(.83+arc*Math.sin(3.6*u)+.022*Math.sin(21*u))/rate
     const y=Math.sin(phase)
     // The second and third partials soften as each call falls away.
     return y+(1-u)*y*(Math.cos(phase)+.28*(3-4*y*y))
    })
   }
   bend(.07,.45,.029,u=>1290+700*Math.sin(Math.PI*u)+45*Math.sin(80*u),.048,1.1)
   break
  }
  case 'magnet':
   air(0,.34,.27,.4,.245,1)
   bend(0,.298,.071,u=>146+1110*u*u,.151,1)
   pop(.25,655)
   break
  case 'double':
   for(const t of [0,.098]){
    air(t,.062,.11,.86)
    bend(t,.23,.055,()=>1180+t*3430)
    bend(t,.115,.027,()=>2188+t*5040)
   }
   break
  case 'pulse':
   bend(0,.34,.096,u=>116+396*Math.exp(-7*u)+36*Math.sin(33*u))
   air(.015,.24,.16,.64,.01)
   break
  case 'rocket':
   air(0,.67,.31,.33,.066,1.5)
   air(.05,.51,.128,.76,.145)
   bend(0,.49,.057,u=>79+455*u*u,.021)
   break
  case 'bubble':
   for(let i=0;i<4;i++){
    bend(i*.069,.118,.066,u=>(298+135*i)*(1+1.34*u),.012,1.4)
   }
   break
  case 'clone':
   for(const t of [0,.137]){
    bend(t,.14,.064,u=>545+286*Math.sin(u*5.3)+t*980,.007,1.2)
    bend(t,.138,.02,u=>1030+377*Math.sin(u*5.3)+t*1870,.007)
   }
   break
  default:return null
 }
 const buffer=ctx.createBuffer(1,end,rate)
 buffer.copyToChannel(pcm.subarray(0,end),0)
 return buffer
}

function fadeFairVoice(voice){
 const {gain,source}=voice,t=source.context.currentTime
 gain.gain.setTargetAtTime(0,t,.003)
 source.stop(t+.018)
 fairVoices.delete(voice)
}

export function quietFair(){
 for(const voice of fairVoices)fadeFairVoice(voice)
}

export function fairSound(kind,pan=0){
 if(!ctx||muted||book.open||document.hidden||ctx.state!=='running')return
 const buffer=fairBuffers.get(kind)??bakeFairCue(kind)
 if(!buffer)return
 fairBuffers.set(kind,buffer)
 if(fairVoices.size>=5)fadeFairVoice(fairVoices.values().next().value)
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=buffer
 source.playbackRate.value=.95+Math.random()*.1
 source.connect(gain)
 if(!reduce&&pan&&ctx.createStereoPanner){
  const stereo=ctx.createStereoPanner()
  stereo.pan.value=Math.max(-.68,Math.min(.68,pan))
  gain.connect(stereo).connect(ctx.destination)
 }else gain.connect(ctx.destination)
 const voice={source,gain}
 fairVoices.add(voice)
 source.onended=()=>{fairVoices.delete(voice);source.disconnect();gain.disconnect()}
 source.start()
}
