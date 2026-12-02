import { springValue } from 'motion'

export const buttonPressSpring = {
  type: 'spring',
  stiffness: 450,
  damping: 30.6,
  mass: 1,
} as const

export const pressedButtonScale = 0.94

const actionButton = '.button:not(.ghost, .link, .icon-button, .press-demo-button, [data-no-press-scale], :disabled, [aria-disabled="true"], [data-disabled])'

export function enableButtonPressFeedback() {
  const listeners = new AbortController()
  const options = { capture: true, signal: listeners.signal }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const scales = new WeakMap<HTMLElement, ReturnType<typeof springValue<number>>>()
  let activeButton: HTMLElement | null = null
  let activePointer: number | null = null
  let activeKey: string | null = null

  function setScale(button: HTMLElement, target: number) {
    let scale = scales.get(button)
    if (!scale) {
      scale = springValue<number>(1, buttonPressSpring)
      scale.on('change', (value) => button.style.setProperty('--button-press-scale', String(value)))
      scales.set(button, scale)
    }
    if (reducedMotion.matches) scale.jump(1)
    else scale.set(target)
  }

  function release() {
    if (activeButton) {
      activeButton.removeAttribute('data-button-pressed')
      setScale(activeButton, 1)
    }
    activeButton = null
    activePointer = null
    activeKey = null
  }

  function press(target: EventTarget | null) {
    const button = target instanceof Element ? target.closest(actionButton) : null
    if (!(button instanceof HTMLElement)) return false
    release()
    activeButton = button
    button.setAttribute('data-button-pressed', '')
    setScale(button, pressedButtonScale)
    return true
  }

  document.addEventListener('pointerdown', (event) => {
    if (event.isPrimary && event.button === 0 && press(event.target)) activePointer = event.pointerId
  }, options)

  function endPointer(event: PointerEvent) {
    if (event.pointerId === activePointer) release()
  }

  window.addEventListener('pointerup', endPointer, options)
  window.addEventListener('pointercancel', endPointer, options)
  document.addEventListener('keydown', (event) => {
    if (event.repeat || (event.key !== 'Enter' && !(event.key === ' ' && event.target instanceof HTMLButtonElement))) return
    if (press(event.target)) activeKey = event.key
  }, options)
  window.addEventListener('keyup', (event) => {
    if (event.key === activeKey) release()
  }, options)
  document.addEventListener('focusout', (event) => {
    if (activeKey && event.target === activeButton) release()
  }, options)
  window.addEventListener('blur', release, options)

  import.meta.hot?.dispose(() => {
    listeners.abort()
    release()
  })
}
