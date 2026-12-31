import test from 'node:test'
import assert from 'node:assert/strict'
import count, {valid} from '../pwa/api/count.mjs'
import summary from '../pwa/api/summary.mjs'

// Import the unconfigured source files so these checks can never write statistics.
const body = {kind:'qr', distance:0, counted:false}
async function request(handler, {method='POST', headers={}, data=body}={}) {
  const req = {method,body:data,headers:{'content-type':'application/json',...headers}}
  const result = {headers:{}}
  await handler(req,{
    setHeader(name,value) {result.headers[name]=value},
    status(code) {result.code=code; return this},
    end(value) {assert.equal(value,undefined)}
  })
  assert.equal(result.headers['Cache-Control'],'private, no-store')
  return result.code
}

test('The counter only accepts three bounded fields and known event names',()=>{
  for (const kind of ['open','qr','install','launch','download','update']) {
    assert.ok(valid({...body,kind}))
    assert.ok(!valid({...body,kind,distance:1}))
    assert.ok(!valid({...body,kind,counted:true}))
  }
  for (const kind of ['race','ride','raceFinish','rideFinish','pulse']) {
    assert.ok(valid({kind,distance:626064,counted:true}))
    assert.ok(valid({kind,distance:10,counted:false}))
    for (const distance of [-1,0.2,'2',null,700001,Infinity]) assert.ok(!valid({kind,distance,counted:true}))
  }
  assert.ok(valid({...body,kind:'pulse',counted:true}))
  for (const value of [null,'open',[],{}, {...body,kind:'pulse'}, {...body,kind:'other'},
      {...body,counted:0},{...body,id:'extra'},{...body,kind:['open']}]) {
    assert.ok(!valid(value))
  }
})

test('Neither endpoint serves GET, accepts cross-site posts or caches responses',async()=>{
  for (const endpoint of [count,summary]) {
    assert.equal(await request(endpoint,{method:'GET'}),405)
    assert.equal(await request(endpoint,{headers:{origin:'https://other.example'}}),403)
    assert.equal(await request(endpoint,{headers:{'sec-fetch-site':'cross-site'}}),403)
    assert.equal(await request(endpoint,{headers:{'content-length':'1000'}}),413)
  }
})

test('Privacy opt-outs prevent writes and invalid or unconfigured requests return no data',async()=>{
  for (const preference of ['dnt','sec-gpc']) {
    assert.equal(await request(count,{headers:{[preference]:'1'}}),204)
  }
  assert.equal(await request(count,{headers:{'content-type':'text/plain'}}),415)
  assert.equal(await request(count,{data:{...body,name:'extra'}}),400)
  assert.equal(await request(summary),401)
  assert.equal(await request(summary,{headers:{authorization:'Bearer too-short'}}),401)
  assert.equal(await request(summary,{headers:{authorization:'Bearer '+'x'.repeat(43)}}),503)
  assert.equal(await request(count,{headers:{origin:'https://kart.beiyoo.cn'}}),503)
})
