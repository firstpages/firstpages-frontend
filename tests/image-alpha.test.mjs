import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { inflateSync } from 'node:zlib'

// Decode actual alpha samples, rather than trusting a PNG extension or RGBA header.
function decodeRgba(bytes) {
  assert.deepEqual(bytes.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20)
  assert.equal(bytes[24], 8)
  assert.equal(bytes[25], 6, 'images must include an alpha channel')
  assert.equal(bytes[28], 0, 'expected non-interlaced PNG')
  const chunks = []
  for (let offset = 8; offset < bytes.length;) {
    const length = bytes.readUInt32BE(offset)
    if (bytes.toString('ascii', offset + 4, offset + 8) === 'IDAT') chunks.push(bytes.subarray(offset + 8, offset + 8 + length))
    offset += 12 + length
  }
  const raw = inflateSync(Buffer.concat(chunks)), stride = width * 4
  assert.equal(raw.length, height * (stride + 1))
  const rgba = Buffer.alloc(width * height * 4)
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]
    assert(filter <= 4)
    for (let x = 0; x < stride; x++) {
      const index = y * stride + x
      const a = x >= 4 ? rgba[index - 4] : 0, b = y ? rgba[index - stride] : 0, c = y && x >= 4 ? rgba[index - stride - 4] : 0
      let predictor = 0
      if (filter === 1) predictor = a
      if (filter === 2) predictor = b
      if (filter === 3) predictor = Math.floor((a + b) / 2)
      if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c)
        predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      rgba[index] = (raw[y * (stride + 1) + 1 + x] + predictor) & 255
    }
  }
  return { width, height, rgba }
}

test('all twenty illustration variants have real transparent margins and retain visible foreground', async () => {
  const files = ['bouquet-standing', 'back-to-back', 'wedding-wave', 'open-arms-walk', 'leaning-bouquet', 'bob-bride-bouquet', 'casual-close-embrace', 'standing-embrace', 'seated-couple', 'cycling-together']
  for (const variant of ['monochrome', 'color']) for (const file of files) {
    const path = `../public/images/template-samples/${variant}-transparent-v1/${file}.png`
    const { width, height, rgba } = decodeRgba(await readFile(new URL(path, import.meta.url)))
    assert.deepEqual([width, height], [1024, 1536], path)
    let clear = 0, solid = 0, topClear = 0, ink = 0, light = 0
    for (let offset = 0; offset < rgba.length; offset += 4) {
      const alpha = rgba[offset + 3]
      if (alpha === 0) clear++
      if (offset < width * 100 * 4 && alpha <= 2) topClear++
      if (alpha >= 245) {
        solid++
        if (Math.max(...rgba.subarray(offset, offset + 3)) < 160) ink++
        if (Math.min(...rgba.subarray(offset, offset + 3)) > 200) light++
      }
    }
    assert(clear > width * height * .3, `${path}: missing transparent exterior`)
    assert(topClear > width * 100 * .99, `${path}: paper background remains in top margin`)
    assert(solid > width * height * .01, `${path}: foreground disappeared`)
    assert(ink > 1000, `${path}: pen strokes disappeared`)
    assert(light > 1000, `${path}: white fabric/skin was erased with the background`)
  }
})
