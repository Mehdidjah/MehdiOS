'use client'

import { useBackLayer } from '@/app/hooks/use-back-layer'
import {
  createContext,
  type ReactNode,
  useContext,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { IOS_EASING, prefersReducedMotion } from '../app-motion'
import { usePhoneApp } from '../phone-app-context'

interface NavPage {
  key: string
  content: ReactNode
}

interface NavState {
  keys: string[]
  /** The page that slides off the screen. */
  leavingKey: string | null
  move: 'push' | 'pop' | null
  isForeground: boolean
  /** The browser already showed the next move. */
  isShown: boolean
}

const PUSH_MS = 420
const FADE_MS = 200
/** How far the page below moves aside. */
const ASIDE = '-30%'

const NavBackContext = createContext<(() => void) | null>(null)

/** Leads back to the page below. Null on the first page. */
export const useNavBack = () => useContext(NavBackContext)

const isSameList = (left: string[], right: string[]) =>
  left.length === right.length && left.every((key, i) => key === right[i])

const getNextState = (
  state: NavState,
  keys: string[],
  isForeground: boolean
): NavState => {
  if (isSameList(state.keys, keys)) return { ...state, isForeground }

  // Out of sight, or when one page replaces another, nothing has to move.
  const isSilent =
    state.isShown ||
    !state.isForeground ||
    !isForeground ||
    keys.length === state.keys.length
  const isPop = keys.length < state.keys.length

  return {
    keys,
    isForeground,
    isShown: false,
    leavingKey: isPop && !isSilent ? state.keys[state.keys.length - 1] : null,
    move: isSilent ? null : isPop ? 'pop' : 'push',
  }
}

const slide = (
  page: HTMLElement | null,
  from: string,
  to: string,
  onFinish?: () => void
) => {
  if (!page) return onFinish?.()

  const isMoving = page.getAnimations().length > 0
  const start = isMoving ? getComputedStyle(page).translate : from
  for (const animation of page.getAnimations()) animation.cancel()

  const animation = page.animate(
    { translate: [start, to] },
    { duration: PUSH_MS, easing: IOS_EASING, fill: 'forwards' }
  )
  animation.onfinish = () => {
    // At rest a page has no transform, which would blur its text.
    if (to === '0%') animation.cancel()
    onFinish?.()
  }
}

const fade = (
  page: HTMLElement | null,
  isLeaving: boolean,
  onFinish: () => void
) => {
  if (!page) return onFinish()

  const animation = page.animate(
    { opacity: isLeaving ? [1, 0] : [0, 1] },
    { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' }
  )
  animation.onfinish = () => {
    if (!isLeaving) animation.cancel()
    onFinish()
  }
}

/**
 * The pages of an app, with the one on the screen last. A page that is added
 * slides in from the right, and slides back out when it is taken away. The
 * pages below keep their state and their place.
 */
export function NavStack({
  onBack,
  pages,
}: {
  /** Takes the last page away. */
  onBack: () => void
  pages: NavPage[]
}) {
  const { isForeground } = usePhoneApp()
  const ref = useRef<HTMLDivElement>(null)
  const keys = pages.map(({ key }) => key)
  const [state, setState] = useState<NavState>({
    keys,
    isForeground,
    isShown: false,
    leavingKey: null,
    move: null,
  })

  if (state.isForeground !== isForeground || !isSameList(state.keys, keys)) {
    setState(getNextState(state, keys, isForeground))
  }

  const { leavingKey, move } = state
  const depth = keys.length
  const shownKeys = leavingKey === null ? keys : [...keys, leavingKey]

  useBackLayer({
    goBack: (isInstant) => {
      if (isInstant) setState({ ...state, isShown: true })
      onBack()
    },
    level: 1,
    steps: isForeground ? depth - 1 : 0,
  })

  const play = useEffectEvent(() => {
    const getPage = (key: string | null | undefined) =>
      ref.current?.querySelector<HTMLElement>(
        `:scope > [data-page="${key}"]`
      ) ?? null
    const finish = () =>
      setState((current) =>
        current.keys === state.keys
          ? { ...current, leavingKey: null, move: null }
          : current
      )

    const top = getPage(state.keys.at(-1))
    const isPush = move === 'push'
    const moving = isPush ? top : getPage(leavingKey)
    const below = isPush ? getPage(state.keys.at(-2)) : top

    if (prefersReducedMotion()) {
      fade(moving, !isPush, finish)
      return
    }
    slide(below, isPush ? '0%' : ASIDE, isPush ? ASIDE : '0%')
    slide(moving, isPush ? '100%' : '0%', isPush ? '0%' : '100%', finish)
  })

  useLayoutEffect(() => {
    if (move) play()
  }, [move, state.keys])

  return (
    <div className="absolute inset-0 overflow-hidden" ref={ref}>
      {shownKeys.map((key, index) => {
        const isOnScreen = index === depth - 1 || key === leavingKey
        const isBelow = index === depth - 2 && move === 'push'

        return (
          <div
            className={`absolute inset-0 ${
              isOnScreen || isBelow ? '' : 'invisible'
            } ${move && index > 0 ? 'shadow-[-12px_0_32px_rgb(0_0_0/0.14)]' : ''}`}
            data-page={key}
            inert={index !== depth - 1}
            key={key}
          >
            <NavBackContext value={index === 0 ? null : onBack}>
              <PageContent>
                {pages.find((page) => page.key === key)?.content}
              </PageContent>
            </NavBackContext>
          </div>
        )
      })}
    </div>
  )
}

/** Keeps the last content of a page that was taken away while it slides out. */
function PageContent({ children }: { children?: ReactNode }) {
  const [content, setContent] = useState(children)
  if (children && children !== content) setContent(children)

  return children ?? content
}
