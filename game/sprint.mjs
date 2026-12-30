// One route choice for solo sprints and local split-screen races. Never
// use the reading cursor or a driver's rolling stage as the start line.
let sprintStage=0
const sprintDialog=$('sprintDialog'),sprintList=$('sprintList')
const sprintRoute=i=>gate(i).area+' → '+gate((i+1)%map.gates.length).area
const courseKm=courseDistances(stops,map.roadMetres),rideDistance=courseKm.section()
let raceDistance
const sprintLength=i=>courseKm.stages[i]
$('lapDistance').textContent='全程 '+courseKm.lap
export function refreshSprint(){
 $('pickSprint').hidden=familyMode||annual||tour
 for(const name of ['pickSprint','splitRoute']){
  const button=$(name)
  if(!button)continue
  button.querySelector('b').textContent=num(sprintStage)
  button.querySelector('span').textContent=sprintRoute(sprintStage)
  button.querySelector('small').textContent=sprintLength(sprintStage)
  button.setAttribute('aria-label','选择赛段，当前第 '+num(sprintStage)+' 段，'+sprintRoute(sprintStage)+'，'+sprintLength(sprintStage))
 }
}
function showSprints(){
 for(const [i,b] of [...sprintList.children].entries()){
  b.setAttribute('aria-pressed',String(i===sprintStage))
  b.autofocus=i===sprintStage
 }
 sprintDialog.showModal()
 const target=sprintList.children[sprintStage]
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'nearest'})
}
for(let i=0;i<map.gates.length;i++){
 const b=document.createElement('button')
 b.dataset.sprint=i
 const number=document.createElement('b'),route=document.createElement('span'),km=document.createElement('small')
 number.textContent=num(i);route.textContent=sprintRoute(i);km.textContent=sprintLength(i)
 const feature=courseFeatures.find(f=>f.stage===i)
 const lines=document.createElement('div'),title=document.createElement('em')
 const sight=hefeiStops[i].title
 const highlight=i===1?'小洱海咖啡街':feature?.id==='park'?feature.title:feature?.label
 if(highlight){
  const first=document.createElement('span')
  first.textContent=highlight
  title.append(first,' ')
 }
 const second=document.createElement('span')
 second.textContent=sight
 title.append(second)
 lines.append(route,title)
 b.append(number,lines,km)
 b.onclick=()=>{sprintStage=i;updateLineup();sprintDialog.close()}
 sprintList.appendChild(b)
}
$('pickSprint').onclick=showSprints
$('splitRoute').onclick=showSprints
