const key = 'firstpage-catalog-position'

export function rememberCatalogPosition(path: string) {
  try {
    const scroller = document.querySelector<HTMLElement>('.app-content-scroll')
    sessionStorage.setItem(key, JSON.stringify({ path, y: scroller?.scrollTop ?? window.scrollY }))
  } catch { /* Browsing remains usable when session storage is blocked. */ }
}

export function restoreCatalogPosition(path: string) {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return
    const position: unknown = JSON.parse(raw)
    if (typeof position !== 'object' || !position || !('path' in position) || !('y' in position) || position.path !== path || typeof position.y !== 'number') return
    const y = position.y
    sessionStorage.removeItem(key)
    requestAnimationFrame(() => {
      const scroller = document.querySelector<HTMLElement>('.app-content-scroll')
      if (scroller) scroller.scrollTo({ top: y, behavior: 'instant' })
      else window.scrollTo({ top: y, behavior: 'instant' })
    })
  } catch { /* Position restoration is optional and never blocks navigation. */ }
}
