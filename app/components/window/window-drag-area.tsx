'use client'

import type { ComponentPropsWithoutRef } from 'react'
import { useWindow } from './window-context'

/**
 * The bar a window is dragged by. Double-clicking it fills the screen. A window
 * has one drag handle, so turn off `isHandle` on any other bar it shows.
 */
export function WindowDragArea({
  as: Element = 'div',
  isHandle = true,
  ...props
}: ComponentPropsWithoutRef<'div'> & {
  as?: 'div' | 'header'
  isHandle?: boolean
}) {
  const { setDragHandle, toggleFullscreen } = useWindow()

  return (
    <Element
      ref={isHandle ? setDragHandle : undefined}
      onDoubleClick={toggleFullscreen}
      {...props}
    />
  )
}
