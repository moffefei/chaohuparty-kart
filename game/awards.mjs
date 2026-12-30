// Single-driver heats stop at the player's finish. Never infer the medals of
// competitors still racing. Local simultaneous heats already have every time.
export function awardsFor(order,player,mode,leg=0,lastLeg=false){
 if(mode==='local'){
  const top=order.filter(c=>c.finish>0&&c.finish<=3).sort((a,b)=>a.finish-b.finish)
  return {title:'P'+top[0].grid+' 夺冠！',mode,drivers:top,rank:1}
 }
 if(mode==='relay')return {title:lastLeg?'全家到站！':'第 '+leg+' 棒完成！',mode,drivers:[player],rank:0,lastLeg}
 if(order.length===1)return {title:'计时完成！',mode:'time',drivers:[player],rank:0}
 const rank=player.finish
 return {title:['','冠军！','亚军！','季军！'][rank]||'第 '+rank+' 名完赛',mode:'solo',drivers:[player],rank}
}

// A lakeside illustrated podium. Each driver uses the actual team paint and
// insignia. Keep the illustration out of the WebGL scene and its render loop.
function awardPoster(plan){
 const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const paints=['#ffdc44','#ff665b','#00c7aa','#5065fe','#ff9541']
 const trim=['blue','gold','silver','bronze']
 const finish=n=>trim[n]||trim[0]
 const gradient=(id,colors,vertical=false)=>`<linearGradient id="cup-${id}" x2="${vertical?0:1}" y2="${vertical?1:0}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
 const defs=`<defs>
  ${gradient('sky',['#1260e9','#26b6ff','#a7edff','#fff2b8'],true)}
  ${gradient('lake',['#6adede','#19bcdf','#087ee0'],true)}
  ${gradient('blue',['#1364cd','#298cff','#1151b5'])}
  ${gradient('gold',['#ee8903','#ffdc3c','#fff495','#ffcd20','#e57a04'])}
  ${gradient('silver',['#809fc6','#d1e6ff','#fff','#bcddff','#7699c6'])}
  ${gradient('bronze',['#d56a31','#ffa659','#ffdea5','#ffac62','#d05f24'])}
  ${gradient('suit',['#fff','#f8fbff','#b0caeb'],true)}
  ${gradient('glass',['#4979a5','#152f59','#041430','#194568'],true)}
  <pattern id="cup-check" patternUnits="userSpaceOnUse" width="32" height="32"><path fill="#082760" d="M0 0h32v32H0z"/><path fill="#fff" d="M0 0h16v16H0zM16 16h16v16H16z"/></pattern>
  <path id="cup-star" d="M0-16 5-5 17-5 8 3 11 15 0 9-11 15-8 3-17-5-5-5Z"/>
  <path id="cup-shine" d="M0-20Q1-1 14 0Q1 1 0 20Q-1 1-14 0Q-1-1 0-20"/>
 </defs>`
 function wheel(){
  return `<g transform="translate(567 298) rotate(8)" stroke="#3875ad" fill="none">
   <path stroke-width="9" d="M-32 72 0 0 32 72"/><circle r="80" stroke-width="5" stroke="#faf3d6"/>
   <circle r="67" stroke="#ff946d" stroke-width="3"/>${many(16,i=>`<g transform="rotate(${i*22.5})">
    <path d="M0 0 0-80-26-62" stroke-width="2" stroke="#fff"/>
    <g transform="translate(0 -82) rotate(${-8-i*22.5})"><rect x="-8" y="-3" width="16" height="14" rx="5" stroke="none" fill="${paints[i%5]}"/><rect x="-6" y="-1" width="12" height="6" rx="2" stroke="none" fill="#fff"/></g>
   </g>`)}
   <circle r="15" fill="#ff9c35" stroke="white" stroke-width="4"/><use href="#cup-star" fill="white" stroke="none" transform="scale(.55)"/>
  </g>`
 }
 function shore(){
  return `<rect width="640" height="382" fill="url(#cup-sky)"/>
   <g fill="#fff9dc" opacity=".16" transform="translate(320 302)">${many(24,i=>`<path transform="rotate(${i*15})" d="M0 0 -32-430H32Z"/>`)}</g>
   <path fill="#fff" opacity=".9" d="M0 195Q26 154 57 195Q96 181 107 212Q149 209 167 230H0ZM640 168Q620 154 601 174Q589 138 555 156Q541 166 543 177Q497 167 478 204H640Z"/>
   <path fill="#91cbe3" d="M0 308 89 282 145 305 190 282 235 297 376 250 432 284 499 257 640 305V378H0Z"/>
   <g fill="#6aa7d1">${many(31,i=>`<rect x="${i*22}" y="${278+i*19%58}" width="${10+i*13%20}" height="84"/>`)}</g>
   ${wheel()}
   <g stroke="white" fill="none">
    ${many(9,i=>`<path stroke-width="2" d="M${-18+i*11} 324L88 ${224+i*10}  ${215-i*14} 324"/>`)}
    <path stroke="#4a8fbc" stroke-width="16" d="M75 364 88 220 101 364M201 364V330"/>
    <path stroke-width="8" d="M72 364 86 220 98 364"/>
    <path stroke="#367ca3" stroke-width="14" d="M0 333H260"/><path stroke-width="7" d="M0 325H260"/>
   </g>
   <path d="M0 360Q13 341 39 352T106 356L300 363 496 355Q520 337 566 354T640 348V372H0" fill="#3daf9b"/>
   <path d="M0 365H640V530H0Z" fill="url(#cup-lake)"/>
   <g stroke-linecap="round" stroke="white" opacity=".65">${many(45,i=>`<path stroke-width="${2+i%3}" d="M${i*83%640} ${369+i*27%96}h${7+i*7%32}"/>`)}</g>
   <path fill="#186abc" d="M0 473Q320 403 640 473V530H0Z"/><path fill="#0d419d" d="M0 487Q320 411 640 487V530H0Z"/>
   ${[-1,1].map(dir=>`<g transform="translate(${dir===1?0:640} 0) scale(${dir} 1)">
    <path fill="none" stroke="#114883" stroke-width="3" d="M-10 55Q85 78 207-4"/>
    ${many(7,i=>`<path transform="translate(${i*30-3} ${57+3*i-2*i*i}) rotate(${6-i*7})" d="M0 0H28L16 37Z" fill="${paints[i%5]}"/>`)}
    <g transform="translate(21 465) rotate(-26)"><path stroke="#062e73" stroke-width="7" d="M0 94V-48"/>
     <path fill="url(#cup-check)" stroke="#0d4184" stroke-width="3" d="M1-46C38-58 68-25 109-43V21C71 39 36 6 1 18Z"/>
    </g>
   </g>`).join('')}`
 }
 function sparkle(){
  return many(50,i=>{
   const x=(i*103+32)%640,y=(i*47+51)%394
   if(x>162&&x<478&&y<104)return ''
   const color=[...paints,'#fff'][i%6]
   return `<g transform="translate(${x} ${y}) rotate(${i*71})"><rect x="-5" y="-9" width="${i%3+7}" height="${i%5+13}" rx="2" fill="${color}" class="toss" style="animation-delay:${i%10*.09}s"/></g>`
  })+[[60,113,1],[176,160,.76],[516,118,1],[484,182,.65],[122,249,.65],[534,249,.6]].map(([x,y,k])=>`<use href="#cup-shine" transform="translate(${x} ${y}) scale(${k})" fill="#ffffe6"/>`).join('')
 }
 function trophy(){
  return `<g stroke="#a95411" stroke-width="3.4" fill="url(#cup-gold)">
   <path fill="none" stroke="#c87415" stroke-width="10" d="M-21-71H-38Q-39-42-13-41M21-71H38Q39-42 13-41"/>
   <path fill="none" stroke="#ffdf48" stroke-width="6" d="M-21-72H-38Q-39-43-13-42M21-72H38Q39-43 13-42"/>
   <path d="M-26-77Q-26-39-6-32V-11L-19-6H19L6-11V-32Q26-39 26-77Z"/>
   <rect x="-30" y="-80" width="60" height="8" rx="4"/>
   <rect x="-23" y="-8" width="46" height="13" fill="#11336b" stroke="#082445" rx="3"/>
   <path stroke="#fffab7" d="M-17-69Q-17-55-11-49" fill="none"/>
   <use href="#cup-star" transform="translate(0 -55) scale(.72)" fill="#ffef91" stroke="#db8910"/>
   <use href="#cup-shine" transform="translate(26 -76) scale(.79)" fill="white" stroke="none"/>
  </g>`
 }
 function glove(pose){
  const shape={
   peace:'M-14 11Q-25-8-12-9L-19-28C-22-39-10-42-7-32L0-14 6-35C8-44 20-41 18-32L12-9Q23-6 16 9L10 16H-10Z',
   wave:'M-12 15Q-25 3-26-6C-27-13-19-13-16-8L-13-4-17-23C-19-32-10-33-8-25L-5-15-6-31C-6-39 4-40 4-32L5-15 9-27Q14-34 18-26L15-11Q24-19 23-8Q21 6 11 15Z',
   thumb:'M-14 11Q-22-9-10-13L-5-26C-1-39 11-28 5-14Q23-19 21-8L17 8Q16 15 7 15H-10Z',
   fist:'M-16 10Q-22-4-17-12Q-12-18-6-15Q-1-20 5-15Q15-17 17-10Q23 2 13 12L7 16H-10Z'
  }
  return `<path d="${shape[pose]||shape.fist}" fill="url(#cup-suit)" stroke-width="3.8"/>
   <path d="M-16-4Q1-10 3-2Q3 2-6 3M13-9V-4M6-12V-6" stroke-width="2.1" fill="none" stroke="#6584a8"/>`
 }
 function racer(car,place,pose,tilt,partner=false){
  const [key,,paint]=teams[car.id],color=partner?'#ff732e':cssColor(paint)
  const happy=pose==='thumb'?'<path d="M-30 0Q-24-10-15 0M30-8 15 0 30 3"/>':'<path d="M-32 0Q-24-14-15 0M15 0Q24-14 32 0"/>'
  function arm(dir){
   const lift=dir===1?pose==='relay'?'wave':pose:place===1?'fist':null
   const hand=lift==='cup'?[89,-128]:lift?[76,-113]:[50,-52]
   const d=lift?`M29-80Q59-76 ${hand[0]} ${hand[1]}`:'M28-81Q66-84 50-52'
   return `<g transform="scale(${dir} 1)">
    <path d="${d}" fill="none" stroke-width="32"/><path d="${d}" fill="none" stroke-width="24" stroke="url(#cup-suit)"/>
    <g transform="translate(${hand.join(' ')}) rotate(${lift?16:180})">
     <rect x="-15" y="8" width="30" height="12" rx="4" fill="${color}" stroke-width="3"/>
     ${lift==='cup'?trophy():''}${glove(lift)}
    </g></g>`
  }
  return `<g stroke="#0c2b57" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="url(#cup-suit)">
   ${[-1,1].map(dir=>`<g transform="scale(${dir} 1)">
    <path d="M0-40H30L34-12Q22-5 6-9L0-21Z" fill="${color}"/>
    <path d="M8-16H33Q50-15 46-1H7Z"/><path fill="${color}" d="M8-10H20L25-3H8Z" stroke="none"/>
   </g>`).join('')}
   ${arm(-1)}${arm(1)}
   <path d="M-30-94Q-40-75-31-36Q0-25 31-36Q40-75 30-94Z"/>
   <path d="M-33-75-23-71-21-42-31-44ZM33-75 23-71 21-42 31-44Z" fill="${color}" stroke="none"/>
   <path d="M-31-45Q0-39 31-45L31-35Q0-27-31-35Z" fill="#112e50" stroke-width="2"/>
   <rect x="-7" y="-43" width="14" height="9" rx="2" fill="#ffb633" stroke="none"/>
   ${place===2||place===3?`<path d="M-18-91 0-65 18-91" stroke="#ee4546" fill="none" stroke-width="9"/>
    <circle cy="-57" r="16" fill="url(#cup-${finish(place)})" stroke-width="2.8"/>
    <use href="#cup-star" fill="#fffadc" stroke="none" transform="translate(0 -58) scale(.65)"/>`:
    `<image href="${assets.icons[key]}" x="-12" y="-71" width="24" height="24"/>`}
   <g transform="translate(0 -134) rotate(${tilt})">
    <path stroke-width="5" d="M-65 5C-66-80 66-80 65 5Q64 61 0 57Q-64 61-65 5Z"/>
    ${[-1,1].map(dir=>`<g transform="scale(${dir} 1)">
     <path stroke="none" d="M10-56Q22-55 29-50L33 45 19 53Z" fill="${color}"/>
     <path d="M32-48 40 40" stroke="#ff9725" stroke-width="3"/>
     <circle cx="61" cy="10" r="12" fill="${color}"/><circle cx="62" cy="10" r="6" fill="#ffd065" stroke-width="2.5"/>
    </g>`).join('')}
    <path d="M-58-1C-57-22-35-24 0-24S57-22 58-1Q61 39 0 38Q-61 39-58-1Z" fill="url(#cup-glass)"/>
    <path d="M-50 0Q-48-17-15-16" stroke="#9fe6ff" stroke-width="5" fill="none"/>
    <path d="M42 26Q53 19 53 10" stroke="#529bc9" stroke-width="3" fill="none"/>
    <g transform="translate(0 11)" stroke="#afffff" stroke-width="6" fill="none">${happy}</g>
    <path d="M-38 19h10m56 0h10" stroke="#ff9e97" stroke-width="4"/>
    <path d="M-9 47H9" stroke="#557496" stroke-width="3"/>
    <ellipse cx="-28" cy="-38" rx="13" ry="5" transform="rotate(-20 -28 -38)" fill="#fff" opacity=".86" stroke="none"/>
   </g>
  </g>`
 }
 function plinth(x,y,width,n,name,driver){
  const half=width/2,medal=n>0&&n<=3
  const paint=`url(#cup-${finish(n)})`
  const labelSize=Math.min(34,(width-21)/(name.length*.68))
  return `<g transform="translate(${x} ${y})">
   <path fill="${paint}" stroke="#082b68" stroke-width="5" d="M${-half} 17H${half}V220H${-half}Z"/>
   <path d="M${15-half} -11H${half-15}L${half} 18H${-half}Z" fill="#fcfeff" stroke="#082b68" stroke-linejoin="round" stroke-width="5"/>
   <ellipse fill="#133664" opacity=".34" rx="62" ry="8" cy="4"/>
   <g class="podiumPop">${driver}</g>
   ${medal?`<text x="0" y="83" font-size="68" text-anchor="middle" font-weight="1000" font-family="Arial,sans-serif" font-style="italic" fill="#0a3577" stroke="white" stroke-width="4" paint-order="stroke">${n}</text>
   ${[-1,1].map(dir=>`<g transform="scale(${dir} 1)" fill="#184781">
    <path d="M29 83Q54 75 56 46" fill="none" stroke="#184781" stroke-width="3"/>
    ${many(4,i=>`<path transform="rotate(${-i*15} 13 40) translate(42 77)" d="M-4 0Q-8-9-3-14Q3-7-4 0Q2-6 11-5Q6 2-4 0"/>`)}
   </g>`).join('')}`:''}
   <g transform="translate(0 ${medal?93:35})">
    <rect x="${4-half}" y="0" width="${width-8}" height="52" rx="5" fill="#082964"/>
    <text y="36" font-weight="950" text-anchor="middle" font-size="${labelSize}" fill="white">${name}</text>
   </g>
  </g>`
 }
 function stage(){
  const {rank,drivers,mode,lastLeg}=plan,first=drivers[0]
  const pose=n=>['wave','cup','peace','thumb'][n]||'wave'
  if(mode==='local'){
   const two=drivers.length===2
   return drivers.map(c=>{
    const n=c.finish,x=two?(n===1?439:201):[0,320,114,526][n]
    const y=[0,334,356,370][n],scale=n===1?1.03:.88
    const who='P'+c.grid
    return plinth(x,y,two?232:204,n,who,`<g transform="scale(${scale})">${racer(c,n,pose(n),n===2?-7:7)}</g>`)
   }).reverse().join('')
  }
  if(mode==='relay'){
   const duo=`<g transform="translate(-100 0) scale(1.28)">${racer(first,0,'relay',7)}</g>
    <g transform="translate(100 0) scale(-1.28 1.28)">${racer(first,0,'relay',7,true)}</g>
    <use href="#cup-star" transform="translate(0 -202) scale(1.4)" fill="#ffdc43" stroke="#fff" stroke-width="3"/>`
   return plinth(320,407,380,0,lastLeg?'全家一起赢！':'击掌，换你啦！',duo)
  }
  const medal=rank>=1&&rank<=3
  const caption=mode==='time'?first.clock.toFixed(2)+' 秒':teams[first.id][1]
  return plinth(320,medal?371:413,306,rank,caption,`<g transform="scale(${rank===1?1.19:1.28})">${racer(first,rank,pose(rank),rank===2?9:-8)}</g>`)
 }
 return `<svg class="podiumScene" viewBox="0 0 640 530" aria-hidden="true" focusable="false">${defs}${shore()}${sparkle()}${stage()}</svg>`
}
function showAwards(dialog,plan){
 const art=dialog.querySelector('.awardArt')
 // Only the active dialog owns SVG paint servers, even after a mode switch.
 art.innerHTML=awardPoster(plan)
 dialog.querySelector('h1').textContent=plan.title
 dialog.dataset.award=plan.mode
 dialog.dataset.place=plan.rank
 dialog.showModal()
 dialog.querySelector('.awardBody').scrollTop=0
 dialog.querySelector('.scoreSheet').scrollTop=0
 dialog.addEventListener('close',()=>{if(!dialog.open)art.replaceChildren()},{once:true})
}
