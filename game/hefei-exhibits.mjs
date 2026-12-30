// Offsets are in scene units, measured from the gate of the corresponding stage.
export const hefeiStops=[
 {title:'合肥人造太阳',offset:862},
 {title:'长临河剪纸',offset:908},
 {title:'姥山岛空中邮路',offset:535},
 {title:'芦溪白鹭',offset:550},
 {title:'巢湖银鱼',offset:485},
 {title:'柘皋早茶',offset:1720},
 {title:'银屏山白牡丹',offset:615},
 {title:'槐林织网',offset:475},
 {title:'庐江白云春毫',offset:1050},
 {title:'三河米饺',offset:339}
]
export function hefeiNameAt(s){
 return hefeiStops.find(({offset},i)=>{
  const ahead=stops[i]+offset-s
  return ahead>=-10&&ahead<112
 })?.title
}
function exhibitPlate(i,title){
 return texture((c,w,h)=>{
  c.fillStyle='#092c65';c.fillRect(0,0,w,h)
  c.fillStyle='#ffcd3c'
  c.beginPath();c.moveTo(0,0);c.lineTo(210,0);c.lineTo(158,h);c.lineTo(0,h);c.fill()
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#0a285c';c.font='italic 900 114px Arial';c.fillText(num(i),90,112)
  c.fillStyle='#fffdf1';c.font='900 124px "PingFang SC",sans-serif';c.fillText(title,598,115,768)
 },1024,208)
}
export function buildHefeiExhibits(){
 const builders=[hefeiScience,hefeiScience,hefeiScience,hefeiNature,hefeiNature,hefeiFood,hefeiNature,hefeiNature,hefeiFood,hefeiFood]
 for(const [i,{offset,title}] of hefeiStops.entries()){
  const d=stops[i]+offset,p=group(world),base=group(locate(group(p),d),-19.5)
  base.rotation.y=.49
  cylinder(base,navy,0,-1,0,7.05,6.9)
  cylinder(base,0x008fc8,0,1.9,0,7.24,1.32)
  cylinder(base,gold,0,2.58,0,7.36,.26)
  cylinder(base,0xfff1c5,0,2.78,0,7.14,.22)
  builders[i](i,group(base,0,2.89))
  box(base,navy,0,2.24,7.18,13.1,2.96,.6)
  mesh(base,plane,exhibitPlate(i,title),0,2.24,7.5,12.9,2.72,1)
  batch(p);p.visible=false;sights.push({p,d,exhibit:true})
 }
}
