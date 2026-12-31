import {createHash} from 'node:crypto'
import {accept, rpc} from './_store.mjs'

export default async function summary(req,res) {
  if (!accept(req,res)) return
  const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.authorization || '')
  if (!match) return res.status(401).end()
  const proof = createHash('sha256').update(match[1]).digest('hex')
  try {
    const result = await rpc('kart_summary',{proof})
    if (!result.ok) {
      const error = await result.json()
      return res.status(error.code === '42501' ? 401 : 503).end()
    }
    const data = await result.json()
    if (!Array.isArray(data?.days)) return res.status(503).end()
    return res.status(200).json(data)
  } catch { return res.status(503).end() }
}
