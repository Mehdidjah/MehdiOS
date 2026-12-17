'use client'

import type { ComponentPropsWithoutRef } from 'react'
import { useWindow } from './window-context'

/** A bar the window is dragged by. Double-clicking it fills the screen. */
export function WindowDragArea({
  as: Element = 'div',
  ...props
}: ComponentPropsWithoutRef<'div'> & { as?: 'div' | 'header' }) {
  const { addDragHandle, toggleFullscreen } = useWindow()

  return (
    <Element
      onDoubleClick={({ target }) => {
        const control = (target as HTMLElement).closest('a, button, input')
        if (!control) toggleFullscreen?.()
      }}
      ref={addDragHandle}
      {...props}
    />
  )
}
