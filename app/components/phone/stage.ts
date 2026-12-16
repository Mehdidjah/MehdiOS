import {
  atIcon,
  fadeLaunchIcon,
  fullScreen,
  moveFrame,
  moveHome,
  place,
  readPose,
} from './app-motion'
import { getCardPose, getSwitcherScroll, shift } from './app-switcher'

type Move =
  | 'open'
  | 'close'
  /** From one app straight to another, and back to it. */
  | 'forward'
  | 'back'
  /** Into the app switcher, and out of it to an app or to the Home Screen. */
  | 'gather'
  | 'pick'
  | 'dismiss'

/** Which apps are on the screen, and how they got there. */
export interface Stage {
  /** The app on the screen. Null on the Home Screen. */
  id: string | null
  /** The app that moves off the screen. */
  leavingId: string | null
  /** The app that opened this one. The status bar leads back to it. */
  returnId: string | null
  isSwitcherOpen: boolean
  move: Move | null
}

export const createStage = (id: string | null): Stage => ({
  id,
  leavingId: null,
  returnId: null,
  isSwitcherOpen: false,
  move: null,
})

/** The stage after another app, or the Home Screen, came to the front. */
export const bringToStage = (stage: Stage, id: string | null): Stage => {
  // Closing the last used card leaves the switcher open.
  if (stage.isSwitcherOpen && !id) return { ...stage, id }
  if (stage.isSwitcherOpen) return { ...createStage(id), move: 'pick' }

  const next = { ...createStage(id), leavingId: stage.id }
  if (!stage.id) return { ...next, move: 'open' }
  if (!id) return { ...next, move: 'close' }
  if (id === stage.returnId) return { ...next, move: 'back' }
  return { ...next, returnId: stage.id, move: 'forward' }
}

/** Whether the cards of the switcher are shown, or on their way out. */
export const hasCards = ({ isSwitcherOpen, move }: Stage) =>
  isSwitcherOpen || move === 'pick' || move === 'dismiss'

interface MoveContext {
  home: HTMLElement | null
  onFinish: () => void
  /** The running apps, with the one used last at the end. */
  order: string[]
  /** The element around the frames, which scrolls in the switcher. */
  row: HTMLElement
  stage: Stage
}

/** How far the app below moves aside while another one slides over it. */
const ASIDE_SHARE = 0.25

export const getFrame = (row: HTMLElement, id: string | null) =>
  id === null ? null : row.querySelector<HTMLElement>(`[data-app="${id}"]`)

const getHomeIcon = (home: HTMLElement | null, id: string | null) =>
  home?.querySelector(`[data-app-icon="${id}"]`) ?? null

/** Plays the stage's move. `onFinish` is called once it has ended. */
export const playMove = ({
  home,
  onFinish,
  order,
  row,
  stage,
}: MoveContext) => {
  const { id, leavingId, move } = stage
  const entering = getFrame(row, id)
  const leaving = getFrame(row, leavingId)
  const size = { height: row.clientHeight, width: row.clientWidth }
  const aside = place(-size.width * ASIDE_SHARE, 0, 1)
  const offside = place(size.width, 0, 1)

  switch (move) {
    case 'open': {
      if (!entering) return onFinish()
      const isInterrupted = entering.getAnimations().length > 0

      moveFrame(entering, fullScreen, {
        from: isInterrupted
          ? readPose(entering)
          : atIcon(entering, getHomeIcon(home, id)),
        onFinish,
      })
      fadeLaunchIcon(entering, true)
      moveHome(home, true)
      return
    }

    case 'close': {
      if (!leaving) return onFinish()

      moveFrame(leaving, atIcon(leaving, getHomeIcon(home, leavingId)), {
        isLeaving: true,
        onFinish,
      })
      fadeLaunchIcon(leaving, false)
      moveHome(home, false)
      return
    }

    case 'forward':
    case 'back': {
      const isForward = move === 'forward'
      if (leaving) {
        moveFrame(leaving, isForward ? aside : offside, { isLeaving: true })
      }
      if (!entering) return onFinish()

      moveFrame(entering, fullScreen, {
        from: isForward ? offside : aside,
        onFinish,
      })
      return
    }

    case 'gather': {
      const scroll = getSwitcherScroll(size, order.length)
      row.scrollLeft = scroll

      order.forEach((cardId, index) => {
        const frame = getFrame(row, cardId)
        if (!frame) return

        const card = getCardPose(size, index)
        const isOnScreen = cardId === id
        moveFrame(frame, card, {
          from: shift(
            isOnScreen ? readPose(frame) : card,
            isOnScreen ? scroll : -size.width / 3
          ),
          onFinish: index === order.length - 1 ? onFinish : undefined,
          opacity: isOnScreen ? undefined : [0, 1],
        })
      })
      return
    }

    case 'pick': {
      const scroll = row.scrollLeft
      const pickedIndex = order.indexOf(id ?? '')
      row.scrollLeft = 0

      order.forEach((cardId, index) => {
        const frame = getFrame(row, cardId)
        if (!frame) return

        const from = shift(readPose(frame), -scroll)
        if (cardId === id) {
          moveFrame(frame, fullScreen, { from, onFinish })
        } else {
          const side = index < pickedIndex ? -size.width : size.width
          moveFrame(frame, shift(from, side), {
            from,
            isLeaving: true,
            opacity: [1, 0],
          })
        }
      })
      return
    }

    case 'dismiss': {
      order.forEach((cardId, index) => {
        const frame = getFrame(row, cardId)
        if (!frame) return

        moveFrame(frame, getCardPose(size, index, size.height / 4), {
          isLeaving: true,
          onFinish: index === order.length - 1 ? onFinish : undefined,
          opacity: [1, 0],
        })
      })
      moveHome(home, false)
      if (order.length === 0) onFinish()
    }
  }
}
