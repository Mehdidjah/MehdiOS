import { type MouseEvent, type PointerEvent, useRef } from 'react'

/** A press becomes a drag once it has moved this far. */
const SLOP = 8
const SPEED_WINDOW_MS = 100

interface Drag {
  /** Pixels from where the press started. */
  x: number
  y: number
  /** Pixels per millisecond, over the last tenth of a second. */
  speedX: number
  speedY: number
}

interface Sample {
  time: number
  x: number
  y: number
}

interface Press extends Sample {
  id: number
  isDrag: boolean
  samples: Sample[]
}

interface DragOptions {
  onStart?: () => void
  onMove?: (drag: Drag) => void
  /** Also called when the browser takes the press over, as a cancelled drag. */
  onEnd: (drag: Drag, isCancelled: boolean) => void
}

const measure = ({ samples, x, y }: Press): Drag => {
  const last = samples[samples.length - 1]
  const first =
    samples.find(({ time }) => last.time - time <= SPEED_WINDOW_MS) ?? last
  const elapsed = Math.max(last.time - first.time, 1)

  return {
    x: last.x - x,
    y: last.y - y,
    speedX: (last.x - first.x) / elapsed,
    speedY: (last.y - first.y) / elapsed,
  }
}

/** Handlers that follow a drag. The click at the end of one is left out. */
export function useDrag({ onEnd, onMove, onStart }: DragOptions) {
  const pressRef = useRef<Press | null>(null)
  const hasDraggedRef = useRef(false)

  const finish = (event: PointerEvent, isCancelled: boolean) => {
    const press = pressRef.current
    if (!press || press.id !== event.pointerId) return

    pressRef.current = null
    if (!press.isDrag) return

    // A release after holding still has no speed.
    const { clientX: x, clientY: y, timeStamp: time } = event
    if (!isCancelled) press.samples.push({ time, x, y })
    onEnd(measure(press), isCancelled)
  }

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!event.isPrimary || event.button !== 0) return

      const { clientX: x, clientY: y, pointerId: id, timeStamp: time } = event
      hasDraggedRef.current = false
      pressRef.current = {
        id,
        isDrag: false,
        samples: [{ time, x, y }],
        time,
        x,
        y,
      }
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const press = pressRef.current
      if (!press || press.id !== event.pointerId) return

      const { clientX: x, clientY: y, timeStamp: time } = event
      press.samples = [...press.samples.slice(-12), { time, x, y }]

      if (!press.isDrag) {
        if (Math.hypot(x - press.x, y - press.y) < SLOP) return
        press.isDrag = true
        hasDraggedRef.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        onStart?.()
      }
      onMove?.(measure(press))
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => finish(event, false),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => finish(event, true),
    onClickCapture: (event: MouseEvent<HTMLElement>) => {
      // Clicks from a keyboard have no press before them.
      if (!hasDraggedRef.current || event.detail === 0) return
      hasDraggedRef.current = false
      event.preventDefault()
      event.stopPropagation()
    },
  }
}
