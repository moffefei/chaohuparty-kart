// Only the public project URL and publishable key are inserted at packaging.
// No service-role key or dashboard credential is needed by the deployment.
const database = null /* public-config */

export function accept(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).end()
    return false
  }
  const origin = req.headers.origin
  if ((origin && origin !== 'https://kart.beiyoo.cn') ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) {
    res.status(403).end()
    return false
  }
  if (Number(req.headers['content-length']) > 120) {
    res.status(413).end()
    return false
  }
  return true
}

export function rpc(method, args) {
  if (!database) throw Error('Missing counter configuration')
  // Start a new request. Never forward client headers, URLs, cookies or IPs.
  return fetch(database.url + '/rest/v1/rpc/' + method, {
    method:'POST', redirect:'error', cache:'no-store',
    headers:{'Content-Type':'application/json', apikey:database.key},
    body:JSON.stringify(args), signal:AbortSignal.timeout(5500)
  })
}
