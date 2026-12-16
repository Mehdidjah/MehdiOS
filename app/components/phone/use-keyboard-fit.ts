import { type RefObject, useEffect } from 'react'

/** Less than this is a browser toolbar and not a keyboard. */
const MIN_KEYBOARD_HEIGHT = 120

/**
 * Keeps the phone above the on-screen keyboard. Browsers lay the keyboard over
 * the page and scroll the page up instead of making it shorter.
 */
export function useKeyboardFit(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return

    const fit = () => {
      const phone = ref.current
      if (!phone) return

      const { height, offsetTop, scale } = viewport
      const fullHeight = document.documentElement.clientHeight
      const isKeyboardOpen =
        scale < 1.01 && fullHeight - height > MIN_KEYBOARD_HEIGHT

      phone.toggleAttribute('data-keyboard', isKeyboardOpen)
      phone.style.height = isKeyboardOpen ? `${height}px` : ''
      phone.style.top = isKeyboardOpen ? `${offsetTop}px` : ''
    }

    viewport.addEventListener('resize', fit)
    viewport.addEventListener('scroll', fit)
    return () => {
      viewport.removeEventListener('resize', fit)
      viewport.removeEventListener('scroll', fit)
    }
  }, [ref])
}
