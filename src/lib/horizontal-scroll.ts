/** Center an item within its own horizontal scroller, without scrolling the page. */
export function centerHorizontalItem(container: HTMLElement, item: HTMLElement, behavior?: ScrollBehavior) {
  if (!container.contains(item)) return
  const itemBounds = item.getBoundingClientRect()
  const containerBounds = container.getBoundingClientRect()
  const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth)
  const left = Math.max(0, Math.min(maxLeft, container.scrollLeft + itemBounds.left - containerBounds.left - (container.clientWidth - itemBounds.width) / 2))
  container.scrollTo({ left, behavior: behavior ?? (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth') })
}

const activeScrollAnimations = new WeakMap<HTMLElement, () => void>()

/** Match a tab indicator's timing while keeping direct scrolling in the user's control. */
export function animateHorizontalItemCenter(
  container: HTMLElement,
  item: HTMLElement,
  { duration, easing }: { duration: number; easing: (progress: number) => number },
): () => void {
  activeScrollAnimations.get(container)?.()
  if (!container.contains(item)) return () => {}

  const initialLeft = container.scrollLeft
  // An instant scroll to the current position interrupts any native smooth scroll.
  container.scrollTo({ left: initialLeft, behavior: 'instant' })
  const itemBounds = item.getBoundingClientRect()
  const containerBounds = container.getBoundingClientRect()
  const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth)
  const targetLeft = Math.max(0, Math.min(maxLeft, initialLeft + itemBounds.left - containerBounds.left - (container.clientWidth - itemBounds.width) / 2))
  const distance = targetLeft - initialLeft

  if (Math.abs(distance) < 0.5 || !Number.isFinite(duration) || duration <= 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    container.scrollTo({ left: targetLeft, behavior: 'instant' })
    return () => {}
  }

  let frame = 0
  let cancelled = false
  const started = performance.now()
  const cancel = () => {
    if (cancelled) return
    cancelled = true
    cancelAnimationFrame(frame)
    container.removeEventListener('pointerdown', cancel)
    container.removeEventListener('touchstart', cancel)
    container.removeEventListener('wheel', cancel)
    if (activeScrollAnimations.get(container) === cancel) activeScrollAnimations.delete(container)
  }
  const step = (now: number) => {
    if (cancelled) return
    if (!container.isConnected) { cancel(); return }
    const progress = Math.min(1, Math.max(0, (now - started) / duration))
    container.scrollTo({ left: progress === 1 ? targetLeft : initialLeft + distance * easing(progress), behavior: 'instant' })
    if (progress === 1) cancel()
    else frame = requestAnimationFrame(step)
  }

  activeScrollAnimations.set(container, cancel)
  container.addEventListener('pointerdown', cancel, { passive: true })
  container.addEventListener('touchstart', cancel, { passive: true })
  container.addEventListener('wheel', cancel, { passive: true })
  frame = requestAnimationFrame(step)
  return cancel
}
