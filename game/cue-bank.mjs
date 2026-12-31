// Bake each event into one mono source. Timing is in seconds, independent of
// the device sample rate and frame rate. The mixer owns stereo and playback.
export function cueTools(ctx){
 const rate=24000,pcm=new Float32Array(rate*1.5)
 let end=0
 function layer(delay,span,gain,attack,fall,sample){
  const start=Math.round(delay*rate),n=Math.round(span*rate)
  for(let i=0;i<n;i++){
   const u=i/n
   pcm[start+i]+=gain*Math.min(1,i/(rate*attack))*Math.pow(1-u,fall)*sample(u)
  }
  end=Math.max(end,start+n)
 }
 // Integrate pitch rather than multiplying time by a changing frequency.
 function bend(delay,span,gain,frequency,attack=.003,fall=2){
  let phase=0
  layer(delay,span,gain,attack,fall,u=>{
   phase+=2*Math.PI*frequency(u)/rate
   return Math.sin(phase)
  })
 }
 // Subtract two low passes for a tunable noise band. Use a separate stream
 // so baking a new asset never consumes randomness from the playing field.
 let seed=58237
 function air(delay,span,gain,cut,attack=.003,fall=2){
  let fast=0,slow=0
  layer(delay,span,gain,attack,fall,()=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const white=seed/2147483648-1
   fast+=cut*(white-fast);slow+=cut*.24*(white-slow)
   return fast-slow
  })
 }
 function pop(delay,pitch){
  bend(delay,.118,.11,u=>pitch*(.3+1.7*Math.exp(-10*u)),.001)
  air(delay,.054,.19,.83,.0008,3)
 }
 function finish(peak){
  if(!end)return null
  if(peak){
   let loudest=0
   for(let i=0;i<end;i++)loudest=Math.max(loudest,Math.abs(pcm[i]))
   if(loudest>0){
    const scale=peak/loudest
    for(let i=0;i<end;i++)pcm[i]*=scale
   }
  }
  const buffer=ctx.createBuffer(1,end,rate)
  buffer.copyToChannel(pcm.subarray(0,end),0)
  return buffer
 }
 return {rate,layer,air,bend,pop,finish}
}

export function bakeKartCue(ctx,kind){
 const {air,bend,pop,finish}=cueTools(ctx)
 // The clapper and two detuned modes die away at different rates. A short
 // body makes a collectible easy to repeat without a trail of ringing.
 function metal(t,pitch,span,level=1){
  air(t,.028,.20*level,.78,.001,3)
  bend(t,span,.10*level,()=>pitch,.002,3.6)
  bend(t,span*.84,.05*level,()=>pitch*1.011,.003,4)
  bend(t,span*.46,.049*level,()=>pitch*2.39,.002,3)
  bend(t,span*.21,.024*level,()=>pitch*3.23,.001,3)
 }
 function knock(t,pitch,level=1){
  bend(t,.132,.12*level,u=>pitch*(.63+1.23*Math.exp(-18*u)),.0018,3.3)
  air(t,.06,.17*level,.57,.001,3)
 }
 switch(kind){
  case 'click':
   knock(0,652)
   return finish(.123)
  case 'tick':
   knock(0,231)
   bend(0,.143,.13,u=>562-32*u,.005,1.25)
   return finish(.167)
  case 'go':
   knock(0,156)
   bend(0,.39,.132,u=>1002-206*Math.exp(-27*u),.004,1.5)
   bend(0,.25,.046,u=>2020-348*Math.exp(-22*u),.007,2)
   air(.011,.29,.16,.4,.064)
   return finish(.24)
  case 'ready':
   air(0,.14,.32,.32,.052)
   knock(.054,316)
   return finish(.157)
  // Both charge sounds fit in the short gap before the release. The gold
  // snap has a second spark; the matching jets are broader, falling sounds.
  case 'chargeBlue':
  case 'chargeGold':{
   const gold=kind==='chargeGold'
   air(0,.109,.24,.52,.035)
   bend(.008,.128,.069,u=>(gold?684:389)+590*u,.036,1.6)
   if(gold)metal(.07,1320,.105,.48)
   return finish(gold?.166:.142)
  }
  case 'jetBlue':
  case 'jetGold':
  case 'boost':{
   const gold=kind==='jetGold',turbo=kind==='boost'
   const span=gold?.64:turbo?.51:.32
   knock(0,gold?118:192)
   bend(0,span,.11,u=>(gold?54:89)+233*Math.exp(-8*u),.013,2.3)
   air(0,span,.57,gold?.18:.34,.032,1.5)
   air(.046,span*.76,.153,.71,.055,1.55)
   if(gold){
    for(const t of [.073,.121,.213,.31])air(t,.07,.132,.85,.002,3)
    bend(.013,.43,.036,u=>924-658*u,.07,2)
   }else if(turbo){
    bend(.021,.36,.05,u=>147+634*u*u,.054)
   }else bend(.012,.215,.037,u=>765-467*u,.02)
   return finish(gold?.317:turbo?.267:.219)
  }
  case 'coin':
   metal(0,1313,.165)
   return finish(.127)
  case 'streak':
   metal(0,1313,.25)
   for(const t of [.047,.097,.155])metal(t,1510+630*t,.2,.59)
   air(.01,.29,.2,.43,.126)
   return finish(.179)
  case 'ring':
   air(0,.24,.26,.38,.049)
   metal(.033,915,.333)
   return finish(.165)
  case 'parcel':
   air(0,.145,.29,.61,.011)
   knock(.012,274)
   knock(.062,421,.7)
   return finish(.168)
  case 'ammo':
   knock(0,253)
   air(.011,.106,.2,.74,.057)
   metal(.075,644,.134,.87)
   return finish(.17)
  case 'bomb':
   pop(0,178)
   air(.006,.31,.33,.38,.05)
   bend(.012,.285,.082,u=>264+826*u-198*u*u,.027)
   return finish(.226)
  case 'blast':
   bend(0,.43,.16,u=>59+161*Math.exp(-16*u),.005,2.1)
   air(.002,.48,.58,.19,.008,2.6)
   air(.025,.16,.157,.72,.006)
   knock(.081,142,.47)
   return finish(.332)
  case 'hit':
   knock(0,160)
   air(.012,.23,.3,.45,.01)
   bend(.018,.24,.076,u=>320-216*u+25*Math.sin(19*u),.005)
   return finish(.244)
  case 'shield':
   air(0,.33,.23,.49,.14)
   bend(0,.32,.092,u=>1098-878*Math.exp(-4*u),.011)
   metal(.155,1284,.249,.56)
   return finish(.178)
  case 'block':
   knock(0,214)
   metal(.013,728,.36)
   bend(.008,.185,.066,u=>195+943*u,.013)
   return finish(.23)
  case 'hazard':
   for(const t of [0,.148]){
    bend(t,.123,.104,u=>648+199*Math.sin(3.1*u),.007,1.12)
    bend(t,.097,.046,u=>1296+398*Math.sin(3.1*u),.008)
   }
   return finish(.191)
  case 'seal':
   bend(0,.297,.1,u=>509-437*u,.006,1.4)
   air(0,.29,.16,.3,.042)
   knock(.189,124)
   return finish(.223)
  case 'clear':
   pop(0,283)
   bend(.028,.193,.058,u=>552+598*u,.012)
   return finish(.173)
  case 'card':
   air(0,.107,.35,.67,.023)
   air(.04,.16,.3,.44,.058)
   metal(.069,1088,.291,.65)
   return finish(.15)
  case 'gate':
   air(0,.27,.28,.26,.088)
   bend(.021,.24,.077,u=>332+558*u,.029)
   metal(.114,851,.317,.64)
   return finish(.179)
  case 'hook':
   knock(0,234)
   metal(.032,756,.164,.85)
   bend(.062,.36,.051,u=>117+322*u*u,.059)
   air(.047,.35,.28,.25,.15)
   return finish(.209)
  case 'chute':
   air(0,.186,.47,.47,.103)
   knock(.105,92)
   air(.108,.51,.45,.16,.009,2.8)
   air(.163,.21,.17,.49,.015)
   return finish(.222)
  case 'bell':
   metal(0,1152,.86)
   metal(.127,1152,.91,.77)
   return finish(.162)
  case 'splash':
   air(0,.42,.53,.33,.011,2.8)
   air(.02,.234,.27,.79,.046)
   for(const [t,f] of [[.012,246],[.103,507],[.142,728],[.248,467],[.346,850]]){
    bend(t,.082,.079,u=>f*(.72+.61*u),.006,2.5)
    air(t,.075,.192,.58)
   }
   return finish(.18)
  case 'firework':
   // Distant bloom, lake reflection, then individually scattered embers.
   bend(0,.46,.119,u=>55+111*Math.exp(-17*u),.012)
   air(0,1.03,.76,.11,.021,3.9)
   air(.097,.74,.35,.18,.072,2.4)
   for(let i=0;i<29;i++){
    const t=.074+.72*((i*53)%29)/29+.011*Math.sin(12*i)
    air(t,.059,.18*(1-t),.64,.001,3)
   }
   return finish(.248)
  default:return null
 }
}
