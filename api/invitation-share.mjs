import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const site = 'https://firstpages.site'
const api = 'https://api.firstpages.site/api'

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function getCoverUrl(coverUrl) {
  if (typeof coverUrl !== 'string' || !coverUrl.trim()) return null
  if (!/^https:\/\//i.test(coverUrl) && !/^\/(?![\\/])/.test(coverUrl)) return null

  try {
    const url = new URL(coverUrl, site)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

async function getPublicBody(publicId) {
  if (typeof publicId !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(publicId)) return null

  try {
    const response = await fetch(`${api}/public/invitations/${publicId}`, {
      signal: AbortSignal.timeout(2500),
    })
    if (!response.ok) return null

    const { success, data } = await response.json()
    return success === true ? data?.body : null
  } catch {
    return null
  }
}

export default async function handler(request, response) {
  const [html, body] = await Promise.all([
    readFile(join(process.cwd(), 'dist', 'index.html'), 'utf8'),
    getPublicBody(request.query.publicId),
  ])

  response.setHeader('Content-Type', 'text/html; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  const metadata = {
    title: body?.share?.title,
    description: body?.share?.description,
    image: getCoverUrl(body?.coverPhoto?.url),
  }

  response.end(html.replace(/(<meta property="og:(title|description|image)" content=")[^"]*(")/g, (tag, start, field, end) => {
    const value = metadata[field]
    return typeof value === 'string' && value.trim()
      ? start + escapeAttribute(value.trim()) + end
      : tag
  }))
}
