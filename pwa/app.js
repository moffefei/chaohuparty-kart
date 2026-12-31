const el = id => document.getElementById(id)
const url = new URL('/', location.href).href
const ios = /iP(ad|hone|od)/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const android = /Android/i.test(navigator.userAgent)
const embedded = /MicroMessenger|QQ\/|Weibo|; wv\)/i.test(navigator.userAgent)
const standalone = matchMedia('(display-mode: standalone)')
const guide = el('guide')
const address = document.querySelector('#address input')
address.value = url

// One common QR marker for all posters and share sheets. Strip it before
// sharing, refreshing or adding the page to a phone's home screen.
const fromQr = location.hash === '#qr'
if (fromQr) history.replaceState(null, '', url)
function countHome() {
  if (document.visibilityState !== 'visible') return
  document.removeEventListener('visibilitychange', countHome)
  kartCount(fromQr ? 'qr' : standalone.matches || navigator.standalone === true ? 'launch' : 'open')
}
document.addEventListener('visibilitychange', countHome)
countHome()

import('./qr.js').then(({phoneQr}) => {
  const qr = phoneQr(url + '#qr')
  document.querySelector('#scan img').src = qr
  document.querySelector('#address img').src = qr
  el('scan').hidden = false
}).catch(() => {}) // Text links and the game remain available without QR support.

function showGuide(install) {
  el('guide-title').textContent = install ? '添加到主屏幕' : '分享飞驰巢湖'
  el('steps').hidden = !install || embedded
  el('ios').hidden = android
  el('android').hidden = ios
  el('embedded').hidden = !embedded
  el('address').hidden = install && !embedded && (ios || android)
  document.querySelector('#address img').hidden = install || !document.querySelector('#address img').src
  el('feedback').textContent = ''
  guide.showModal()
}

el('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(url)
    el('feedback').textContent = '游戏链接已复制'
  } catch {
    address.focus()
    address.select()
    el('feedback').textContent = '请手动复制上方链接'
  }
})

el('share').hidden = false
el('share').addEventListener('click', async () => {
  if (navigator.share) {
    try {
      await navigator.share({title: document.title, url})
      return
    } catch (error) {
      if (error.name === 'AbortError') return
    }
  }
  showGuide(false)
})

let installPrompt
function showInstall() {
  el('install').hidden = standalone.matches || navigator.standalone === true
}
showInstall()
standalone.addEventListener('change', showInstall)
window.addEventListener('beforeinstallprompt', event => {
  if (!android || embedded) return
  event.preventDefault()
  installPrompt = event
})
window.addEventListener('appinstalled', () => {
  el('install').hidden = true
  kartCount('install')
}, {once:true})
el('install').addEventListener('click', async () => {
  const prompt = installPrompt
  if (prompt) {
    installPrompt = null
    try {
      await prompt.prompt()
      return
    } catch { /* The browser may withdraw the install offer. */ }
  }
  showGuide(true)
})

const play = el('play')
const status = el('status')
let registration, ready = false, switching = false, timeout
function display(message, available = false, retry = false) {
  clearTimeout(timeout)
  ready = available
  status.textContent = message
  status.classList.toggle('ready', ready)
  el('retry').hidden = !retry
  if (ready || navigator.onLine) play.removeAttribute('aria-disabled')
  else play.setAttribute('aria-disabled', 'true')
}
function failed() {
  display(navigator.onLine ? '离线包未保存，仍可联网玩' : '请联网下载游戏', false, true)
}
function pending() {
  display('正在准备离线游戏…')
  timeout = setTimeout(failed, 90000)
}
function check(repair = false) {
  const worker = navigator.serviceWorker.controller
  if (!worker) return
  const channel = new MessageChannel()
  channel.port1.onmessage = ({data}) => {
    channel.port1.close()
    if (data) display('已准备好，可离线玩', true)
    else failed()
  }
  worker.postMessage(repair ? 'repair' : 'check', [channel.port2])
}
function watch() {
  const worker = registration.installing
  if (!worker) return
  worker.addEventListener('statechange', () => {
    if (worker.state === 'installed' && registration.active) el('update').hidden = false
    if (worker.state === 'redundant' && !registration.active) failed()
  })
}
async function register() {
  pending()
  try {
    registration = await navigator.serviceWorker.register('/sw.js', {updateViaCache:'none'})
    el('update').hidden = !registration.waiting
    registration.addEventListener('updatefound', watch)
    watch()
    check()
  } catch { failed() }
}

el('retry').addEventListener('click', () => {
  if (!navigator.onLine) return failed()
  if (!navigator.serviceWorker?.controller) return register()
  pending()
  check(true)
})
el('update').addEventListener('click', () => {
  if (!registration?.waiting) return location.reload()
  switching = true
  el('update').disabled = true
  registration.waiting.postMessage('update')
})
play.addEventListener('click', event => {
  if (play.hasAttribute('aria-disabled')) event.preventDefault()
})
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (switching) location.reload()
    else {
      el('update').hidden = true
      check()
    }
  })
  window.addEventListener('pageshow', e => { if (e.persisted) check() })
  window.addEventListener('online', () => { if (!ready) el('retry').click() })
  window.addEventListener('offline', () => { if (!ready) failed() })
  register()
} else {
  const onlineOnly = () => display(navigator.onLine ? '当前浏览器仅支持联网玩' : '请联网后开始游戏')
  window.addEventListener('online', onlineOnly)
  window.addEventListener('offline', onlineOnly)
  onlineOnly()
}
