import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { AxiosError } from 'axios'
import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'

globalThis.window = { location: { origin: 'http://localhost:5173' } }
globalThis.document = { cookie: 'XSRF-TOKEN=test-token' }
const cacheDir = await mkdtemp(join(tmpdir(), 'firstpage-invitation-api-'))
const server = await createServer({
  configFile: false,
  envDir: false,
  cacheDir,
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
})
after(async () => {
  await server.close()
  await rm(cacheDir, { recursive: true, force: true })
})

const { invitationsApi, InvitationReloadRequiredError } = await server.ssrLoadModule('/src/features/invitations/api.ts')
const { decodeInvitationBody } = await server.ssrLoadModule('/src/features/invitations/body-api.ts')
const { http, publicHttp } = await server.ssrLoadModule('/src/lib/http.ts')

const response = (config, data) => ({ config, data: { success: true, data }, status: 200, statusText: 'OK', headers: {} })
const detail = (body, version) => ({
  id: 7, managementTitle: '우리 결혼식', templateCode: 'heart-note', publicId: 'public-id',
  status: 'DRAFT', version, updatedAt: '2026-11-24T12:00:00', body,
})

await test('saving new photos sends fileRef and binary data in addition to existing storage keys', async () => {
  const stored = { id: 'known', storageKey: 'invitations/7/photos/known.png', focalX: 50, focalY: 50, zoom: 1 }
  const draft = decodeInvitationBody({
    font: 'lee-seoyun',
    basic: { weddingTime: '12:30:00' },
    parents: { items: [{ id: 'parent', side: 'groom', name: '혼주', relation: '아버지', phone: '010-1234-5678', public: false }] },
    gallery: { photos: [stored] },
  }, 'heart-note', { managementTitle: '우리 결혼식' })
  const photoUrl = 'data:image/png;base64,iVBORw0KGgo='
  draft.gallery.unshift({ id: 'new', url: photoUrl, name: 'wedding.png', focalX: 30, focalY: 40, zoom: 2, status: 'ready' })

  const requests = []
  let savedBody
  http.defaults.adapter = async config => {
    requests.push([config.method, config.url])
    if (config.url === '/csrf') return response(config, { token: 'test-token' })
    if (config.method === 'put') {
      assert.equal(config.headers.get('X-XSRF-TOKEN'), 'test-token')
      assert.ok(config.data instanceof FormData)
      const part = config.data.get('request')
      assert.equal(part.type, 'application/json')
      const upload = config.data.get('gallery-upload-1')
      assert.equal(upload.type, 'image/png')
      assert.equal(upload.size, 8)
      assert.deepEqual([...config.data.keys()], ['request', 'gallery-upload-1'])
      const request = JSON.parse(await part.text())
      assert.equal(request.version, 0)
      assert.equal(request.body.basic.weddingTime, '12:30:00')
      assert.equal(request.body.parents.items[0].phone, '')
      assert.deepEqual(request.body.gallery.photos, [
        { id: 'new', fileRef: 'gallery-upload-1', focalX: 30, focalY: 40, zoom: 2 }, stored,
      ])
      const { fileRef, ...newPhoto } = request.body.gallery.photos[0]
      assert.equal(fileRef, 'gallery-upload-1')
      savedBody = { ...request.body, gallery: { photos: [{ ...newPhoto, storageKey: 'invitations/7/photos/new.png' }, stored] } }
      return response(config, { id: 7, version: 1 })
    }
    return response(config, detail(savedBody, 1))
  }

  const saved = await invitationsApi.save('7', draft, 0, 'owner')
  assert.deepEqual(requests, [['get', '/csrf'], ['put', '/invitations/7'], ['get', '/invitations/7']])
  assert.equal(saved.version, 1)
  assert.equal(saved.content.gallery[0].storageKey, 'invitations/7/photos/new.png')
  assert.equal(saved.content.gallery[0].url, photoUrl)
  assert.equal(saved.content.gallery[1].storageKey, stored.storageKey)
  assert.equal(saved.content.gallery[1].url, '')
  assert.equal(saved.content.gallery[1].status, 'ready')
})

await test('a newer draft version cannot replace the editor content after a successful save', async () => {
  const draft = decodeInvitationBody({}, 'heart-note')
  http.defaults.adapter = async config => {
    if (config.url === '/csrf') return response(config, { token: 'test-token' })
    if (config.method === 'put') {
      assert.equal(config.headers.getContentType(), 'application/json')
      assert.equal(JSON.parse(config.data).version, 1)
      return response(config, { id: 7, version: 2 })
    }
    return response(config, detail({}, 3))
  }
  await assert.rejects(invitationsApi.save('7', draft, 1), error =>
    error instanceof InvitationReloadRequiredError && error.version === 2,
  )
})

for (const [action, path] of [['unpublish', '/invitations/7/publication'], ['delete', '/invitations/7']]) {
  await test(`${action} sends an authenticated DELETE without a body and accepts null data`, async () => {
    const requests = []
    http.defaults.adapter = async config => {
      requests.push([config.method, config.url])
      if (config.url === '/csrf') return response(config, { token: 'test-token' })
      assert.equal(config.withCredentials, true)
      assert.equal(config.headers.get('X-XSRF-TOKEN'), 'test-token')
      assert.equal(config.data, undefined)
      return response(config, null)
    }
    assert.equal(await invitationsApi[action]('7'), undefined)
    assert.deepEqual(requests, [['get', '/csrf'], ['delete', path]])
  })
}

await test('public view reads the public API without auth and treats only 404 as unavailable', async () => {
  publicHttp.defaults.adapter = async config => {
    assert.equal(config.withCredentials, false)
    assert.equal(config.url, '/public/invitations/see%20me')
    return response(config, { publicId: 'see me', templateCode: 'heart-note', body: { coverPhoto: { url: 'https://cdn.example/photo.png' } } })
  }
  assert.equal((await invitationsApi.getPublic('see me')).content.heroPhoto.url, 'https://cdn.example/photo.png')
  publicHttp.defaults.adapter = async config => {
    throw new AxiosError('Not found', 'ERR_BAD_REQUEST', config, undefined, { status: 404 })
  }
  assert.equal(await invitationsApi.getPublic('missing'), null)
})
