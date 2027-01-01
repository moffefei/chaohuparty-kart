import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const here=fileURLToPath(new URL('.',import.meta.url))
const read=name=>fs.readFileSync(join(here,name),'utf8')

// No network dependency, even when opening the exported file from disk.
// Share the same pinned Three.js build as the kart, without importing the car
// catalogue, photo collection or audio tracks into the adventure.
export function buildPelican({three,core,logo,mark,license}){
 const program=['journey','summit','tides','reactor','quests','rules','models','hero','heritage','future','terrain','lake','overlook','garden',
  'lake-props','city-props','hazards','objects','rush','craft','trail','flume','airway','encounters','pursuit','controls','pad','sprint','game']
  .map(name=>read(name+'.mjs').replace(/^import \{\w+\} from '\.\/(quests|summit|tides|reactor)\.mjs'$/gm,'')).join('\n')
 const slots={program,skin:read('skin.css'),logo,mark,home:'drive.html',
  imports:JSON.stringify({imports:{three,'engine-core':core}})}
 const html=read('page.html').replace(/@@(\w+)@@/g,(_,key)=>slots[key])
 if(/@@\w+@@|file:\/\/\//.test(html))throw Error('Unexpected path in pelican game')
 const result=html+'\n<!-- Three.js\n'+license+'\n-->\n'
 fs.writeFileSync(join(here,'../../pelican.html'),result)
 console.log('Built pelican.html ('+Buffer.byteLength(result)+' bytes)')
}
