import { useLayoutEffect, type RefObject } from 'react'

const HERO_TARGETS = '.invitation-renderer > .template-intro, .invitation-renderer > .inv-cover'
const REVEAL_TARGETS = [
  HERO_TARGETS,
  '.inv-section > :not(svg):not(.inv-reveal-list):not(.guestbook-messages):not(.inv-gallery)',
  '.inv-reveal-list > *',
  '.inv-gallery:not(.inv-gallery-track) > button',
  '.inv-guestbook > .guestbook-messages > li',
  '.inv-footer > :not(svg)',
].join(', ')

const EXCLUDED = '[inert], .photo-crop-layout-probe, [disabled], [aria-disabled="true"], [data-disabled]'
const TRIGGER_INSET = .2
const MAX_TRIGGER_INSET = 160
const IMAGE_WAIT_LIMIT = 1500
type Bounds = { top: number; right: number; bottom: number; left: number }

/** A renderer owns its reveal state; editing text never starts the sequence again. */
export function useInvitationReveal(rootRef: RefObject<HTMLElement | null>, identity: string, enabled = true) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !enabled || root.closest('[inert], .photo-crop-layout-probe')) return
    const owner = root.ownerDocument
    const view = owner.defaultView
    if (!view || !view.IntersectionObserver || !view.MutationObserver || !view.matchMedia) return

    // Keep the preview's own scrollport even while its desktop column is hidden.
    let scrollRoot: HTMLElement | null = root.parentElement
    while (scrollRoot && !/^(auto|scroll)$/.test(view.getComputedStyle(scrollRoot).overflowY)) scrollRoot = scrollRoot.parentElement

    const tracked = new Set<HTMLElement>()
    const pending = new Set<HTMLElement>()
    const seen = new WeakSet<HTMLElement>()
    const imagesReady = new WeakSet<HTMLElement>()
    const imageWaits = new Map<HTMLElement, () => void>()
    let intersections: IntersectionObserver | undefined
    let mutations: MutationObserver | undefined
    let resize: ResizeObserver | undefined
    let preference: MediaQueryList | undefined
    let observerInset = -1
    let frame = 0
    let disposed = false
    let failed = false
    let printed = false

    const clear = (element: HTMLElement) => {
      element.removeAttribute('data-inv-reveal')
      element.removeAttribute('data-inv-reveal-kind')
      element.style.removeProperty('--inv-reveal-order')
    }
    const settle = (element: HTMLElement) => {
      if (element.dataset.invReveal) element.dataset.invReveal = 'settled'
      element.style.removeProperty('--inv-reveal-order')
      pending.delete(element)
      imageWaits.get(element)?.()
      intersections?.unobserve(element)
    }
    const settleAll = () => {
      intersections?.disconnect()
      tracked.forEach(settle)
    }
    const failOpen = () => {
      failed = true
      intersections?.disconnect()
      mutations?.disconnect()
      resize?.disconnect()
      view.cancelAnimationFrame(frame)
      imageWaits.forEach(cancel => cancel())
      pending.clear()
      tracked.forEach(clear)
    }

    const visibleBounds = (): Bounds | null => {
      if (!root.getClientRects().length) return null
      const bounds = { top: 0, right: view.innerWidth, bottom: view.innerHeight, left: 0 }
      // An explicit IO root alone can intersect while outside the browser viewport.
      // Clip to every enclosing scroll/clip area before deciding what is visible.
      for (let parent = root.parentElement; parent; parent = parent.parentElement) {
        const style = view.getComputedStyle(parent)
        const rect = parent.getBoundingClientRect()
        const top = rect.top + parent.clientTop
        const left = rect.left + parent.clientLeft
        if (/^(auto|scroll|hidden|clip)$/.test(style.overflowY)) {
          bounds.top = Math.max(bounds.top, top)
          bounds.bottom = Math.min(bounds.bottom, top + parent.clientHeight)
        }
        if (/^(auto|scroll|hidden|clip)$/.test(style.overflowX)) {
          bounds.left = Math.max(bounds.left, left)
          bounds.right = Math.min(bounds.right, left + parent.clientWidth)
        }
      }
      return bounds.bottom > bounds.top && bounds.right > bounds.left ? bounds : null
    }
    const atScrollEnd = () => {
      const scroller = scrollRoot ?? owner.scrollingElement
      return !!scroller && scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= 2
    }
    const fitsTrigger = (element: HTMLElement, bounds: Bounds, inset: number) => {
      const rect = element.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0 && rect.bottom > bounds.top && rect.top < bounds.bottom - inset && rect.right > bounds.left && rect.left < bounds.right
    }

    const schedule = () => {
      if (frame || disposed || failed) return
      frame = view.requestAnimationFrame(() => {
        frame = 0
        try { check() } catch { failOpen() }
      })
    }
    const heroReady = (element: HTMLElement) => {
      if (imagesReady.has(element)) return true
      const images = [...element.querySelectorAll('img')].filter(image => !image.complete)
      if (!images.length) { imagesReady.add(element); return true }
      if (imageWaits.has(element)) return false
      let timer = 0
      const cancel = () => {
        view.clearTimeout(timer)
        images.forEach(image => { image.removeEventListener('load', onImage); image.removeEventListener('error', onImage) })
        imageWaits.delete(element)
      }
      const finish = () => {
        cancel()
        imagesReady.add(element)
        // Recheck position: loading must never finish a reveal below the viewport.
        schedule()
      }
      const onImage = () => { if (images.every(image => image.complete || !element.contains(image))) finish() }
      imageWaits.set(element, cancel)
      images.forEach(image => { image.addEventListener('load', onImage); image.addEventListener('error', onImage) })
      timer = view.setTimeout(finish, IMAGE_WAIT_LIMIT)
      onImage()
      return imagesReady.has(element)
    }
    const configureObserver = (inset: number) => {
      if (intersections && observerInset === inset) return
      intersections?.disconnect()
      observerInset = inset
      // Pixels are intentional: percentage root margins use width, not height.
      intersections = new view.IntersectionObserver(schedule, { root: scrollRoot, threshold: 0, rootMargin: `0px 0px -${inset}px 0px` })
      pending.forEach(element => intersections?.observe(element))
    }
    const check = () => {
      if (disposed || failed) return
      if (preference?.matches || printed) { settleAll(); return }
      const bounds = visibleBounds()
      if (!bounds) return
      const inset = Math.round(Math.min(MAX_TRIGGER_INSET, (bounds.bottom - bounds.top) * TRIGGER_INSET))
      configureObserver(inset)
      // At the actual end, the last visible lines cannot move into the inset zone.
      const triggerInset = atScrollEnd() ? 0 : inset
      const visible = [...pending]
        .filter(element => root.contains(element) && fitsTrigger(element, bounds, triggerInset))
        .sort((a, b) => a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
      // Start with the main photograph; only hold the body while that cover is visible.
      if (visible.some(element => element.matches(HERO_TARGETS) && !heroReady(element))) return
      let order = 0
      for (const element of visible) {
        if (element.closest(EXCLUDED)) { settle(element); continue }
        element.style.setProperty('--inv-reveal-order', String(Math.min(order++, 3)))
        element.dataset.invReveal = 'shown'
        pending.delete(element)
        intersections?.unobserve(element)
      }
    }

    const register = (element: Element) => {
      if (!(element instanceof HTMLElement) || !root.contains(element) || seen.has(element) || element.closest(EXCLUDED)) return
      seen.add(element)
      tracked.add(element)
      // Keep everything visible while motion is disabled; do not queue it for later.
      if (preference?.matches || printed) return
      element.dataset.invReveal = 'pending'
      if (element.matches(HERO_TARGETS)) element.dataset.invRevealKind = 'hero'
      pending.add(element)
      intersections?.observe(element)
    }
    const scan = (element: Element) => {
      if (element.matches(REVEAL_TARGETS)) register(element)
      element.querySelectorAll(REVEAL_TARGETS).forEach(register)
      schedule()
    }
    const revealFocus = (target: Element) => {
      for (let element: Element | null = target; element && root.contains(element); element = element.parentElement) {
        if (element instanceof HTMLElement && tracked.has(element)) settle(element)
        if (element === root) break
      }
    }
    const onFocus = (event: FocusEvent) => {
      if (disposed || failed || !(event.target instanceof Element)) return
      try { revealFocus(event.target) } catch { failOpen() }
    }
    const onPreferenceChange = () => {
      if (disposed || failed || !preference?.matches) return
      try { settleAll() } catch { failOpen() }
    }
    const onBeforePrint = () => {
      if (disposed || failed) return
      printed = true
      try { settleAll() } catch { failOpen() }
    }

    try {
      preference = view.matchMedia('(prefers-reduced-motion: reduce)')
      // Construct early so unsupported/broken observers fail open before hiding content.
      configureObserver(0)
      mutations = new view.MutationObserver(records => {
        if (disposed || failed) return
        try {
          // Reparented/removed items must not replay an old CSS animation if reused.
          for (const record of records) for (const node of record.removedNodes) {
            if (!(node instanceof Element)) continue
            for (const element of tracked) if (node === element || node.contains(element)) settle(element)
          }
          for (const record of records) for (const node of record.addedNodes) {
            if (node instanceof Element) scan(node)
          }
        } catch { failOpen() }
      })
      if (view.ResizeObserver) {
        resize = new view.ResizeObserver(schedule)
        resize.observe(root)
        if (scrollRoot) resize.observe(scrollRoot)
        resize.observe(owner.documentElement)
      }

      root.addEventListener('focusin', onFocus)
      owner.addEventListener('scroll', schedule, { capture: true, passive: true })
      view.addEventListener('resize', schedule)
      view.addEventListener('beforeprint', onBeforePrint)
      if (preference.addEventListener) preference.addEventListener('change', onPreferenceChange)
      else preference.addListener(onPreferenceChange)
      mutations.observe(root, { childList: true, subtree: true })
      scan(root)
      if (owner.activeElement instanceof Element && root.contains(owner.activeElement)) revealFocus(owner.activeElement)
    } catch { failOpen() }

    return () => {
      disposed = true
      intersections?.disconnect()
      mutations?.disconnect()
      resize?.disconnect()
      view.cancelAnimationFrame(frame)
      imageWaits.forEach(cancel => cancel())
      root.removeEventListener('focusin', onFocus)
      owner.removeEventListener('scroll', schedule, true)
      view.removeEventListener('resize', schedule)
      view.removeEventListener('beforeprint', onBeforePrint)
      if (preference?.removeEventListener) preference.removeEventListener('change', onPreferenceChange)
      else preference?.removeListener(onPreferenceChange)
      tracked.forEach(clear)
      tracked.clear()
      pending.clear()
    }
  }, [rootRef, identity, enabled])
}
