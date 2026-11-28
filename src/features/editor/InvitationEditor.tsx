import { MAX_GALLERY_PHOTOS, remainingGallerySlots } from '@/features/invitations/photo-limits'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useBlocker, useNavigate } from 'react-router'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { Maximize2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { ModalPopup } from '@/components/ui/modal-popup'
import { ScrollFade } from '@/components/ui/scroll-fade'
import { ScreenHeader } from '@/components/layout/ScreenHeader'
import { useStudio } from '@/app/store'
import type { Invitation, InvitationContent, InvitationPhotoKind, Photo } from '@/features/invitations/types'
import { validateInvitationSave } from '@/features/invitations/validation'
import { InvitationReloadRequiredError, invitationListKey, invitationsApi, isInvitationVersionConflict } from '@/features/invitations/api'
import { moveInvitationToFront } from '@/features/invitations/list-cache'
import { InvitationRenderer } from '@/features/invitation/InvitationRenderer'
import { templateSurfaceStyle } from '@/features/invitation/template-presentation'
import { templates } from '@/features/templates/catalog'
import { animateHorizontalItemCenter } from '@/lib/horizontal-scroll'
import { cssTimingFunction, parseCssDuration } from '@/lib/motion-easing'
import { useScrollbarGutter } from '@/hooks/use-scrollbar-gutter'
import { EditorForms } from './EditorForms'
import { InvitationFontPicker } from './InvitationFontPicker'
import { EditorValidationSheet } from './EditorValidationSheet'
import { newId, editorSections, type SectionId } from './editor-data'
import { EditorVenueModal, type VenuePlace } from './EditorVenueModal'
import { createEditorPreviewContent } from './editor-preview'
import { getEditorFieldErrors } from './editor-field-validation'
import { EditorPhotoModal, type EditorPhotoDraft } from './EditorPhotoModal'
import './editor.css'

type EditorOverlay = 'font' | 'validation' | 'photo' | 'venue' | 'conflict' | null
type PendingPhotoUpload = { file: File; kind: InvitationPhotoKind }

export function InvitationEditor({ invitation }: { invitation: Invitation }) {
  const { notify } = useStudio()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [content, setContent] = useState<InvitationContent>(() => structuredClone(invitation.content))
  const serializedContent = useMemo(() => JSON.stringify(content), [content])
  const previewContent = useMemo(() => createEditorPreviewContent(content), [content])
  const previewSurface = templateSurfaceStyle(templates.find(template => template.id === content.templateId && template.version === content.templateVersion) ?? templates[0], content.font)
  const [saved, setSaved] = useState(serializedContent)
  const [version, setVersion] = useState(invitation.version)
  const [savedAwaitingReload, setSavedAwaitingReload] = useState(false)
  const [lastSaved, setLastSaved] = useState(invitation.updatedAt)
  const [section, setSection] = useState<SectionId>('basic')
  const [overlay, setOverlay] = useState<EditorOverlay>(null)
  const [fullPreview, setFullPreview] = useState(false)
  const editorPanel = useRef<HTMLDivElement | null>(null)
  const editorFormScroll = useRef<HTMLDivElement | null>(null)
  useScrollbarGutter(editorFormScroll)
  const desktopPreviewScroll = useRef<HTMLDivElement | null>(null)
  const fullPreviewScroll = useRef<HTMLDivElement | null>(null)
  const [operation, setOperation] = useState<'save' | 'reload' | null>(null)
  const busy = operation !== null
  const isSaving = operation === 'save'
  const saving = useRef(false)
  const [issues, setIssues] = useState<ReturnType<typeof validateInvitationSave>>([])
  const [touchedFields, setTouchedFields] = useState<Set<string>>(() => new Set())
  const [showAllFieldErrors, setShowAllFieldErrors] = useState(false)
  const saveIssues = useMemo(() => validateInvitationSave(content, false), [content])
  const allFieldErrors = useMemo(() => getEditorFieldErrors(content, false, saveIssues), [content, saveIssues])
  const fieldErrors = useMemo(() => showAllFieldErrors ? allFieldErrors : Object.fromEntries(
    Object.entries(allFieldErrors).filter(([path]) => [...touchedFields].some(touched => touched === path || touched.startsWith(`${path}.`))),
  ), [allFieldErrors, touchedFields, showAllFieldErrors])
  const touchField = (path: string) => setTouchedFields(previous => previous.has(path) ? previous : new Set(previous).add(path))
  const [photoDraft, setPhotoDraft] = useState<EditorPhotoDraft | null>(null)
  const photoQueue = useRef<PendingPhotoUpload[]>([])
  const [remainingPhotos, setRemainingPhotos] = useState(0)
  const photoRequest = useRef(0)
  const photoCommitting = useRef(false)
  const latestContent = useRef(content)
  useLayoutEffect(() => { latestContent.current = content }, [content])
  const imageInput = useRef<HTMLInputElement>(null)
  const uploadKind = useRef<InvitationPhotoKind>('hero')
  const blobs = useRef<string[]>([])
  const tabRefs = useRef<Record<string, HTMLElement | null>>({})
  const tabList = useRef<HTMLDivElement | null>(null)
  const isDirty = serializedContent !== saved
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    saving.current || (isDirty && currentLocation.pathname !== nextLocation.pathname),
  )

  useEffect(() => {
    if (blocker.state === 'blocked' && (busy || !isDirty)) blocker.reset()
  }, [blocker, busy, isDirty])

  useEffect(() => {
    if (!isDirty && !isSaving) return
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', guard)
    return () => window.removeEventListener('beforeunload', guard)
  }, [isDirty, isSaving])

  useEffect(() => () => { photoRequest.current++; blobs.current.forEach(url => URL.revokeObjectURL(url)) }, [])

  useLayoutEffect(() => {
    // Align the initial Basic tab and the independent form scroller together.
    const resetInitialPosition = () => {
      if (tabRefs.current.basic?.getAttribute('aria-selected') !== 'true') return
      tabList.current?.scrollTo({ left: 0, behavior: 'instant' })
      editorFormScroll.current?.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
    resetInitialPosition()
    const frame = requestAnimationFrame(resetInitialPosition)
    return () => cancelAnimationFrame(frame)
  }, [invitation.id])

  const selectSection = (id: SectionId) => {
    setSection(id)
    setOverlay(null)
  }

  useLayoutEffect(() => {
    editorFormScroll.current?.scrollTo({ top: 0, behavior: 'instant' })
    const list = tabList.current
    const tab = tabRefs.current[section]
    if (!list || !tab) return
    const style = getComputedStyle(list)
    return animateHorizontalItemCenter(list, tab, {
      duration: parseCssDuration(style.getPropertyValue('--editor-tab-duration')),
      easing: cssTimingFunction(style.getPropertyValue('--editor-tab-easing')),
    })
  }, [section])

  function applySaved(result: Invitation) {
    setSavedAwaitingReload(false)
    setVersion(result.version)
    setLastSaved(result.updatedAt)
    setSaved(JSON.stringify(result.content))
  }

  function updateListAfterSave(result: Invitation) {
    return moveInvitationToFront(queryClient, result.ownerId, {
      id: result.id,
      status: result.status,
      managementTitle: result.content.managementTitle,
      weddingDate: result.content.date || null,
      updatedAt: result.updatedAt,
      coverPhoto: result.content.heroPhoto,
    })
  }

  async function reloadLatest() {
    if (saving.current) return
    saving.current = true
    setOperation('reload')
    try {
      const latest = await invitationsApi.getDetail(invitation.id, invitation.ownerId)
      if (savedAwaitingReload) await updateListAfterSave(latest)
      applySaved(latest)
      setContent(latest.content)
      setIssues([])
      setOverlay(null)
    } catch {
      notify('최신 내용을 불러오지 못했어요', 'error')
    } finally {
      saving.current = false
      setOperation(null)
    }
  }

  const save = async () => {
    if (saving.current || !isDirty) return
    if (savedAwaitingReload) { setOverlay('conflict'); return }
    setShowAllFieldErrors(true)
    const nextIssues = validateInvitationSave(content, false)
    setIssues(nextIssues)
    if (nextIssues.length) {
      setOverlay('validation')
      return
    }
    const submitted = content
    saving.current = true
    setOperation('save')
    try {
      const result = await invitationsApi.save(invitation.id, submitted, version, invitation.ownerId)
      await updateListAfterSave(result)
      applySaved(result)
      setContent(previous => {
        if (previous === submitted) return result.content
        const savedPhotos = [result.content.heroPhoto, result.content.guestbookPhoto, ...result.content.gallery]
        const mergePhoto = (photo: Photo | null) => {
          const savedPhoto = savedPhotos.find(candidate => candidate?.id === photo?.id)
          return photo && savedPhoto?.storageKey ? { ...photo, url: savedPhoto.url || photo.url, storageKey: savedPhoto.storageKey } : photo
        }
        return {
          ...previous,
          heroPhoto: mergePhoto(previous.heroPhoto),
          guestbookPhoto: mergePhoto(previous.guestbookPhoto),
          gallery: previous.gallery.map(photo => mergePhoto(photo)!),
        }
      })
      setOverlay(null)
      notify('청첩장을 저장했어요')
    } catch (error) {
      if (error instanceof InvitationReloadRequiredError) {
        void queryClient.invalidateQueries({ queryKey: invitationListKey(invitation.ownerId) })
        setSavedAwaitingReload(true)
        setOverlay('conflict')
      } else if (isInvitationVersionConflict(error)) setOverlay('conflict')
      else notify(error instanceof Error ? error.message : '청첩장을 저장하지 못했어요', 'error')
    } finally {
      saving.current = false
      setOperation(null)
    }
  }

  const requestUpload = (kind: InvitationPhotoKind) => {
    if (kind === 'gallery' && remainingGallerySlots(latestContent.current.gallery.length) === 0) {
      notify(`갤러리는 ${MAX_GALLERY_PHOTOS}장까지 담아요`, 'info')
      return
    }
    uploadKind.current = kind
    if (imageInput.current) imageInput.current.multiple = kind === 'gallery'
    imageInput.current?.click()
  }

  const startPhotoUpload = (upload: PendingPhotoUpload) => {
    photoCommitting.current = false
    const request = ++photoRequest.current
    const url = URL.createObjectURL(upload.file)
    blobs.current.push(url)
    const photo: Photo = { id: newId(), url, name: upload.file.name, status: 'processing', focalX: 50, focalY: 50, zoom: 1 }
    setPhotoDraft({ photo, kind: upload.kind, targetId: null, index: upload.kind === 'gallery' ? latestContent.current.gallery.length : 0 })
    setOverlay('photo')
    prepareImage(url, upload.file.type).then(prepared => {
      if (request !== photoRequest.current) return
      setPhotoDraft(previous => previous?.photo.id === photo.id ? { ...previous, photo: { ...previous.photo, url: prepared, status: 'ready' } } : previous)
    }).catch(() => {
      if (request !== photoRequest.current) return
      setPhotoDraft(previous => previous?.photo.id === photo.id ? { ...previous, photo: { ...previous.photo, status: 'error' } } : previous)
      notify('다른 사진을 선택해 주세요', 'error')
    }).finally(() => {
      URL.revokeObjectURL(url)
      blobs.current = blobs.current.filter(value => value !== url)
    })
  }

  const prepareFiles = (files: FileList | null) => {
    if (!files?.length) return
    const kind = uploadKind.current
    if (kind === 'guestbook' && !latestContent.current.guestbookEnabled) {
      if (imageInput.current) imageInput.current.value = ''
      return
    }
    const available = kind !== 'gallery' ? 1 : remainingGallerySlots(latestContent.current.gallery.length)
    const selected = [...files].slice(0, available).filter(file => {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { notify('JPEG·PNG·WebP 사진을 골라주세요', 'info'); return false }
      if (file.size > 20 * 1024 * 1024) { notify('20MB 이하 사진을 골라주세요', 'info'); return false }
      return true
    })
    if (files.length > available) notify(kind === 'hero' ? '대표 사진은 한 장만 골라주세요' : kind === 'guestbook' ? '방명록 사진은 한 장만 골라주세요' : `갤러리는 ${MAX_GALLERY_PHOTOS}장까지 담아요`, 'info')
    if (selected.length) {
      const uploads = selected.map(file => ({ file, kind }))
      photoQueue.current = uploads.slice(1)
      setRemainingPhotos(photoQueue.current.length)
      startPhotoUpload(uploads[0])
    }
    if (imageInput.current) imageInput.current.value = ''
  }

  const openPhoto = (id: string) => {
    const kind: InvitationPhotoKind = content.heroPhoto?.id === id ? 'hero' : content.guestbookPhoto?.id === id ? 'guestbook' : 'gallery'
    const photo = kind === 'hero' ? content.heroPhoto : kind === 'guestbook' ? content.guestbookPhoto : content.gallery.find(item => item.id === id)
    if (!photo) return
    photoCommitting.current = false
    photoRequest.current++
    photoQueue.current = []
    setRemainingPhotos(0)
    setPhotoDraft({ photo: structuredClone(photo), kind, targetId: id, index: kind === 'gallery' ? content.gallery.findIndex(item => item.id === id) : 0 })
    setOverlay('photo')
  }
  const closePhoto = () => { photoCommitting.current = true; photoRequest.current++; photoQueue.current = []; setRemainingPhotos(0); setOverlay(null) }
  const advancePhoto = () => {
    const next = photoQueue.current.shift()
    setRemainingPhotos(photoQueue.current.length)
    if (!next) { setOverlay(null); return }
    const request = photoRequest.current
    requestAnimationFrame(() => { if (request === photoRequest.current) startPhotoUpload(next) })
  }
  const confirmPhoto = () => {
    if (!photoDraft || photoDraft.photo.status !== 'ready' || photoCommitting.current) return
    photoCommitting.current = true
    const draft = photoDraft
    setContent(previous => {
      if (draft.kind === 'hero') return { ...previous, heroPhoto: { ...draft.photo } }
      if (draft.kind === 'guestbook') return previous.guestbookEnabled ? { ...previous, guestbookPhoto: { ...draft.photo } } : previous
      const gallery = previous.gallery.filter(photo => photo.id !== draft.targetId)
      if (!draft.targetId && gallery.length >= MAX_GALLERY_PHOTOS) return previous
      gallery.splice(draft.index, 0, { ...draft.photo })
      return { ...previous, gallery, galleryEnabled: gallery.length > 0 }
    })
    advancePhoto()
  }
  const deletePhoto = (kind: InvitationPhotoKind, id: string) => setContent(previous => {
    if (kind === 'hero') return { ...previous, heroPhoto: null }
    if (kind === 'guestbook') return { ...previous, guestbookPhoto: null }
    const gallery = previous.gallery.filter(photo => photo.id !== id)
    return { ...previous, gallery, galleryEnabled: gallery.length > 0 }
  })

  const confirmVenue = (venue: VenuePlace) => {
    setContent(previous => ({ ...previous, venueName: venue.name, address: venue.address, placeId: venue.id.startsWith('address-') ? '' : venue.id, lat: venue.lat, lng: venue.lng, locationConfirmed: true }))
    setOverlay(null)
    notify('예식장 위치를 선택했어요')
  }

  const form = <EditorForms section={section} content={content} setContent={setContent} fieldErrors={fieldErrors} onFieldBlur={touchField} onPhotoUpload={requestUpload} onPhotoAction={openPhoto} onPhotoDelete={deletePhoto} onVenueSearch={() => setOverlay('venue')} onFont={() => setOverlay('font')} />

  return <><div className={`editor-layout ${fullPreview ? 'has-full-preview' : ''}`} inert={isSaving}>
    <div ref={editorPanel} className="editor-main-panel">
      <ScreenHeader className="editor-header" title="청첩장 편집" align="center" back={{ label: '내 청첩장으로 돌아가기', disabled: busy, onClick: () => { setOverlay(null); navigate('/invitations') } }} actions={<Button type="button" variant="ghost" className="action-feedback editor-preview-action" onClick={() => setFullPreview(true)}>미리보기</Button>} />
      <Tabs value={section} onValueChange={value => selectSection(value as SectionId)} className="editor-tabs">
        <div className="editor-tabs-bar">
          <TabsList ref={tabList} variant="line" className="editor-tabs-list" aria-label="청첩장 편집 항목">
            {editorSections.map(item => <TabsTrigger ref={node => { tabRefs.current[item.id] = node }} key={item.id} value={item.id} className="editor-item-tab">{item.label}</TabsTrigger>)}
            <TabsIndicator className="editor-tab-indicator" />
          </TabsList>
        </div>
        <div ref={editorFormScroll} className="editor-form-scroll content-scroll-region" role="region" tabIndex={0} aria-label="청첩장 편집 내용">
          {editorSections.map(item => <TabsContent key={item.id} value={item.id} className="editor-tab-content">{item.id === section && <>{form}<div className="editor-last-saved">{lastSaved ? `마지막 저장 ${new Date(lastSaved).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` : '아직 저장하지 않았어요'}</div></>}</TabsContent>)}
        </div>
      </Tabs>
      <div className="editor-bottom-actions">
        <ScrollFade targetRef={editorFormScroll} />
        <Button type="button" size="lg" className="editor-primary-action" disabled={!isDirty} loadingLabel={isSaving ? '저장 중' : busy ? '불러오는 중' : undefined} onClick={() => void save()}>
          {savedAwaitingReload ? '최신 내용 확인' : '저장하기'}
        </Button>
      </div>
    </div>

    <aside className="editor-desktop-preview invitation-paper" style={previewSurface} aria-label="청첩장 실시간 미리보기"><ScreenHeader className="editor-preview-heading" title="실시간 미리보기" align="center" actions={<Button type="button" variant="ghost" size="icon" className="icon-button" aria-label="미리보기 전체 화면" onClick={() => setFullPreview(true)}><Maximize2 size={24} /></Button>} /><div className="scroll-region"><div ref={desktopPreviewScroll} className="editor-preview-scroll"><InvitationRenderer content={previewContent} mode="preview" /></div><ScrollFade targetRef={desktopPreviewScroll} /></div><p className="editor-preview-caption">빈 입력란은 예시로 보여요. 입력한 내용만 저장돼요.</p></aside>

    <DialogPrimitive.Root open={fullPreview} onOpenChange={setFullPreview}><DialogPrimitive.Portal><DialogPrimitive.Backdrop className="editor-full-backdrop" /><DialogPrimitive.Popup className="editor-full-preview invitation-paper" style={previewSurface}><DialogPrimitive.Title className="sr-only">청첩장 전체 미리보기</DialogPrimitive.Title><ScreenHeader className="editor-full-header" title="미리보기" align="center" back={{ label: '편집으로 돌아가기', onClick: () => setFullPreview(false) }} /><div ref={fullPreviewScroll} className="editor-full-scroll"><InvitationRenderer content={previewContent} mode="preview" /></div><ScrollFade targetRef={fullPreviewScroll} enabled={fullPreview} /></DialogPrimitive.Popup></DialogPrimitive.Portal></DialogPrimitive.Root>

    <input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="사진 파일 선택" onChange={event => prepareFiles(event.target.files)} />

    <EditorValidationSheet open={overlay === 'validation' && blocker.state !== 'blocked'} onOpenChange={open => { if (!open) setOverlay(null) }} issues={issues} content={content} publish={false} />



    <BottomSheet open={overlay === 'font' && blocker.state !== 'blocked'} onOpenChange={open => { if (!open) setOverlay(null) }} title="우리에게 어울리는 글꼴" description="원하는 글꼴을 누르면 바로 적용돼요." panel="editor"><InvitationFontPicker value={content.font} onSelect={font => { setContent(previous => ({ ...previous, font })); setOverlay(null) }} /></BottomSheet>





    <EditorPhotoModal containerRef={editorPanel} open={overlay === 'photo' && blocker.state !== 'blocked'} draft={photoDraft} content={previewContent} remaining={remainingPhotos} onClose={closePhoto} onClosed={() => { if (overlay !== 'photo') setPhotoDraft(null) }} onCrop={crop => setPhotoDraft(previous => previous ? { ...previous, photo: { ...previous.photo, ...crop } } : previous)} onConfirm={confirmPhoto} />

    <EditorVenueModal containerRef={editorPanel} open={overlay === 'venue' && blocker.state !== 'blocked'} onClose={() => setOverlay(null)} onSelect={confirmVenue} />

    <ModalPopup open={overlay === 'conflict' && blocker.state !== 'blocked'} onOpenChange={open => { if (!open) setOverlay(null) }} title={savedAwaitingReload ? '저장한 내용을 확인해 주세요' : '다른 곳에서 먼저 저장했어요'} description={savedAwaitingReload ? '서버에 저장했어요. 계속 편집하려면 최신 내용을 불러와 주세요.' : '최신 내용을 불러오면 현재 입력은 사라져요.'} footer={<div className="editor-popup-actions"><Button variant="secondary" onClick={() => setOverlay(null)}>취소</Button><Button variant="destructive" disabled={busy} onClick={() => void reloadLatest()}>최신 내용 불러오기</Button></div>} />

    <ModalPopup open={!busy && isDirty && blocker.state === 'blocked'} onOpenChange={open => { if (!open && !busy && blocker.state === 'blocked') blocker.reset() }} title="저장하지 않고 나갈까요?" description="지금 나가면 저장하지 않은 내용이 사라져요." footer={<div className="editor-popup-actions"><Button variant="secondary" disabled={busy} onClick={() => { if (blocker.state === 'blocked') blocker.reset() }}>취소</Button><Button variant="destructive" disabled={busy} onClick={() => { if (blocker.state === 'blocked') blocker.proceed() }}>나가기</Button></div>} />
  </div><span className="sr-only" role="status">{isSaving ? '청첩장을 저장하고 있어요' : ''}</span></>
}


function prepareImage(url: string, type: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const ratio = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight))
        canvas.width = Math.round(image.naturalWidth * ratio)
        canvas.height = Math.round(image.naturalHeight * ratio)
        const context = canvas.getContext('2d')
        if (!context || !canvas.width || !canvas.height) return reject(new Error('invalid-image'))
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL(type === 'image/png' ? 'image/png' : 'image/jpeg', 0.83))
      } catch { reject(new Error('image-processing-failed')) }
    }
    image.onerror = () => reject(new Error('invalid-image'))
    image.src = url
  })
}
