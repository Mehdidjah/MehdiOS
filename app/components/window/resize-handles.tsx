'use client'

import type { PointerEvent } from 'react'
import type { ResizeEdge, WindowMotion } from './window-motion'

// Corners come last, over the edges. They reach in past the round of the window.
const handles: { edge: ResizeEdge; className: string }[] = [
  { edge: 't', className: 'top-0 h-1 w-full cursor-ns-resize' },
  { edge: 'b', className: 'bottom-0 h-1 w-full cursor-ns-resize' },
  { edge: 'r', className: 'right-0 h-full w-1 cursor-ew-resize' },
  { edge: 'l', className: 'left-0 h-full w-1 cursor-ew-resize' },
  { edge: 'tl', className: 'top-0 left-0 size-4 cursor-nwse-resize' },
  { edge: 'tr', className: 'top-0 right-0 size-4 cursor-nesw-resize' },
  { edge: 'bl', className: 'bottom-0 left-0 size-4 cursor-nesw-resize' },
  { edge: 'br', className: 'right-0 bottom-0 size-4 cursor-nwse-resize' },
]

export function ResizeHandles({ motion }: { motion: WindowMotion }) {
  const startResize = (
    event: PointerEvent<HTMLDivElement>,
    edge: ResizeEdge
  ) => {
    const resize = motion.startResize(edge)
    if (!resize || event.button !== 0) return

    // Capturing the pointer keeps the resize going over iframes.
    const handle: HTMLDivElement = event.currentTarget
    const { clientX, clientY, pointerId } = event
    const listeners = new AbortController()
    const { signal } = listeners
    const stop = () => listeners.abort()

    event.preventDefault()
    handle.setPointerCapture(pointerId)
    handle.addEventListener(
      'pointermove',
      (move) => resize(move.clientX - clientX, move.clientY - clientY),
      { signal }
    )
    handle.addEventListener('pointerup', stop, { signal })
    handle.addEventListener('pointercancel', stop, { signal })
  }

  return handles.map(({ className, edge }) => (
    <div
      className={`absolute z-30 touch-none ${className}`}
      key={edge}
      onPointerDown={(event) => startResize(event, edge)}
    />
  ))
}
