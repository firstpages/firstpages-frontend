import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { AxiosError } from 'axios'
import { createServer } from 'vite'

globalThis.window = { location: { origin: 'http://localhost:5173' } }
globalThis.document = { cookie: '' }
const cacheDir = await mkdtemp(join(tmpdir(), 'firstpage-http-vite-'))
const server = await createServer({
  configFile: false,
  cacheDir,
  define: { 'import.meta.env.VITE_API_BASE_URL': JSON.stringify('http://localhost:8080/api') },
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
})
after(async () => {
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
})
const { http, publicHttp } = await server.ssrLoadModule('/src/lib/http.ts')
const response = (config, data = {}) => ({ config, data, status: 200, statusText: 'OK', headers: {} })
const expired = config => new AxiosError('Expired', 'ERR_BAD_REQUEST', config, undefined, {
  ...response(config, { code: 'EXPIRED_TOKEN' }), status: 401,
})

await test('safe API reads include cookies without fetching CSRF', async () => {
  const requests = []
  http.defaults.adapter = async config => { requests.push(config); return response(config) }
  await http.get('/users/me')
  assert.equal(requests.length, 1)
  assert.equal(requests[0].withCredentials, true)
  assert.equal(requests[0].headers.get('X-XSRF-TOKEN'), undefined)
})

await test('concurrent mutations share a CSRF fetch and use the response token, then fetch fresh on the next mutation', async () => {
  const requests = []
  let release
  const blocked = new Promise(resolve => { release = resolve })
  let signalStarted
  const started = new Promise(resolve => { signalStarted = resolve })
  let fetches = 0
  http.defaults.adapter = async config => {
    requests.push(config)
    if (config.url === '/csrf') {
      fetches++
      if (fetches === 1) { signalStarted(); await blocked }
      document.cookie = `XSRF-TOKEN=stale-token`
      return response(config, { success: true, data: { token: `token/${fetches}` } })
    }
    return response(config)
  }
  const first = http.post('/example', {})
  const second = http.delete('/example/1')
  await started
  assert.equal(fetches, 1)
  release()
  await Promise.all([first, second])
  assert.equal(fetches, 1)
  for (const request of requests.filter(config => config.url !== '/csrf')) {
    assert.equal(request.headers.get('X-XSRF-TOKEN'), 'token/1')
    assert.equal(request.withCredentials, true)
    assert.equal(request.withXSRFToken, false)
  }
  await http.patch('/example/1', {})
  assert.equal(fetches, 2)
  assert.equal(requests.at(-1).headers.get('X-XSRF-TOKEN'), 'token/2')
})

await test('a token JSON response works when no readable cookie exists', async () => {
  document.cookie = ''
  let mutation
  http.defaults.adapter = async config => {
    if (config.url === '/csrf') return response(config, { token: 'json-token', headerName: 'X-XSRF-TOKEN', parameterName: '_csrf' })
    mutation = config
    return response(config)
  }
  await http.post('/example')
  assert.equal(mutation.headers.get('X-XSRF-TOKEN'), 'json-token')
})

await test('missing CSRF token prevents a mutation; later valid requests can recover', async () => {
  document.cookie = ''
  let mutations = 0
  let hasToken = false
  http.defaults.adapter = async config => {
    if (config.url === '/csrf') return response(config, { success: true, data: hasToken ? { token: 'recovered' } : null })
    mutations++
    return response(config)
  }
  await assert.rejects(http.post('/example'), /보안 정보/)
  assert.equal(mutations, 0)
  hasToken = true
  await http.post('/example')
  assert.equal(mutations, 1)
})

await test('a failed CSRF fetch never sends or retries the mutation', async () => {
  const requests = []
  http.defaults.adapter = async config => { requests.push(config.url); throw new Error('CSRF endpoint unavailable') }
  await assert.rejects(http.post('/example'), /CSRF endpoint unavailable/)
  assert.deepEqual(requests, ['/csrf'])
})

await test('API client rejects external origins and paths before fetching or forwarding CSRF', async () => {
  let requests = 0
  http.defaults.adapter = async config => { requests++; return response(config) }
  await assert.rejects(http.post('https://unrelated.example/api/example'), /설정된 API/)
  await assert.rejects(http.post('http://localhost:8080/elsewhere'), /설정된 API/)
  await assert.rejects(http.post('/../../elsewhere'), /설정된 API/)
  await assert.rejects(http.get('/users/me', { baseURL: 'https://unrelated.example/api' }), /설정된 API/)
  assert.equal(requests, 0)
})

await test('concurrent expired requests share one token reissue and replay with the original multipart body', async () => {
  const requests = []
  const form = new FormData()
  form.append('request', new Blob(['{"version":1}'], { type: 'application/json' }), 'request.json')
  document.cookie = ''
  let reissued = false
  http.defaults.adapter = async config => {
    requests.push(config)
    if (config.url === '/csrf') {
      return response(config, { success: true, data: { token: reissued ? 'after-reissue' : 'before-reissue' } })
    }
    if (config.url === '/auth/reissue') {
      assert.equal(config.data, undefined)
      assert.equal(config.headers.get('X-XSRF-TOKEN'), 'before-reissue')
      assert.equal(config.withCredentials, true)
      reissued = true
      return response(config, { success: true })
    }
    if (!reissued) throw expired(config)
    return response(config)
  }
  await Promise.all([http.put('/invitations/1', form), http.get('/users/me')])
  assert.equal(requests.filter(config => config.url === '/auth/reissue').length, 1)
  const saves = requests.filter(config => config.url === '/invitations/1')
  assert.equal(saves.length, 2)
  assert.equal(saves[1].data, form)
  assert.equal(saves[1].headers.get('X-XSRF-TOKEN'), 'after-reissue')
})

await test('public reads omit cookies and the Axios User-Agent header', async () => {
  const requests = []
  publicHttp.defaults.env = {
    fetch: async request => {
      requests.push(request)
      return new Response('{}', { headers: { 'Content-Type': 'application/json' } })
    },
  }
  window.location.origin = 'http://localhost:8080'
  await publicHttp.get('/public/invitations/example')
  assert.equal(requests.length, 1)
  assert.equal(requests[0].credentials, 'omit')
  assert.equal(requests[0].url, 'http://localhost:8080/api/public/invitations/example')
  assert.equal(requests[0].headers.has('User-Agent'), false)
  window.location.origin = 'http://localhost:5173'
  await publicHttp.get('/templates')
  assert.equal(requests[1].headers.has('User-Agent'), false)
})
