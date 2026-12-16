import { type RefObject, useEffect } from 'react'

const BASE_SIZE = 57.6
/** Pointer distance in pixels from which items keep their base size. */
const REACH = BASE_SIZE * 6

/** Item scale by pointer distance, with straight lines in between. */
const scaleStops = [
  { distance: 0, scale: 2 },
  { distance: REACH / 2, scale: 1.414 },
  { distance: REACH / 1.25, scale: 1.1 },
  { distance: REACH, scale: 1 },
]

const SPRING_STIFFNESS = 0.12
const SPRING_DAMPING = 0.47
const SPRING_FRICTION = 0.95
/** Below this many pixels the spring snaps to its target. */
const REST_THRESHOLD = 0.01

interface Spring {
  size: number
  velocity: number
}

const getSize = (distance: number) => {
  const index = scaleStops.findIndex((stop) => distance < stop.distance)
  if (index < 1) return BASE_SIZE

  const from = scaleStops[index - 1]
  const to = scaleStops[index]
  const progress = (distance - from.distance) / (to.distance - from.distance)

  return BASE_SIZE * (from.scale + (to.scale - from.scale) * progress)
}

/** Moves the spring one frame ahead. Returns whether it is still moving. */
const advance = (spring: Spring, targetSize: number) => {
  const offset = targetSize - spring.size
  const force = offset * SPRING_STIFFNESS - spring.velocity * SPRING_DAMPING

  spring.velocity = (spring.velocity + force) * SPRING_FRICTION
  spring.size += spring.velocity

  const isMoving =
    Math.abs(offset) >= REST_THRESHOLD ||
    Math.abs(spring.velocity) >= REST_THRESHOLD
  if (!isMoving) spring.size = targetSize
  return isMoving
}

/**
 * Grows the dock items near the pointer. One loop writes their sizes straight
 * to the DOM, so moving the pointer renders nothing in React.
 */
export function useDockMagnification(dockRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const dock = dockRef.current
    if (!dock) return

    const finePointer = window.matchMedia(
      '(min-width: 768px) and (pointer: fine)'
    )
    const springs = new WeakMap<Element, Spring>()
    const listeners = new AbortController()
    const { signal } = listeners
    let pointerX: number | null = null
    let frameId = 0

    const runFrame = () => {
      const items = [...dock.children] as HTMLElement[]
      // All measured before any is resized, to lay out the page only once.
      const targetSizes = items.map((item) => {
        if (pointerX === null) return BASE_SIZE
        const { left, width } = item.getBoundingClientRect()
        return getSize(Math.abs(pointerX - left - width / 2))
      })
      let isMoving = false

      items.forEach((item, index) => {
        const spring = springs.get(item) ?? { size: BASE_SIZE, velocity: 0 }
        springs.set(item, spring)
        if (advance(spring, targetSizes[index])) isMoving = true
        item.style.setProperty('--dock-item-size', `${spring.size}px`)
      })

      frameId = isMoving ? requestAnimationFrame(runFrame) : 0
    }

    const setPointer = (x: number | null) => {
      pointerX = x
      frameId ||= requestAnimationFrame(runFrame)
    }

    dock.addEventListener(
      'mousemove',
      ({ clientX }) => {
        if (finePointer.matches) setPointer(clientX)
      },
      { signal }
    )
    dock.addEventListener('mouseleave', () => setPointer(null), { signal })

    return () => {
      listeners.abort()
      cancelAnimationFrame(frameId)
    }
  }, [dockRef])
}
