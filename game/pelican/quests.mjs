import {summitQuest} from './summit.mjs'
import {tidesQuest} from './tides.mjs'
import {reactorQuest} from './reactor.mjs'

// Local rules for each diorama. All timing is simulation time, including
// records and the boss telegraph. A failed gold challenge never locks the exit.
export function prepareQuest(s,{mark,emit,hurt,planar}){
 const {hero:p,level,gems,threats,bubbles,gate}=s
 const {quest}=level
 s.gold=quest!=='echo'
 s.elapsed=0
 s.jumps=0
 s.carry=false
 s.orbit=null
 s.wave=null
 for(const [i,g] of gems.entries()){
  g.homeX=g.x
  g.charge=0
  if(quest==='circuit')g.turn=[3,1,2][i]
 }
 const current=()=>gems[s.taken]
 function closest(items){
  let best=gate,min=Infinity
  for(const o of items){
   const d=planar(o,p)
   if(d<min){best=o;min=d}
  }
  return best
 }
 s.target=()=>{
  const target=s.focus?.()
  if(target)return target
  if(s.ready)return gate
  if(quest==='echo')return closest(threats.filter(m=>m.hp))
  if(quest==='rescue'&&!s.carry)return closest(bubbles)
  if(['lantern','slalom','orbit'].includes(quest))return current()
  return closest(gems.filter(g=>!g.got))
 }
 const prepare=['bloom','kite','lantern'].includes(quest)?summitQuest:
  ['rescue','slalom','flock'].includes(quest)?tidesQuest:reactorQuest
 s.blockExit=false
 s.updateQuest=prepare(s,{mark,emit,hurt,planar})
}
