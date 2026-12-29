// Store stable model keys. A full ordered bench lets a smaller grid grow again
// without losing the opponents the player picked or introducing duplicate cars.
const garageKey='beiyoo.chaohu.2026.grid.v1'
const roster=$('roster'),sizeControl=$('fieldSize')
const teamTitle=([key,name])=>({mimo:'小米 MiMo',meta:'Meta Llama',stepfun:'阶跃星辰 Step'})[key]||name
const teamIndex=key=>teams.findIndex(row=>row[0]===key)
const teamKey=i=>teams[i][0]
const lapBests=new Map()
let fieldCount=maxGrid,bench=[],draftField=[]
function restoreLineup(){
 let saved
 try{saved=JSON.parse(localGet(garageKey))}catch{}
 chosen=Math.max(0,teamIndex(saved?.team))
 fieldCount=fieldSize(saved?.count)
 const picks=Array.isArray(saved?.picks)?saved.picks.map(teamIndex):[]
 bench=opponentOrder(chosen,[...picks,...shuffledField(chosen)])
}
function storeLineup(){
 localSave(garageKey,{team:teamKey(chosen),count:fieldCount,picks:bench.map(teamKey)})
}
function updateLineup(){
 sizeControl.value=String(fieldCount)
 $('fewer').disabled=fieldCount<=1
 $('more').disabled=fieldCount>=maxGrid
 refreshSprint()
 const track=annual?'年度收卡':tour?'环湖 '+courseKm.lap:'第 '+num(sprintStage)+' 段'
 const lineup=fieldCount===1?'单车计时 · 挑战个人纪录':(fieldCount-1)+' 名对手 · 第 '+(startSlot(fieldCount)+1)+' 位发车'
 $('raceInfo').textContent=track+'　·　'+lineup
 familySetup()
 $('editGrid').title=fieldCount>1?bench.slice(0,fieldCount-1).map(i=>teamTitle(teams[i])).join('、'):'添加对手'
}
function setFieldCount(value){
 fieldCount=fieldSize(value)
 updateLineup();storeLineup()
}
function modelTile(team){
 const button=document.createElement('button'),icon=new Image(),text=document.createElement('span')
 button.type='button';button.setAttribute('aria-label',teamTitle(team));button.title=teamTitle(team)
 icon.alt='';icon.onerror=()=>{icon.hidden=true};icon.src=assets.icons[team[0]]
 text.textContent=team[1]
 button.append(icon,text)
 return button
}
function showOpponents(){
 Array.from($('opponents').children).forEach((b,i)=>{
  b.disabled=i===chosen
  b.setAttribute('aria-pressed',String(draftField.includes(i)))
  b.setAttribute('aria-label',teamTitle(teams[i])+(i===chosen?'，你的赛车':''))
 })
 $('fieldSummary').textContent=draftField.length?'你和 '+draftField.length+' 名对手 · 共 '+(draftField.length+1)+' 辆':'只有你 · 单车计时'
 $('fieldHelp').textContent=draftField.length===maxGrid-1?'已满 10 辆，取消一辆再换人。':'点车标加入或移出，最多选 9 名对手。'
 $('saveGrid').textContent='确认 '+(draftField.length+1)+' 辆'
}
function toggleOpponent(i){
 if(i===chosen)return
 if(draftField.includes(i))draftField=draftField.filter(id=>id!==i)
 else if(draftField.length<maxGrid-1)draftField.push(i)
 else{
  $('fieldHelp').textContent='想选 '+teams[i][1]+'？先点一辆已勾选的赛车把它移出。'
  return
 }
 showOpponents()
}
function mountGarage(){
 restoreLineup()
 for(let i=1;i<=maxGrid;i++)sizeControl.add(new Option(i+' 辆',String(i)))
 $('teamTotal').textContent=teams.length+' 支车队'
 teams.forEach((team,i)=>{
  const player=modelTile(team),rival=modelTile(team)
  player.onclick=()=>selectTeam(i)
  rival.onclick=()=>toggleOpponent(i)
  $('teams').appendChild(player);$('opponents').appendChild(rival)
 })
 $('fewer').onclick=()=>setFieldCount(fieldCount-1)
 $('more').onclick=()=>setFieldCount(fieldCount+1)
 sizeControl.onchange=()=>setFieldCount(Number(sizeControl.value))
 $('editGrid').onclick=()=>{
  draftField=bench.slice(0,fieldCount-1)
  showOpponents()
  roster.showModal();roster.scrollTop=0
 }
 $('shuffleGrid').onclick=()=>{
  const pool=shuffledField(chosen)
  const size=draftField.length||maxGrid-1
  if(pool.slice(0,size).every(id=>draftField.includes(id)))pool.push(pool.shift())
  draftField=pool.slice(0,size)
  showOpponents()
 }
 $('cancelGrid').onclick=()=>roster.close()
 $('saveGrid').onclick=()=>{
  bench=opponentOrder(chosen,[...draftField,...bench])
  setFieldCount(draftField.length+1)
  roster.close()
 }
 roster.onclose=()=>{if(!state.running&&ready)$('editGrid').focus({preventScroll:true})}
 selectTeam(chosen);mode('season')
}
function lapKey(){
 return 'beiyoo.chaohu.2026.solo.fair.'+(annual?'season':tour?'tour':'stage-'+startAt)+(driveManual()?'.manual':'')
}
function soloBest(){
 const key=lapKey()
 const best=lapBests.get(key)??Number(localGet(key))
 return Number.isFinite(best)&&best>0?best:Infinity
}
export function recordSolo(clock){
 if(mixedRun)return '途中更改难度 · 本局不计纪录'
 const best=soloBest()
 if(clock.toFixed(2)===best.toFixed(2))return '追平个人纪录 '+clock.toFixed(2)+' 秒'
 if(clock<best){
  lapBests.set(lapKey(),clock);localSave(lapKey(),clock)
  return Number.isFinite(best)?'刷新纪录 · 快了 '+(best-clock).toFixed(2)+' 秒':'首次完赛 · 个人纪录'
 }
 return '个人纪录 '+best.toFixed(2)+' 秒 · 慢了 '+(clock-best).toFixed(2)+' 秒'
}
mountGarage()
