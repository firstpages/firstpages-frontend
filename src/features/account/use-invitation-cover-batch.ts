import { useEffect, useEffectEvent, useMemo, useState, type RefObject } from 'react'
import type { InvitationSummary } from '@/features/invitations/api'
import type { Photo } from '@/features/invitations/types'

type CoverBatch = { key: string; photos: Map<string, Photo> }

export function useInvitationCoverBatch(invitations: InvitationSummary[], containerRef: RefObject<HTMLDivElement | null>, enabled: boolean) {
  const key = useMemo(() => JSON.stringify(invitations.flatMap(({ id, coverPhoto }) =>
    coverPhoto?.url ? [[id, coverPhoto.url]] : [],
  )), [invitations])
  const getPhotos = useEffectEvent(() => new Map(invitations.map(({ id, coverPhoto }) => [id, coverPhoto])))
  const [ready, setReady] = useState<CoverBatch | null>(null)
  const batchChanged = enabled && ready?.key !== key

  useEffect(() => {
    if (!batchChanged || !containerRef.current) return
    const images = [...containerRef.current.querySelectorAll<HTMLImageElement>('img[data-cover-invitation]')]
    const photos = getPhotos()
    let active = true

    async function loadCovers() {
      const entries = await Promise.all(images.map(async image => {
        const id = image.dataset.coverInvitation ?? ''
        const photo = photos.get(id)
        if (!photo) return null
        try {
          await image.decode()
          return [id, photo] as const
        } catch {
          return null
        }
      }))
      if (active) setReady({ key, photos: new Map(entries.filter(entry => entry !== null)) })
    }

    void loadCovers()
    return () => { active = false }
  }, [key, batchChanged, containerRef])

  return { photos: ready?.photos, isLoading: batchChanged && key !== '[]' }
}
