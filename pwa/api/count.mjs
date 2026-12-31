import {accept, rpc} from './_store.mjs'

const home = ['open','qr','launch','download','update','install']
const play = ['race','ride','raceFinish','rideFinish','pulse']

export function valid(data) {
  if (!data || typeof data !== 'object' || Object.keys(data).length !== 3) return false
  const {kind,distance,counted} = data
  if (typeof counted !== 'boolean' || !Number.isInteger(distance) || distance < 0 || distance > 700000) return false
  if (home.includes(kind)) return !distance && !counted
  return play.includes(kind) && (kind !== 'pulse' || distance > 0 || counted)
}

export default async function count(req,res) {
  if (!accept(req,res)) return
  // Some browsers only expose these preferences as request headers in a worker.
  if (req.headers.dnt === '1' || req.headers['sec-gpc'] === '1') return res.status(204).end()
  if (req.headers['content-type'] !== 'application/json') return res.status(415).end()
  let data
  try { data = req.body } catch { return res.status(400).end() }
  if (!valid(data)) return res.status(400).end()
  const {kind,distance,counted} = data
  try {
    const result = await rpc('kart_add',{kind,distance,counted})
    return res.status(result.ok ? 204 : 503).end()
  } catch { return res.status(503).end() }
}
