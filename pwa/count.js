// Included by the public homepage, offline installer and game only. There is
// no queue, visitor key, tracking cookie, per-user clock or retry on failure.
function kartCount(kind, distance = 0, counted = false) {
  try {
    if (location.origin !== 'https://kart.beiyoo.cn' || navigator.onLine === false ||
        navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return
    fetch('/api/count', {
      method:'POST', credentials:'omit', cache:'no-store', redirect:'error',
      referrerPolicy:'no-referrer', keepalive:true,
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({kind,distance,counted})
    }).catch(() => {})
  } catch { /* Gameplay and offline installation are independent of statistics. */ }
}
