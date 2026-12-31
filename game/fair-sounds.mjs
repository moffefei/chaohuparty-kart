// Short, non-musical foley. Bake each mono effect only on its first use so
// even a whole row of balloons costs just one Web Audio voice per hit.
function bakeFairCue(kind){
 const {rate,layer,air,bend,pop,finish}=cueTools(ctx)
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
 return finish()
}
