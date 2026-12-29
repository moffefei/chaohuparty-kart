// Keep player identity independent of the sparse GamepadList. An unplugged
// controller leaves a hole; other seats must not move up to take its place.
export function seatDevices(seats,devices){
 const pool=Array.from(devices).filter(d=>d?.connected&&d.mapping==='standard')
 const slots=seats.map(s=>{
  if(s.keyboard)return undefined
  const d=pool.find(p=>p.index===s.index&&p.id===s.id)
  if(d)pool.splice(pool.indexOf(d),1)
  return d
 })
 for(const sameModel of [true,false])for(const [i,s] of seats.entries()){
  if(slots[i]||s.keyboard)continue
  const n=pool.findIndex(d=>!sameModel||s.id===d.id)
  if(n!==-1)slots[i]=pool.splice(n,1)[0]
 }
 return slots
}

export function splitLayout(count,w,h){
 const cols=count===2&&w<h*1.22?1:2,rows=count===2?2/cols:2
 return Array.from({length:cols*rows},(_,i)=>{
  const x=i%cols,y=Math.floor(i/cols)
  const left=Math.round(x*w/cols),top=Math.round(y*h/rows)
  return {left,top,width:Math.round((x+1)*w/cols)-left,height:Math.round((y+1)*h/rows)-top}
 })
}
