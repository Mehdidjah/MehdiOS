/** The curve iOS moves apps, screens and sheets with. */
export const IOS_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)'

const MOVE_MS = 460
const FADE_MS = 200
/** The corners of an app while it moves. At rest it fills the screen. */
const APP_RADIUS = 44
const ICON_RADIUS_SHARE = 0.23
const FALLBACK_ICON_SIZE = 60

/** Where a frame is drawn. Frames are placed from their top left corner. */
export interface Pose {
  clipPath: string
  transform: string
}

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const place = (
  x: number,
  y: number,
  scale: number,
  radius = APP_RADIUS
): Pose => ({
  clipPath: `inset(0px 0px 0px 0px round ${radius / scale}px)`,
  transform: `translate(${x}px, ${y}px) scale(${scale})`,
})

export const fullScreen = place(0, 0, 1)

/** The part of the frame that a square icon covers, at the icon's place. */
export const atIcon = (frame: HTMLElement, icon: Element | null): Pose => {
  const { clientHeight: height, clientWidth: width } = frame
  const rect = icon?.getBoundingClientRect()
  const size = rect?.width || FALLBACK_ICON_SIZE
  const left = rect?.width ? rect.left : (width - size) / 2
  const top = rect?.width ? rect.top : (height - size) / 2
  const square = Math.min(width, height)
  const scale = size / square

  return {
    clipPath: `inset(0px ${width - square}px ${height - square}px 0px round ${square * ICON_RADIUS_SHARE}px)`,
    transform: `translate(${left}px, ${top}px) scale(${scale})`,
  }
}

/** Where the frame is drawn now, also in the middle of a move. */
export const readPose = (frame: HTMLElement): Pose => {
  const { clipPath, transform } = getComputedStyle(frame)
  return {
    clipPath: clipPath === 'none' ? fullScreen.clipPath : clipPath,
    transform: transform === 'none' ? fullScreen.transform : transform,
  }
}

export const setPose = (frame: HTMLElement, pose: Pose | null) => {
  frame.style.clipPath = pose?.clipPath ?? ''
  frame.style.transform = pose?.transform ?? ''
}

interface MoveOptions {
  from?: Pose
  /** Whether the move takes the frame off the screen. */
  isLeaving?: boolean
  onFinish?: () => void
  opacity?: [from: number, to: number]
}

/** Moves a frame from where it is. A move under way is taken over mid-flight. */
export const moveFrame = (
  frame: HTMLElement,
  to: Pose,
  {
    from = readPose(frame),
    isLeaving = false,
    onFinish,
    opacity,
  }: MoveOptions = {}
) => {
  const isReduced = prefersReducedMotion()
  for (const animation of frame.getAnimations()) animation.cancel()

  // Without motion, a frame fades out where it is.
  if (!isReduced || !isLeaving) setPose(frame, to)

  const animation = isReduced
    ? frame.animate(
        { opacity: isLeaving ? [1, 0] : [0, 1] },
        { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' }
      )
    : frame.animate(
        {
          clipPath: [from.clipPath, to.clipPath],
          transform: [from.transform, to.transform],
          ...(opacity && { opacity }),
        },
        { duration: MOVE_MS, easing: IOS_EASING, fill: 'forwards' }
      )

  animation.onfinish = () => {
    if (to === fullScreen) {
      setPose(frame, null)
      animation.cancel()
    }
    onFinish?.()
  }
}

/** Shows the app's icon over its frame, which turns one into the other. */
export const fadeLaunchIcon = (frame: HTMLElement, isOpening: boolean) => {
  const icon = frame.querySelector<HTMLElement>('[data-launch-icon]')
  if (!icon) return

  for (const animation of icon.getAnimations()) animation.cancel()
  if (prefersReducedMotion()) return

  icon.style.width = `${Math.min(frame.clientWidth, frame.clientHeight)}px`
  icon.animate(
    { opacity: isOpening ? [1, 0] : [0, 1] },
    { duration: 240, easing: 'ease-out', fill: 'forwards' }
  )
}

/** The Home Screen comes closer as an app leaves it, and steps back for one. */
export const moveHome = (home: HTMLElement | null, isOpening: boolean) => {
  if (!home || prefersReducedMotion()) return

  home.animate(
    { scale: isOpening ? [1, 0.92] : [0.92, 1] },
    { duration: MOVE_MS, easing: IOS_EASING }
  )
}
