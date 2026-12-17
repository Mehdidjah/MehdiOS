import { Draggable, gsap } from '@/app/utils/gsap'
import {
  DOCK_INSET,
  getWindowBounds,
  type Size,
  TOP_BAR_HEIGHT,
  type WindowSpec,
} from './window-spec'

export type TileArea = 'left' | 'right' | 'top' | 'bottom'
export type ResizeEdge = 't' | 'b' | 'l' | 'r' | 'tl' | 'tr' | 'bl' | 'br'

export type WindowMotion = ReturnType<typeof createWindowMotion>

const getScreen = (): Size => ({
  width: window.innerWidth,
  height: window.innerHeight,
})

const getFreeHeight = () => getScreen().height - TOP_BAR_HEIGHT - DOCK_INSET

const opened = {
  from: { opacity: 0, scale: 0.92, y: 18 },
  to: { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: 'power3.out' },
}
const minimized = {
  yPercent: 100,
  scale: 0.3,
  xPercent: -50,
  left: '50%',
  duration: 0.5,
  ease: 'expo.in',
}
const fill = { duration: 0.4, ease: 'power3.inOut' }

/**
 * Moves one window: opening, closing, minimizing, filling the screen, tiling,
 * dragging and resizing. It animates the element directly, so none of it
 * re-renders React.
 */
export function createWindowMotion(spec: WindowSpec) {
  let frame: HTMLElement | null = null
  let opening: gsap.core.Tween | null = null
  let minimizing: gsap.core.Tween | null = null
  let filling: gsap.core.Tween | null = null
  let drag: Draggable | null = null

  /** Turns the drag offset into left/top, so tweens start from the real spot. */
  const settlePosition = () => {
    if (!frame) return

    opening?.progress(1)
    const { left, top } = frame.getBoundingClientRect()
    gsap.set(frame, { left, top, x: 0, y: 0 })
  }

  return {
    /** Places the window and plays its opening animation. */
    mount(element: HTMLElement) {
      frame = element
      gsap.set(element, getWindowBounds(spec, getScreen()))
      opening = gsap.fromTo(element, { ...opened.from }, { ...opened.to })

      return () => {
        drag?.kill()
        for (const tween of [opening, minimizing, filling]) tween?.kill()
        gsap.killTweensOf(element)
        gsap.set(element, {
          clearProps: 'left,top,width,height,opacity,transform',
        })
        frame = opening = minimizing = filling = drag = null
      }
    },

    /** Lets the window be dragged by `handles` until the returned cleanup runs. */
    attachDragHandles(handles: HTMLElement[]) {
      if (!frame) return

      const [instance] = Draggable.create(frame, {
        trigger: handles,
        zIndexBoost: false,
        dragClickables: false,
        allowEventDefault: true,
      })
      if (filling) instance.disable()
      drag = instance

      return () => {
        instance.kill()
        if (drag === instance) drag = null
      }
    },

    close(onClosed: () => void) {
      if (!opening) return

      // An opening animation cut short simply plays backwards from there.
      if (opening.progress() === 1) settlePosition()
      opening.eventCallback('onReverseComplete', onClosed).reverse()
    },

    minimize(onMinimized: () => void) {
      if (!frame) return
      if (minimizing) {
        minimizing.play()
        return
      }

      settlePosition()
      minimizing = gsap.to(frame, {
        ...minimized,
        onComplete: onMinimized,
        onReverseComplete: () => {
          minimizing = null
        },
      })
    },

    /** Plays the minimize animation backwards, if there was one. */
    restore() {
      minimizing?.reverse()
    },

    enterFullscreen() {
      if (!frame || !spec.minSize) return

      drag?.disable()
      if (filling) {
        filling.play()
        return
      }

      opening?.progress(1)
      filling = gsap.to(frame, {
        ...fill,
        width: '100vw',
        height: getFreeHeight(),
        left: 0,
        top: TOP_BAR_HEIGHT,
        x: 0,
        y: 0,
        onReverseComplete: () => {
          filling = null
          drag?.enable()
        },
      })
    },

    exitFullscreen() {
      filling?.reverse()
    },

    /** Snaps the window to a half of the screen. Returns false when it cannot. */
    tile(area: TileArea) {
      if (!frame || !spec.minSize) return false

      const isSide = area === 'left' || area === 'right'
      const freeHeight = getFreeHeight()

      opening?.progress(1)
      filling?.kill()
      filling = null
      gsap.to(frame, {
        ...fill,
        width: isSide ? '50vw' : '100vw',
        height: isSide ? freeHeight : freeHeight / 2,
        left: area === 'right' ? '50%' : 0,
        top: TOP_BAR_HEIGHT + (area === 'bottom' ? freeHeight / 2 : 0),
        x: 0,
        y: 0,
      })
      drag?.enable()

      return true
    },

    /** Starts resizing from `edge`; call the result with each pointer move. */
    startResize(edge: ResizeEdge) {
      if (!frame || !spec.minSize) return null

      settlePosition()
      const element = frame
      const start = element.getBoundingClientRect()
      // A window that already is smaller than the limit may keep its size.
      const minWidth = Math.min(spec.minSize.width, start.width)
      const minHeight = Math.min(spec.minSize.height, start.height)

      return (deltaX: number, deltaY: number) => {
        const next: gsap.TweenVars = {}

        if (edge.includes('r')) {
          next.width = Math.max(minWidth, start.width + deltaX)
        } else if (edge.includes('l')) {
          next.width = Math.max(minWidth, start.width - deltaX)
          next.left = start.right - next.width
        }

        if (edge.startsWith('b')) {
          next.height = Math.max(minHeight, start.height + deltaY)
        } else if (edge.startsWith('t')) {
          next.height = Math.max(minHeight, start.height - deltaY)
          next.top = start.bottom - next.height
        }

        gsap.set(element, next)
      }
    },
  }
}
