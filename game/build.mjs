import {validateCards} from './validate-cards.mjs'
import {buildPelican} from './pelican/build.mjs'
import {geographicTrack} from './geo/track.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const read=f=>fs.readFileSync(f,'utf8')
const data=(mime,content)=>'data:'+mime+';base64,'+Buffer.from(content).toString('base64')
const lib='../node_modules/three/'
const core=data('text/javascript',read(lib+'build/three.core.min.js'))
const three=data('text/javascript',read(lib+'build/three.module.min.js').replaceAll('./three.core.min.js','engine-core'))
const brand=name=>data('image/svg+xml',read('../brand/'+name+'.svg').replace('<svg ',name==='beiyoo-ai'?'<svg width="2016" height="864" ':'<svg width="1448" height="1448" '))
const assets=Object.fromEntries(['tree','lake','deck-a','deck-b'].map(k=>[k,data('image/webp',fs.readFileSync(k+'.webp'))]))
assets.deck99=['foundations','products','startups','lake'].flatMap(name=>JSON.parse(read('cards99/'+name+'.json')))
validateCards(assets.deck99)
assets.sheets99=Array.from({length:7},(_,i)=>data('image/webp',fs.readFileSync('cards99/art/'+(1+i*12)+'.webp')))
assets.photos99=assets.deck99.slice(84).map(c=>data('image/jpeg',fs.readFileSync('cards99/photos/'+c.photo)))
assets.music=['race','trip','fair'].map(track=>data('audio/mpeg',fs.readFileSync('audio/'+track+'.mp3')))
assets.icons=Object.fromEntries(fs.readdirSync('logos').sort().filter(k=>k.endsWith('.svg')).map(k=>[k.slice(0,-4),data('image/svg+xml',read('logos/'+k).replaceAll('"1em"','"256"'))]))
const radius=data('text/javascript',read(lib+'examples/jsm/geometries/RoundedBoxGeometry.js'))
const insert={options:read('options.html'),player:read('player.html'),dispatches:read('dispatches.json'),assets:JSON.stringify(assets),imports:JSON.stringify({imports:{three,radius,'engine-core':core}}),cup:read('cup.css')+'\n'+read('season.css')+'\n'+read('trip.css')+'\n'+read('blockade.css')+'\n'+read('checkpoints.css')+'\n'+read('lineup.css')+'\n'+read('ride.css')+'\n'+read('fair.css')+'\n'+read('sprint.css')+'\n'+read('split.css')+'\n'+read('shared.css')+'\n'+read('deck.css')+'\n'+read('options.css')+'\n'+read('awards.css'),modelYear:read('model-year.json'),months:read('months.json'),license:read(lib+'LICENSE')+'\n'+read('logos/LICENSE'),logo:brand('beiyoo-ai'),mark:brand('mark-blue'),geoCredits:read('geo/credits.txt'),track:JSON.stringify(geographicTrack()),stages:read('stages.json'),program:['mobile-view.mjs','course-features.mjs','grade.mjs','scene.mjs','course-art.mjs','metro.mjs','chaohusaurus.mjs','aqua-tunnel.mjs','ridge-tunnel.mjs','park-coaster.mjs','horizon.mjs','landforms.mjs','crossings.mjs','kart.mjs','jet-art.mjs','race.mjs','race-map.mjs','pads.mjs','veto.mjs','drift.mjs','paddock.mjs','hefei.mjs','hefei-districts.mjs','hefei-exhibits.mjs','hefei-science.mjs','hefei-nature.mjs','hefei-food.mjs','shore-route.mjs','drone-spots.mjs','drone-art.mjs','drone-view.mjs','canopy.mjs','sightseeing.mjs','lake-cafes.mjs','pier-rules.mjs','pier-pavilion.mjs','pier-angler.mjs','pier-garden.mjs','shore-art.mjs','evolution.mjs','evo-art.mjs','marshal-gull.mjs','blockade.mjs','checkpoints.mjs','ride-rules.mjs','fair-rules.mjs','fair-play.mjs','fair-fans.mjs','fair-toys.mjs','cue-bank.mjs','kart-motor.mjs','fair-sounds.mjs','audio-mix.mjs','fair-art.mjs','awards.mjs','play.mjs','card-rules.mjs','plate.mjs','reader.mjs','season.mjs','album.mjs','relay.mjs','sprint.mjs','options.mjs','lineup.mjs','itinerary.mjs','companions.mjs','tour-vehicles.mjs','avenue-trees.mjs','flight-bird.mjs','lakeside.mjs','flyby.mjs','lake-life.mjs','friends-pelicans.mjs','friends-hosts.mjs','ride-fireworks.mjs','ride-party.mjs','trip-art.mjs','trip.mjs','player.mjs','controller.mjs','pad-ui.mjs','split-controls.mjs','split-race.mjs','shared-view.mjs','split-view.mjs','split-hud.mjs','split-local.mjs','phone-qr.mjs','phones.mjs'].map(read).join('\n')}
const html=read('template.html').replace('@@trip@@',read('trip.html')).replace('@@notebook@@',read('notebook.html')).replace(/@@(\w+)@@/g,(_,key)=>insert[key])
if(/@@\w+@@/.test(html)||/待审|内部试玩|data:video|file:\/\/\//.test(html))throw Error('Unexpected input in public build')
fs.writeFileSync('../drive.html',html)
console.log('Built drive.html ('+Buffer.byteLength(html)+' bytes)')
buildPelican({three,core,logo:insert.logo,mark:insert.mark,license:read(lib+'LICENSE')})
