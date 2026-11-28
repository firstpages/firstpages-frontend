import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { closestCenter, defaultDropAnimationSideEffects, DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors, type Announcements, type DragEndEvent } from '@dnd-kit/core'
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Photo } from '@/features/invitations/types'
import { EditorPhotoImage, PhotoCard } from './EditorPhotoCard'
import './editor-gallery.css'

function readMotion() {
  const style = getComputedStyle(document.documentElement)
  return {
    duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : parseFloat(style.getPropertyValue('--gallery-sort-duration')),
    easing: style.getPropertyValue('--ease').trim(),
  }
}

export function EditorGallery({ photos, onReorder, onPhotoAction, onPhotoDelete, children }: {
  photos: Photo[]
  onReorder: (activeId: string, overId: string) => void
  onPhotoAction: (id: string) => void
  onPhotoDelete: (id: string) => void
  children: ReactNode
}) {
  const id = useId()
  const hintId = `${id}-hint`
  const [activePhoto, setActivePhoto] = useState<Photo | null>(null)
  const [motion, setMotion] = useState(readMotion)
  const suppressClick = useRef(false)
  const clickTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 240, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  )
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotion(readMotion())
    preference.addEventListener('change', update)
    return () => { preference.removeEventListener('change', update); clearTimeout(clickTimer.current) }
  }, [])

  const finish = () => {
    setActivePhoto(null)
    // Touch browsers may synthesize a delayed click after the drop.
    clearTimeout(clickTimer.current)
    clickTimer.current = setTimeout(() => { suppressClick.current = false }, 400)
  }
  const end = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onReorder(String(active.id), String(over.id))
    finish()
  }
  const position = (photoId: string | number) => photos.findIndex(photo => photo.id === photoId) + 1
  const announcements: Announcements = {
    onDragStart: ({ active }) => `${position(active.id)}번째 사진을 들었어요. 방향키로 순서를 바꾸고 스페이스 또는 Enter로 놓으세요. Escape로 취소해요.`,
    onDragOver: ({ over }) => over ? `${photos.length}장 중 ${position(over.id)}번째 자리예요.` : '사진 목록 밖이에요.',
    onDragEnd: ({ over }) => over ? `${position(over.id)}번째 자리에 사진을 놓았어요.` : '순서 변경을 취소했어요.',
    onDragCancel: () => '순서 변경을 취소했어요.',
  }

  return <DndContext id={id} sensors={sensors} collisionDetection={closestCenter} accessibility={{ announcements, screenReaderInstructions: { draggable: 'Enter로 사진을 조정해요. 스페이스로 사진을 든 뒤 방향키로 순서를 바꾸고, 스페이스 또는 Enter로 놓으세요. Escape로 취소해요.' } }} onDragStart={({ active }) => {
    clearTimeout(clickTimer.current)
    suppressClick.current = true
    setActivePhoto(photos.find(photo => photo.id === active.id) ?? null)
  }} onDragEnd={end} onDragCancel={finish}>
    <SortableContext items={photos} strategy={rectSortingStrategy}>
      <div className="editor-gallery-grid" role="group" aria-label="갤러리 사진 목록" aria-describedby={photos.length ? hintId : undefined}>
        {photos.map((photo, index) => <SortablePhoto key={photo.id} photo={photo} index={index} count={photos.length} motion={motion} onClick={() => { if (!suppressClick.current) onPhotoAction(photo.id) }} onDelete={() => onPhotoDelete(photo.id)} />)}
        {children}
      </div>
    </SortableContext>
    {createPortal(<DragOverlay className="editor-gallery-drag-overlay" zIndex={100} dropAnimation={motion.duration ? { ...motion, sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0' } } }) } : null}>
      {activePhoto && <div className="editor-photo-card editor-gallery-drag-preview" aria-hidden="true"><EditorPhotoImage photo={activePhoto} /></div>}
    </DragOverlay>, document.body)}
    {photos.length > 0 && <p id={hintId} className="editor-field-hint">사진을 길게 눌러 끌면 순서가 바뀌어요. 짧게 누르면 자르기와 초점을 조정해요.</p>}
  </DndContext>
}

function SortablePhoto({ photo, index, count, motion, onClick, onDelete }: {
  photo: Photo
  index: number
  count: number
  motion: ReturnType<typeof readMotion>
  onClick: () => void
  onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: photo.id, transition: motion })
  return <div ref={setNodeRef} className="editor-sortable-photo" data-dragging={isDragging || undefined} style={{ transform: CSS.Transform.toString(transform), transition: motion.duration ? transition : undefined }}>
    <PhotoCard photo={photo} onClick={onClick} onDelete={onDelete} buttonProps={{ ...attributes, ...listeners, ref: setActivatorNodeRef, 'aria-label': `${photo.name} 사진 설정, ${count}장 중 ${index + 1}번째`, 'aria-roledescription': '순서를 바꿀 수 있는 사진', onContextMenu: event => event.preventDefault() }} />
  </div>
}
