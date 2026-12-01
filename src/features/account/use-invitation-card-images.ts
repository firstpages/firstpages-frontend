import { useEffect, useMemo, useState, type RefObject } from 'react'
import type { InvitationSummary } from '@/features/invitations/api'

const imageWaitLimit = 8_000

export const envelopePaperUrl = '/images/paper/paper-cover-review-v1.png'

export type InvitationCardImages = {
  decoded: ReadonlySet<string>
  heartReady: boolean
  paperReady: boolean
}
type CardImageBatch = InvitationCardImages & { key: string }

export function useInvitationCardImages(invitations: InvitationSummary[], containerRef: RefObject<HTMLDivElement | null>) {
  const key = useMemo(() => invitations.length ? JSON.stringify(
    invitations.flatMap(({ coverPhoto }) => coverPhoto?.url ? [coverPhoto.url] : []).sort(),
  ) : null, [invitations])
  const [ready, setReady] = useState<CardImageBatch | null>(null)
  const isLoading = key !== null && ready?.key !== key

  useEffect(() => {
    if (!isLoading || !containerRef.current || key === null) return

    let active = true
    const covers = [...containerRef.current.querySelectorAll<HTMLImageElement>('img[data-invitation-cover]')]
    const heart = containerRef.current.querySelector<HTMLImageElement>('img[data-envelope-heart]')
    const paper = new Image()
    paper.src = envelopePaperUrl

    const decoded = new Set<string>()
    let heartReady = false
    let paperReady = false

    async function decode(image: HTMLImageElement, onReady: () => void) {
      try {
        await image.decode()
        onReady()
      } catch {
        // Failed images use the envelope's built-in fallbacks.
      }
    }

    const finish = () => {
      if (!active) return
      active = false
      window.clearTimeout(timeout)
      setReady({ key, decoded: new Set(decoded), heartReady, paperReady })
    }

    const timeout = window.setTimeout(finish, imageWaitLimit)
    void Promise.all([
      ...covers.map(image => decode(image, () => { decoded.add(image.getAttribute('src') ?? '') })),
      heart && decode(heart, () => { heartReady = true }),
      decode(paper, () => { paperReady = true }),
    ]).then(finish)

    return () => { active = false; window.clearTimeout(timeout) }
  }, [containerRef, isLoading, key])

  return { isLoading, ready: ready?.key === key ? ready : null }
}
