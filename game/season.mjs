// Season HUD and results. Pickups never open a dialog or change steering.
const buttonE=$('ability')
export function resetSeason(next){
 if(!!next!==!!evo){
  block=-1
  if(!next)restoreLakeside()
 }
 evo=next
 $('game').classList.toggle('annual',!!evo)
 $('forecast').hidden=true
 buttonE.hidden=!evo
 $('seasonRecap').hidden=!evo
}
export function seasonHud(){
 const g=evo.gates[evo.index],m=months[Math.min(11,evo.index)]
 const side=g?Math.sign(g.x):0
 const direction=side<0?'← 左道':side>0?'右道 →':'中道 ↑'
 $('stage').textContent='年度进化 · '+m.month+' 月 ›'
 $('name').textContent='合肥滨湖 · 进化 '+evo.level+'/3'
 $('loot').textContent=m.month+' 月 · '+m.title
 $('read').textContent=g?direction+'　'+raceDistance.label(state.s,g.d):'全年回看 ›'
 const preview=$('forecast')
 preview.hidden=!evo.gates[3].taken||evo.index>=11
 if(!preview.hidden)preview.textContent='后续 '+evo.gates.slice(evo.index+1,evo.index+3).map(o=>o.month+'月'+(o.x<0?'←':o.x>0?'→':'↑')).join(' ')
 if(g&&evo.gates[9].taken&&!g.beeped&&g.d-state.s<48){
  g.beeped=true;fx('gate',side*.94,1+side*.15)
 }
 $('boxtally').textContent=(state.shield?'护盾 '+Math.ceil(state.shield)+'s':evo.chain+' 连收')+' · '+Math.max(0,state.time).toFixed(1)+'s'
 const label=evo.level>1?evo.level+' 重联动':modules2026[evo.gear.indexOf(true)]
 buttonE.disabled=!canDeploy(evo,state)
 buttonE.classList.toggle('firing',evo.active>0)
 const nextGold=pitMonths.find(month=>month>evo.index)
 const action=state.ban>0?'封锁中':!evo.level?(nextGold?'收 '+nextGold+' 月金卡':'未装配')
  :evo.active?label+' '+evo.active.toFixed(1)+'s':evo.charge?label:'收卡充能'
 $('eAction').textContent=action
 const cells=$('eCells').children
 for(let i=0;i<cells.length;i++)cells[i].classList.toggle('charged',evo.charge>i)
 buttonE.setAttribute('aria-label','进化技能 E，'+action+'，能量 '+evo.charge+' 格')
}
function useGear(){
 if(!state.running||state.done||book.open||!deploy(evo,state))return
 fx(evo.gear[2]?'boost':'clear')
 say(['跨道拾币','拦截威胁','加速'].filter((_,i)=>evo.gear[i]).join(' + '))
}
buttonE.onclick=useGear
const seasonPerks={4:'预览后两道门',5:'下次加速只需 3 币',7:'解锁邻道补弹',10:'解锁声道引导'}
export function passMonth(){
 const {charge}=evo,ammo=state.bomb
 const g=crossMonth(evo,state)
 if(!g)return
 if(!g.taken){say('错过 '+g.month+' 月卡 · 赛后可读');return}
 const id=collectMonth(g.month)
 fx('card',0,.94+.012*g.month)
 const gear=modules2026[pitMonths.indexOf(g.month)]
 const notice=[cardLabel(id)]
 if(gear){
  notice.push('已装配'+gear)
  if(canDeploy(evo,state))notice.push(matchMedia('(pointer:coarse)').matches?'点技能释放':'按 E 释放')
 }else{
  notice.push(seasonPerks[g.month]||(evo.charge>charge?'能量 +1':'能量已满'))
  if(state.bomb>ammo)notice.push('连收补弹')
 }
 say(notice.join(' · '))
}
export function seasonScore(){
 $('scoreline').textContent='命中 '+state.kills+' 次 · '+evo.best+' 连收'
 $('medals').innerHTML=modules2026.map((m,i)=>'<div class="'+(evo.gear[i]?'earned':'')+'"><b>'+m+'</b>'+pitMonths[i]+' 月 · '+(evo.gear[i]?'已装配':'未收集')+'</div>').join('')
 $('skillStats').textContent='自己拾取 '+evo.manual+' 币，助手另收 '+evo.extra+' 币。释放 '+evo.uses+' 次，拦截 '+evo.saved+' 次，尾翼加速 '+evo.sprints+' 次。'
 $('skillStats').textContent+=' 漂移喷射 '+state.drift.releases+' 次。'
 $('monthTotal').textContent='知识卡　'+evo.collected+' / 12'
 const grid=$('yearGrid')
 grid.replaceChildren()
 for(const [i,g] of evo.gates.entries()){
  const b=document.createElement('button')
  b.textContent=(g.taken?'✓ ':'')+g.month+'月'
  b.className=g.taken?'got':''
  b.setAttribute('aria-label',g.month+' 月 '+cardLabel(getOffer(11+i))+(g.taken?' 已收集':' 补读'))
  b.onclick=()=>pause(i)
  grid.appendChild(b)
 }
}
