export function validateCards(cards){
 if(cards.length!==99||new Set(cards.map(c=>c.title)).size!==99)throw Error('Expected 99 different cards')
 const required=['title','en','summary','detail','tip','source','url']
 cards.forEach((c,i)=>{
  if(c.id!==i+1||required.some(k=>!c[k]?.trim())||!/^https:\/\//.test(c.url)||/<\/script/i.test(JSON.stringify(c)))throw Error('Invalid card '+(i+1))
  if(i>=84&&(c.photo!==c.id+'.jpg'||!c.credit||!c.alt||!c.imageUrl?.startsWith('https://')||!c.licenseUrl?.startsWith('https://')))throw Error('Missing photo credits '+c.id)
 })
}
