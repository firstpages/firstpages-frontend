import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react'

/** Keep visible page padding equal when native scrollbars consume layout space. */
export function useScrollbarGutter<T extends HTMLElement>(ref: RefObject<T | null>, enabled = true) {
  const disconnect = useRef(() => {})
  const observe = useCallback((element: T | null) => {
    disconnect.current()
    ref.current = element
    if (!element || !enabled) return
    const measure = () => {
      const style = getComputedStyle(element)
      const borders = parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth)
      const width = Math.max(0, element.offsetWidth - element.clientWidth - borders)
      const value = `${width}px`
      if (element.style.getPropertyValue('--scrollbar-gutter-width') !== value) {
        element.style.setProperty('--scrollbar-gutter-width', value)
      }
    }
    measure()
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    })
    observer.observe(element)
    disconnect.current = () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [ref, enabled])
  useLayoutEffect(() => {
    observe(ref.current)
    return () => disconnect.current()
  }, [observe, ref])
  return observe
}
