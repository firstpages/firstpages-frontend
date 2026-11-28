import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = join(root, 'docs/backend/template-previews')
const check = process.argv.includes('--check')
const cacheDir = await mkdtemp(join(tmpdir(), 'firstpage-preview-export-'))
let server

try {
  server = await createServer({
    configFile: false, root, cacheDir,
    resolve: { alias: { '@': join(root, 'src') } },
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  const { templates, getTemplateSampleContent } = await server.ssrLoadModule('/src/features/templates/catalog.ts')
  const { validateContent } = await server.ssrLoadModule('/src/features/invitations/validation.ts')
  const { isTemplateSampleImage } = await server.ssrLoadModule('/src/features/templates/sample-images.ts')
  const files = new Map()
  const manifest = []
  const rows = []
  const inserts = []
  const updates = []
  const json = value => `${JSON.stringify(value, null, 2)}\n`
  // Readable SQL strings; CHAR preserves literal newlines/backslashes in either SQL escape mode.
  const sqlText = value => {
    const pieces = value.split(/([\n\r\\])/).filter(Boolean).map(piece => {
      if (piece === '\n') return 'CHAR(10)'
      if (piece === '\r') return 'CHAR(13)'
      if (piece === '\\') return 'CHAR(92)'
      return `'${piece.replaceAll("'", "''")}'`
    })
    return pieces.length === 0 ? "''" : pieces.length === 1 ? pieces[0] : `CONCAT(${pieces.join(', ')})`
  }
  const sqlJson = (value, depth = 2) => {
    if (value === null) return 'NULL'
    if (typeof value === 'boolean') return `CAST('${value}' AS JSON)`
    if (typeof value === 'string') return sqlText(value)
    if (typeof value === 'number') { assert(Number.isFinite(value)); return String(value) }
    const pad = '  '.repeat(depth)
    if (Array.isArray(value)) {
      if (!value.length) return 'JSON_ARRAY()'
      if (value.every(item => typeof item === 'string')) return `JSON_ARRAY(${value.map(sqlText).join(', ')})`
      return `JSON_ARRAY(\n${value.map(item => `${pad}  ${sqlJson(item, depth + 1)}`).join(',\n')}\n${pad})`
    }
    const entries = Object.entries(value)
    if (!entries.length) return 'JSON_OBJECT()'
    return `JSON_OBJECT(\n${entries.map(([key, child]) => `${pad}  ${sqlText(key)}, ${sqlJson(child, depth + 1)}`).join(',\n')}\n${pad})`
  }

  function assertFilled(value, path) {
    assert.notEqual(value, null, `${path}: null`)
    if (typeof value === 'string') assert(value.trim(), `${path}: empty string`)
    if (Array.isArray(value)) assert(value.length, `${path}: empty array`)
    if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) assertFilled(child, `${path}.${key}`)
  }

  for (const template of templates.filter(item => item.active)) {
    const body = getTemplateSampleContent(template)
    assert.match(template.id, /^[a-z0-9-]+$/)
    assert.deepEqual(validateContent(body, true), [], template.id)
    assertFilled(body, template.id)
    for (const key of ['galleryEnabled', 'parentsEnabled', 'contactsEnabled', 'accountsEnabled', 'noticesEnabled', 'guestbookEnabled']) assert.equal(body[key], true, `${template.id}.${key}`)
    for (const key of ['greeting', 'transport', 'interview', 'rsvp']) assert.equal(body[key].enabled, true, `${template.id}.${key}`)
    for (const [key, count] of [['gallery', 6], ['parents', 4], ['contacts', 2], ['accounts', 6], ['notices', 3]]) assert.equal(body[key].length, count, `${template.id}.${key}`)
    assert.equal(body.interview.items.length, 3)
    const photos = [body.heroPhoto, ...body.gallery, body.guestbookPhoto]
    assert.equal(new Set(photos.map(photo => photo.url)).size, 8, `${template.id}: repeated artwork`)
    for (const photo of photos) {
      assert.equal(photo.status, 'ready')
      assert(isTemplateSampleImage(photo.url), photo.url)
      await readFile(join(root, 'public', photo.url))
    }
    const filename = `${template.id}.json`
    files.set(filename, json(body))
    // Insert-ready columns from the latest backend DDL; the DB generates ID/timestamps.
    const row = {
      code: template.id, name: template.name, subtitle: template.subtitle, description: template.description,
      category: template.theme, tags: template.tags, cover_url: template.cover,
      default_font_key: template.font, preview_body: body, is_selectable: 1,
    }
    rows.push(row)
    files.set(`rows/${template.id}.json`, json(row))
    manifest.push({
      code: template.id, name: template.name, subtitle: template.subtitle, description: template.description,
      category: template.theme, tags: template.tags, coverUrl: template.cover,
      defaultFontKey: template.font, isSelectable: true, previewBodyFile: filename,
    })
    inserts.push(`-- ${template.name} (${template.id})\n(\n  ${[
      ...[template.id, template.name, template.subtitle, template.description, template.theme].map(sqlText),
      sqlJson(template.tags), sqlText(template.cover), sqlText(template.font), sqlJson(body, 1), '1',
    ].join(',\n  ')}\n)`)
    updates.push(`-- ${template.name}: ${filename}\nUPDATE templates SET preview_body = ${sqlJson(body)} WHERE code = '${template.id}';`)
  }
  files.set('manifest.json', json(manifest))
  files.set('template-rows.json', json(rows))
  const header = '-- Generated from the exact preview content rendered by the frontend.\n-- Plain text and JSON_OBJECT/JSON_ARRAY preserve readable Korean content.\n-- This script is not executed automatically.\nSET NAMES utf8mb4;\n'
  files.set('insert-templates.sql', `${header}-- For a new catalog; existing duplicate codes cause an error. Numeric IDs are assigned by the DB.\n-- All six rows use a single INSERT statement.\nSTART TRANSACTION;\n\nINSERT INTO templates (code, name, subtitle, description, category, tags, cover_url, default_font_key, preview_body, is_selectable)\nVALUES\n${inserts.join(',\n\n')};\n\nCOMMIT;\n`)
  files.set('update-preview-bodies.sql', `${header}-- For existing rows: match by unique code; only preview_body is updated.\nSTART TRANSACTION;\n\n${updates.join('\n\n')}\n\nCOMMIT;\n`)

  if (!check) await mkdir(join(output, 'rows'), { recursive: true })
  for (const [filename, value] of files) {
    if (check) assert.equal(await readFile(join(output, filename), 'utf8'), value, `${filename}: run npm run export:template-previews`)
    else await writeFile(join(output, filename), value)
  }
  console.log(`${check ? 'Verified' : 'Exported'} ${manifest.length} complete template previews; JSON and SQL match the frontend`)
} finally {
  await server?.close()
  await rm(cacheDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
}
