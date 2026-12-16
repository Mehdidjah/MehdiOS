/** Viewports narrower than this show windows full width, with no tiling. */
const COMPACT_WIDTH = 768
export const TOP_BAR_HEIGHT = 28

export interface Viewport {
  width: number
  height: number
}

interface Size {
  width: number
  height: number
}

interface Bounds {
  left: number
  top: number
  /** Left out when the window is sized by its CSS classes. */
  width?: number
  height?: number
}

interface SurfaceState {
  isFocused: boolean
  isFullscreen: boolean
}

/** Everything that makes one kind of window look or move differently. */
export interface WindowSpec {
  /** Replaces the folder name in the menu bar and the window controls. */
  appName?: string
  surfaceClass: (state: SurfaceState) => string
  getBounds: (viewport: Viewport) => Bounds
  /** The smallest size the resize handles allow. Left out when not resizable. */
  minSize?: { regular: Size; compact: Size }
  open: { from: gsap.TweenVars; to: gsap.TweenVars }
  minimize: gsap.TweenVars
  /** Left out when the window cannot fill the screen. */
  fullscreen?: {
    /** Space kept free for the dock on regular viewports. */
    dockInset: number
    tween: gsap.TweenVars
  }
  /** Whether the window draws the standard title bar above its content. */
  hasTitleBar?: boolean
}

export const isCompact = ({ width }: Viewport) => width < COMPACT_WIDTH

const belowTopBar = ({ width, height }: Viewport): Bounds => ({
  left: 0,
  top: TOP_BAR_HEIGHT,
  width,
  height: height - TOP_BAR_HEIGHT,
})

/** Fills compact viewports and uses `getRegularBounds` on the others. */
const fillWhenCompact =
  (getRegularBounds: (viewport: Viewport) => Bounds) => (viewport: Viewport) =>
    isCompact(viewport) ? belowTopBar(viewport) : getRegularBounds(viewport)

const centerAppBounds = (
  viewport: Viewport,
  width: number,
  height: number
) => ({
  width,
  height,
  left: Math.max(16, Math.floor((viewport.width - width) / 2)),
  top: Math.max(
    TOP_BAR_HEIGHT + 12,
    Math.floor((viewport.height - height) / 2 - 20)
  ),
})

const popOpen: WindowSpec['open'] = {
  from: { opacity: 0, scale: 0.8 },
  to: { opacity: 1, scale: 1, ease: 'back.inOut(1.7)', duration: 0.5 },
}

const riseOpen: WindowSpec['open'] = {
  from: { opacity: 0, scale: 0.92, y: 18 },
  to: { opacity: 1, scale: 1, y: 0, ease: 'power3.out', duration: 0.28 },
}

const liftOpen: WindowSpec['open'] = {
  from: { opacity: 0, scale: 0.9, y: 20 },
  to: { opacity: 1, scale: 1, y: 0, ease: 'power2.out', duration: 0.25 },
}

const shrinkToDock: gsap.TweenVars = {
  yPercent: 100,
  scale: 0.3,
  xPercent: -50,
  left: '50%',
  duration: 0.5,
  ease: 'expo.in',
}

const slowFill: gsap.TweenVars = { duration: 0.5, ease: 'expo.inOut' }
const quickFill: gsap.TweenVars = { duration: 0.3, ease: 'power3.inOut' }

const integratedSurfaceClass = ({ isFocused, isFullscreen }: SurfaceState) =>
  `font-apple w-full min-h-[480px] ${isFullscreen ? 'rounded-none' : 'rounded-none md:rounded-xl'} border border-black/10 bg-white text-zinc-900 dark:border-white/10 dark:bg-[#1e1e1e] dark:text-white ${
    isFocused
      ? 'shadow-[0_28px_80px_rgba(0,0,0,0.48)]'
      : 'shadow-[0_14px_40px_rgba(0,0,0,0.3)]'
  }`

/** Matches `sm:min-w-[750px]` on the standard window. */
const STANDARD_MIN_WIDTH = 750

/** Terminal, Typing Master and every folder created on the desktop. */
const standard: WindowSpec = {
  surfaceClass: ({ isFocused }) =>
    `h-1/2 w-full min-h-[300px] rounded-[21.33px] bg-white/20 shadow-2xl backdrop-blur-xl sm:w-2/4 sm:min-w-[750px] ${
      isFocused ? 'brightness-100' : 'brightness-90'
    }`,
  getBounds: (viewport) => {
    const { width, height } = viewport
    const halfWidth = Math.floor(width / 2)
    const centeredLeft = Math.floor((width - halfWidth) / 2)

    return {
      // Narrow screens need the window further left than the center.
      left: isCompact(viewport)
        ? 0
        : Math.min(centeredLeft, width - STANDARD_MIN_WIDTH),
      top: Math.max(0, Math.floor((height - 300) / 4)),
    }
  },
  minSize: {
    regular: { width: STANDARD_MIN_WIDTH, height: 300 },
    compact: { width: 320, height: 300 },
  },
  open: popOpen,
  minimize: shrinkToDock,
  fullscreen: { dockInset: 0, tween: slowFill },
  hasTitleBar: true,
}

/** Notes and Music. */
const media: WindowSpec = {
  surfaceClass: integratedSurfaceClass,
  getBounds: fillWhenCompact((viewport) =>
    centerAppBounds(
      viewport,
      Math.min(
        viewport.width - 32,
        Math.max(760, Math.round(viewport.width * 0.7))
      ),
      Math.min(
        viewport.height - TOP_BAR_HEIGHT - 72,
        Math.max(520, Math.round(viewport.height * 0.76))
      )
    )
  ),
  minSize: {
    regular: { width: 720, height: 520 },
    compact: { width: 320, height: 480 },
  },
  open: riseOpen,
  minimize: shrinkToDock,
  fullscreen: { dockInset: 80, tween: quickFill },
}

/** Messages and Contacts. */
const communication: WindowSpec = {
  ...media,
  getBounds: fillWhenCompact((viewport) =>
    centerAppBounds(
      viewport,
      Math.min(792, viewport.width - 32),
      Math.min(648, viewport.height - TOP_BAR_HEIGHT - 72)
    )
  ),
  minSize: {
    regular: { width: 700, height: 520 },
    compact: { width: 320, height: 480 },
  },
}

const settings: WindowSpec = {
  surfaceClass: ({ isFocused }) =>
    `font-apple w-full min-h-[380px] rounded-none border border-black/10 bg-white/82 backdrop-blur-[40px] backdrop-saturate-150 md:rounded-[20px] dark:border-white/10 dark:bg-[rgba(25,25,28,0.88)] ${
      isFocused
        ? 'shadow-[0_32px_100px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,255,255,0.05)]'
        : 'shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
    }`,
  getBounds: fillWhenCompact(({ width: screenWidth, height: screenHeight }) => {
    const width = Math.min(520, screenWidth - 32)
    const height = Math.min(400, screenHeight - TOP_BAR_HEIGHT - 88)

    return {
      width,
      height,
      left: Math.max(16, Math.min(260, screenWidth - width - 24)),
      top: Math.max(
        TOP_BAR_HEIGHT + 8,
        Math.min(100, screenHeight - height - 80)
      ),
    }
  }),
  minSize: {
    regular: { width: 500, height: 380 },
    compact: { width: 320, height: 420 },
  },
  open: riseOpen,
  minimize: {
    ...shrinkToDock,
    scale: 0.6,
    opacity: 0,
    duration: 0.28,
    ease: 'power3.in',
  },
  fullscreen: { dockInset: 80, tween: quickFill },
}

const finder: WindowSpec = {
  appName: 'Finder',
  surfaceClass: ({ isFocused, isFullscreen }) =>
    `font-apple min-h-[420px] border bg-white text-gray-900 transition-colors duration-150 dark:bg-[#1E1E1E] dark:text-gray-100 ${
      isFullscreen
        ? 'rounded-none border-white/10'
        : 'rounded-none border-black/10 md:rounded-[14px] dark:border-white/10'
    } ${
      isFocused
        ? 'shadow-[0_10px_40px_-10px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.1)]'
        : 'shadow-[0_10px_30px_-12px_rgba(0,0,0,0.3)]'
    }`,
  getBounds: fillWhenCompact(({ width: screenWidth, height: screenHeight }) => {
    const width = Math.min(792, screenWidth - 24)
    const height = Math.min(648, screenHeight - TOP_BAR_HEIGHT - 56)

    return {
      width,
      height,
      left: Math.max(12, Math.round((screenWidth - width) / 2)),
      top: Math.max(
        TOP_BAR_HEIGHT + 16,
        Math.round((screenHeight - height) / 2) - 20
      ),
    }
  }),
  minSize: {
    regular: { width: 720, height: 500 },
    compact: { width: 320, height: 420 },
  },
  open: liftOpen,
  minimize: shrinkToDock,
  fullscreen: { dockInset: 52, tween: slowFill },
}

const browser: WindowSpec = {
  surfaceClass: ({ isFocused, isFullscreen }) =>
    `font-apple min-h-[420px] border border-white/[0.14] bg-[rgba(25,25,28,0.88)] backdrop-blur-[40px] md:min-h-[480px] md:min-w-[720px] ${
      isFullscreen ? 'rounded-none' : 'md:rounded-[20px]'
    } ${
      isFocused
        ? 'shadow-[0_28px_80px_rgba(0,0,0,0.48),0_1px_0_rgba(255,255,255,0.12)_inset]'
        : 'shadow-[0_16px_44px_rgba(0,0,0,0.32),0_1px_0_rgba(255,255,255,0.06)_inset]'
    }`,
  getBounds: fillWhenCompact(() => ({
    left: 100,
    top: 60,
    width: 780,
    height: 520,
  })),
  minSize: {
    regular: { width: 720, height: 480 },
    compact: { width: 320, height: 420 },
  },
  open: liftOpen,
  minimize: shrinkToDock,
  fullscreen: { dockInset: 80, tween: slowFill },
}

/** Sized by its own buttons. */
const calculator: WindowSpec = {
  surfaceClass: ({ isFocused }) =>
    `bg-light-background dark:bg-dark-foreground rounded-[21.33px] shadow-2xl ${
      isFocused ? 'brightness-100' : 'brightness-90'
    }`,
  getBounds: ({ width, height }) => ({
    left: Math.max(0, Math.floor((width - 280) / 2)),
    top: Math.max(0, Math.floor((height - 400) / 4)),
  }),
  open: popOpen,
  minimize: shrinkToDock,
}

export const windowSpecs = {
  standard,
  media,
  communication,
  settings,
  finder,
  browser,
  calculator,
}
