export const TOP_BAR_HEIGHT = 28
/** Kept free below a window, so the dock doesn't cover it. */
export const DOCK_INSET = 80
/** The least room between a window and the edges of the screen. */
const SCREEN_MARGIN = 16

export interface Size {
  width: number
  height: number
}

/** How large the window of an app is, and where it opens. */
export interface WindowSpec {
  /** Replaces the folder name in the menu bar and on the window. */
  appName?: string
  size: Size
  /** The smallest it can be made. Left out for a window of only one size. */
  minSize?: Size
  /** Where it opens, from the middle of the screen. */
  offset?: { x: number; y: number }
}

/** Places a window in the middle of the screen, and makes it fit there. */
export const getWindowBounds = (
  { offset = { x: 0, y: 0 }, size }: WindowSpec,
  screen: Size
) => {
  const freeHeight = screen.height - TOP_BAR_HEIGHT - DOCK_INSET
  const width = Math.min(size.width, screen.width - 2 * SCREEN_MARGIN)
  const height = Math.min(size.height, freeHeight - SCREEN_MARGIN)
  const place = (start: number, free: number) =>
    Math.round(Math.max(SCREEN_MARGIN, Math.min(start, free - SCREEN_MARGIN)))

  return {
    width,
    height,
    left: place((screen.width - width) / 2 + offset.x, screen.width - width),
    top:
      TOP_BAR_HEIGHT +
      Math.round(
        Math.max(
          0,
          Math.min((freeHeight - height) / 2 + offset.y, freeHeight - height)
        )
      ),
  }
}
