import { useEffect, useState, type RefObject } from 'react'

/** Tracks the remaining content in either a scroll container or the page. */
export function useScrollBoundary(targetRef?: RefObject<HTMLElement | null>, enabled = true) {
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const target = targetRef?.current
    const content = target ?? document.body
    const eventTarget = target ?? window
    let frame = 0
    let disposed = false

    const measure = () => {
      frame = 0
      const scroller = target ?? document.scrollingElement
      if (!scroller) return
      const visibleHeight = target ? target.clientHeight : window.innerHeight
      setHasMore(scroller.scrollHeight - visibleHeight - scroller.scrollTop > 2)
    }
    const schedule = () => {
      if (!disposed && !frame) frame = requestAnimationFrame(measure)
    }
    const resize = new ResizeObserver(schedule)
    const observeContent = () => {
      resize.disconnect()
      resize.observe(content)
      for (const child of content.children) resize.observe(child)
      schedule()
    }
    const mutations = new MutationObserver(observeContent)
    mutations.observe(content, { childList: true, subtree: true, characterData: true })
    observeContent()
    eventTarget.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.visualViewport?.addEventListener('resize', schedule)
    content.addEventListener('load', schedule, true)
    void document.fonts.ready.then(schedule)

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resize.disconnect()
      mutations.disconnect()
      eventTarget.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.visualViewport?.removeEventListener('resize', schedule)
      content.removeEventListener('load', schedule, true)
    }
  }, [targetRef, enabled])

  return enabled && hasMore
}
