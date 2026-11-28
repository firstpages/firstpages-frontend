import { useEffect, useId, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { Photo } from '@/features/invitations/types'

/** One history entry per viewing session, regardless of how many photos are viewed. */
export function usePhotoViewer() {
  const owner = useId()
  const location = useLocation()
  const navigate = useNavigate()
  const launcher = useRef<HTMLElement | null>(null)
  const closing = useRef(false)
  const state = location.state && typeof location.state === 'object' ? location.state : {}
  const selection = state.invitationPhotoViewer as { owner?: string; photoId?: string } | undefined
  const photoId = selection?.owner === owner ? selection.photoId ?? null : null
  useEffect(() => { if (photoId) closing.current = false }, [location.key, photoId])

  function openPhoto(photo: Photo) {
    launcher.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    void navigate(`${location.pathname}${location.search}${location.hash}`, {
      state: { ...state, invitationPhotoViewer: { owner, photoId: photo.id } },
      preventScrollReset: true,
    })
  }

  function closePhoto() {
    if (photoId && !closing.current) {
      closing.current = true
      void navigate(-1)
    }
  }

  return { photoId, openPhoto, closePhoto, launcher, session: location.key }
}
