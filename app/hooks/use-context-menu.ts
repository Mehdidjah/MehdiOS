import { type MouseEvent as ReactMouseEvent, useEffect, useState } from 'react'

export interface MenuPosition {
  x: number
  y: number
}

const isInside = ({ target }: Event, selector: string) =>
  target instanceof Element && target.closest(selector) !== null

/**
 * Where a context menu is open, or null. Any click, the Escape key, or a
 * right-click somewhere else closes it.
 */
export function useContextMenu() {
  const [position, setPosition] = useState<MenuPosition | null>(null)
  const isOpen = position !== null

  useEffect(() => {
    if (!isOpen) return

    const listeners = new AbortController()
    const { signal } = listeners
    const close = () => setPosition(null)

    document.addEventListener(
      'click',
      (event) => {
        // Items with a submenu keep the menu open.
        if (!isInside(event, '[role="menuitem"][aria-haspopup]')) close()
      },
      { signal }
    )
    document.addEventListener('dblclick', close, { signal })
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') close()
      },
      { signal }
    )
    // Runs before the right-clicked element opens a menu of its own.
    document.addEventListener(
      'contextmenu',
      (event) => {
        if (!isInside(event, '[role="menu"]')) close()
      },
      { capture: true, signal }
    )

    return () => listeners.abort()
  }, [isOpen])

  const open = (event: ReactMouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setPosition({ x: event.clientX, y: event.clientY })
  }

  return { position, open }
}
