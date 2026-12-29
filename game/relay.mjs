let familyMode=false,playerCount=2,assisted=true
const legs=[]
function familySetup(){
 $('gridRow').hidden=familyMode
 $('relayRow').hidden=!familyMode
 $('startText').textContent=familyMode?'开始接力':'开始竞速'
 $('assist').setAttribute('aria-pressed',String(assisted))
 $('assist').textContent=assisted?'辅助开':'辅助关'
 $('assist').title='松开方向时向前方的硬币和芯片靠拢'
 Array.from($('relaySize').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(playerCount===i+2)))
 if(familyMode)$('raceInfo').textContent=playerCount+' 人轮流 · 每人一站 · 一起攒星'
}
Array.from($('relaySize').children).forEach((b,i)=>b.onclick=()=>{playerCount=i+2;familySetup()})
$('assist').onclick=()=>{assisted=!assisted;familySetup()}
function handover(){
 $('nextAssist').setAttribute('aria-pressed',String(assisted))
 $('nextAssist').textContent='下一棒 · 方向辅助'+(assisted?'已开':'已关')
}
$('nextAssist').onclick=()=>{assisted=!assisted;handover();familySetup()}
export function relayResult(){
 const lastLeg=legs.length+1===playerCount
 legs.push({time:state.clock,coins:state.collectedCoins,streaks:state.streaks,score:fairScore(fair),gifts:fair.gifts,tricks:fair.tricks,pops:fair.pops,stars:fair.stars})
 $('nextAssist').hidden=lastLeg;handover()
 const total=relayTotals(legs)
 $('resultTitle').textContent=lastLeg?'全家到站！':'第 '+legs.length+' 棒完成！'
 $('scoreline').textContent='合力收集 '+total.coins+' 枚币 · 连收冲刺 '+total.streaks+' 次 · 共 '+total.time.toFixed(1)+' 秒'
 $('standings').replaceChildren(...legs.map((item,i)=>{
  const li=document.createElement('li'),stat=document.createElement('em')
  stat.textContent=item.score+' ★ · '+item.coins+' 币 · '+item.time.toFixed(1)+' 秒'
  li.append('第 '+(i+1)+' 棒 · '+gate(i).area,stat)
  if(i===legs.length-1)li.className='mine'
  return li
 }))
 $('again').textContent=lastLeg?'再接力':'交给第 '+(legs.length+1)+' 棒'
}
