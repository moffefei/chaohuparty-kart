const cardSet=assets.deck99
const serial99=id=>String(id).padStart(3,'0')
export function cardLabel(id){
 return owned.has(id)?cardRank(id)+' · '+cardSet[id-1].title:'待解锁'
}
function engrave(cls,text){
 const el=document.createElement('span')
 el.className=cls
 if(text)el.textContent=text
 return el
}
function art99(id){
 const c=cardSet[id-1],window99=engrave('picture99')
 const img=new Image()
 img.alt=c.alt||c.title+' · 概念插画'
 img.draggable=false
 img.onerror=()=>{img.replaceWith(engrave('artMissing','画面暂缺'))}
 if(c.photo){
  img.src=assets.photos99[id-85]
  img.style.objectPosition=c.position
 }else{
  const index=(id-1)%12
  img.className='atlas99'
  img.src=assets.sheets99[Math.floor((id-1)/12)]
  img.style.left=(-1-(index%3)*102)+'%'
  img.style.top=(-1-Math.floor(index/3)*102)+'%'
 }
 window99.append(img)
 return window99
}
// The metalwork stays sharp from phone thumbnails to the full-height reader.
const ringTicks=Array.from({length:60},(_,i)=>'<path transform="rotate('+i*6+')" d="M0 -91v'+(i%5?'4':'10')+'"/>').join('')
const seal99='<svg viewBox="-106 -106 212 212" aria-hidden="true">'+
 '<g stroke="currentColor" stroke-width=".9" fill="none"><circle r="101"/><circle r="97"/><circle r="94"/>'+ringTicks+
 '<circle r="78"/><path d="M0 -77 77 0 0 77 -77 0Z M-54 -54H54V54H-54Z"/>'+
 '<path d="M0 -71 19 -20 71 0 19 20 0 71 -19 20 -71 0 -19 -20Z" fill="currentColor"/>'+
 '<circle r="43" fill="var(--enamel)"/><circle r="39"/>'+
 '<g stroke-width="5"><path d="M-13 0v-11a13 13 0 0 1 26 0V0"/></g>'+
 '<rect x="-20" y="-4" rx="4" width="40" height="28" fill="currentColor"/>'+
 '<path stroke="var(--enamel)" stroke-width="5" d="M0 6v9"/><circle cy="6" r="4" fill="var(--enamel)"/></g></svg>'
const wing99='<svg viewBox="0 0 320 48" aria-hidden="true"><g fill="currentColor">'+
 '<path d="M0 11H128L135 18H36ZM55 24H137L144 31H92ZM320 11H192L185 18H284ZM265 24H183L176 31H228Z"/>'+
 '<path d="M160 0 184 19 160 47 136 19Z"/><path fill="var(--enamel)" d="M160 6 177 20 160 39 143 20Z"/><path d="M160 10 163 18 172 20 163 23 160 34 157 23 148 20 157 18Z"/></g></svg>'
function metal99(id,locked){
 const rank=cardRank(id)
 const el=engrave('plate99 '+(locked?'sealed99':''))
 el.dataset.rarity=rank
 const band=engrave('band99')
 band.append(engrave('grade99',rank),engrave('stars99','★'.repeat(5-cardRanks.indexOf(rank))),engrave('sn99','№ '+serial99(id)))
 const rim=engrave('rim99')
 el.append(band,rim)
 return el
}
function sizeTitle(el,title){
 const len=Array.from(title).reduce((n,x)=>n+(x.charCodeAt(0)>255?1:.59),0)
 el.style.setProperty('--title-size',Math.min(9.4,80/len)+'cqw')
}
export function mountPlate(container,id){
 const locked=!owned.has(id),el=metal99(id,locked)
 if(locked){
  const seal=engrave('seal99')
  seal.innerHTML=seal99
  el.append(seal,engrave('lockedLabel','尚未解锁'),engrave('engraved99','CHAOHU  •  2026'))
 }else{
  const c=cardSet[id-1]
  const wing=engrave('wing99')
  wing.innerHTML=wing99
  sizeTitle(el,c.title)
  el.append(art99(id),wing,engrave('name99',c.title),engrave('engraved99',c.en))
 }
 el.append(engrave('class99',cardSeries(id)))
 container.replaceChildren(el)
}
export function mountKnowledge(container,id){
 container.replaceChildren()
 if(!owned.has(id))return
 const c=cardSet[id-1],el=metal99(id,false)
 el.classList.add('knowledge99')
 const sheet=engrave('script99')
 sizeTitle(sheet,c.title)
 sheet.append(engrave('backTitle',c.title),engrave('lesson99',c.summary),engrave('example99',c.detail))
 const box=engrave('practice99')
 box.append(engrave('cue99',c.photo?'打卡提示':'试一试'),document.createTextNode(c.tip))
 sheet.append(box)
 el.append(sheet,engrave('class99',cardSeries(id)))
 container.append(el)
}
function cite99(root,label,url){
 const a=document.createElement('a')
 a.textContent=label+' ↗';a.href=url;a.rel='noopener noreferrer';a.target='_blank'
 root.append(a)
}
export function credits99(root,c){
 cite99(root,'摄影 · '+c.credit.split(' · ')[0],c.imageUrl)
 cite99(root,c.license,c.licenseUrl)
}
