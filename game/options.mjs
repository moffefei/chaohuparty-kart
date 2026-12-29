// All competitive modes share the setting. Relay and scenic rides stay automatic.
const pitOptions=$('pitOptions'),phoneLink=$('phoneLink')
const difficultyKey='beiyoo.chaohu.2026.difficulty'
let difficulty=localGet(difficultyKey)==='"easy"'?'easy':'standard',mixedRun=false
const driveManual=()=>difficulty==='standard'&&(!familyMode||splitActive||$('splitSetup').open)
export const keyboardPedal=()=>held.has('w')||held.has('up')||held.has('pedal')
export function throttleHint(){
 if(padInput.index!==null)return padInput.id.startsWith('手机')?'按住手机油门':'按住 '+padLabels().rt+' 给油'
 return mobilePlay?'按住右下角油门':'按住 W 或 ↑ 给油'
}
function drawOptions(){
 $('pitMusic').setAttribute('aria-pressed',musicEnabled)
 $('pitMusic').textContent='音乐　'+(musicEnabled?'开':'关')
 $('pitSound').setAttribute('aria-pressed',!muted)
 $('pitSound').textContent='音效　'+(muted?'关':'开')
 $('pitHint').textContent=(familyMode?'家庭接力自动给油，副驾可助威。':driveManual()?mobilePlay?'按住右下角油门行驶，松开滑行。左手控制方向和刹车，右手加速、投弹。':'按住 W / ↑、手柄 RT / ZR 或手机油门行驶。松开滑行，空格或 A 冲刺。':'自动给油，按正常速度巡航。按刹车、↓ / S 或左扳机减速。')+
  (mixedRun&&cars.length===1&&!familyMode?' 本局已换难度，不计入个人纪录。':'')
}
function showDifficulty(){
 for(const b of document.querySelectorAll('[data-difficulty]'))b.setAttribute('aria-pressed',b.dataset.difficulty===difficulty)
 $('garageDifficulty').hidden=$('pitDifficulty').hidden=familyMode
 $('pedal').hidden=!driveManual()
 $('game').classList.toggle('manualDrive',driveManual())
 if(pitOptions.open)drawOptions()
}
for(const group of document.querySelectorAll('.difficulty')){
 for(const [value,label] of [['easy','低难度 · 自动油门'],['standard','标准 · 手动油门']]){
  const b=document.createElement('button')
  b.textContent=label;b.dataset.difficulty=value
  b.onclick=()=>{
   if(difficulty===value)return
   if(state.running&&!splitActive&&state.time>=0)mixedRun=true
   difficulty=value;localSave(difficultyKey,difficulty)
   showDifficulty();held.clear();clearPad()
   if(splitActive||splitSetup.open){clearSeats();setupReason='';pollSeats()}
  }
  group.append(b)
 }
}
function openOptions(){
 if(splitActive)return pauseSplit()
 if(!state.running||state.done||book.open||manual.open||pitOptions.open||phoneLink.open)return
 quietFair();closePlayer();held.clear();clearPad();cancelDrift(state);motor(false)
 lanePress=undefined;state.nudge=undefined
 $('pitRace').textContent=(familyMode?'家庭接力':annual?'年度进化':tour?'环湖十站':'单站冲刺')+'　'+num(state.stage)+' / 10 · '+gate(state.stage).name+'　'+Math.max(0,state.time).toFixed(1)+' 秒'
 drawOptions()
 pitOptions.showModal();pitOptions.scrollTop=0
}
export function closeOptions(){
 for(const d of [phoneLink,pitOptions])if(d.open)d.close()
}
pitOptions.onclose=()=>{held.clear();clearPad();last=performance.now()}
$('pause').onclick=openOptions
$('pitResume').onclick=()=>pitOptions.close()
$('pitExit').onclick=garage
$('pitRestart').onclick=()=>$('reset').click()
$('pitMusic').onclick=()=>{$('playSong').click();drawOptions()}
$('pitSound').onclick=()=>{$('sound').click();drawOptions()}
$('pitHelp').onclick=()=>manual.showModal()
$('pitBook').onclick=()=>pause()
