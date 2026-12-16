import { place, type Pose } from './app-motion'

const CARD_SCALE = 0.68

/** Lengths are shares of the screen, except for the ones in pixels. */
export const CARD_LAYOUT = {
  scale: CARD_SCALE,
  /** Centers a card. */
  inset: (1 - CARD_SCALE) / 2,
  /** In pixels, between two cards. */
  gap: 22,
  /** In pixels, makes room for the names above the cards. */
  top: 12,
}

interface Size {
  height: number
  width: number
}

const { gap, inset, scale, top } = CARD_LAYOUT

/** How far the row of cards scrolls, with the first and last one centered. */
export const getSwitcherScroll = ({ width }: Size, count: number) =>
  Math.max(count - 1, 0) * (width * scale + gap)

/** The place of a card in the row. The app used last is on the right. */
export const getCardPose = (
  { height, width }: Size,
  index: number,
  lift = 0
): Pose =>
  place(
    width * inset + index * (width * scale + gap),
    height * inset + top + lift,
    scale
  )

/** Moves a pose sideways, to make up for the row having been scrolled. */
export const shift = ({ clipPath, transform }: Pose, x: number): Pose => ({
  clipPath,
  transform: `translate(${x}px, 0px) ${transform}`,
})
