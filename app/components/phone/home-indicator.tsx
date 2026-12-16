'use client'

import { useDrag } from '@/app/hooks/use-drag'

/** What letting go of a swipe from the bottom edge does. */
export type SwipeResult = 'home' | 'switcher' | 'cancel'

/** Pixels per millisecond from which a swipe counts as a flick. */
const FLICK_SPEED = 0.35
/** How far an app has to be lifted to leave the screen. */
const MIN_LIFT = 60

/**
 * The bar along the bottom edge. A press or a swipe up leads to the Home
 * Screen, and holding still at the end of the swipe to the app switcher.
 */
export function HomeIndicator({
  isLight,
  isVisible,
  onDrag,
  onDragStart,
  onPress,
  onSwipe,
}: {
  isLight: boolean
  isVisible: boolean
  onDrag: (x: number, y: number) => void
  onDragStart: () => void
  onPress: () => void
  onSwipe: (result: SwipeResult) => void
}) {
  const dragHandlers = useDrag({
    onStart: onDragStart,
    onMove: ({ x, y }) => onDrag(x, y),
    onEnd: ({ speedY, y }, isCancelled) => {
      if (isCancelled || speedY > FLICK_SPEED || y > -MIN_LIFT)
        onSwipe('cancel')
      else onSwipe(speedY < -FLICK_SPEED ? 'home' : 'switcher')
    },
  })

  return (
    <button
      aria-label="Go to Home Screen"
      className="group absolute inset-x-0 bottom-0 flex h-(--ios-bottom) touch-none items-end justify-center pb-2 outline-none"
      onClick={onPress}
      tabIndex={isVisible ? 0 : -1}
      type="button"
      {...dragHandlers}
    >
      <span
        className={`h-[5px] w-[139px] rounded-full transition-[background-color,opacity] duration-200 group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-(--lg-ring) ${
          isLight ? 'bg-white' : 'bg-black dark:bg-white'
        } ${isVisible ? '' : 'opacity-0'}`}
      />
    </button>
  )
}
