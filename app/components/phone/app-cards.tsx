'use client'

import { closeWindow } from '@/app/features/windows'
import { useDrag } from '@/app/hooks/use-drag'
import { useDispatch } from '@/app/store'
import { IconX } from '@tabler/icons-react'
import {
  type CSSProperties,
  useEffectEvent,
  useLayoutEffect,
  useRef,
} from 'react'
import { AppIcon } from './app-icon'
import { moveFrame, setPose } from './app-motion'
import { CARD_LAYOUT, getCardPose } from './app-switcher'
import { getPhoneApp } from './apps'
import { getFrame } from './stage'

const CLOSE_SPEED = 0.5
/** The share of the screen a card has to be lifted by to close the app. */
const CLOSE_SHARE = 0.2

/** The app switcher: what can be pressed and dragged on the running apps. */
export function AppCards({
  isInteractive,
  onDismiss,
  onOpen,
  order,
}: {
  isInteractive: boolean
  onDismiss: () => void
  onOpen: (id: string) => void
  order: string[]
}) {
  const ref = useRef<HTMLDivElement>(null)
  const { gap, inset, scale, top } = CARD_LAYOUT
  const count = order.length
  const countRef = useRef(count)

  const closeGap = useEffectEvent(() => {
    const row = ref.current?.parentElement
    if (!row) return

    const size = { height: row.clientHeight, width: row.clientWidth }
    order.forEach((id, index) => {
      const frame = getFrame(row, id)
      if (frame) moveFrame(frame, getCardPose(size, index))
    })
  })

  // The other cards move up after one was closed.
  useLayoutEffect(() => {
    if (count < countRef.current) closeGap()
    countRef.current = count
  }, [count])

  return (
    <div
      aria-label="App Switcher"
      className={`absolute inset-y-0 left-0 z-10 ${
        isInteractive ? 'animate-fade-in' : 'pointer-events-none opacity-0'
      }`}
      inert={!isInteractive}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss()
      }}
      ref={ref}
      role="group"
      style={{
        width: `calc(100% + ${Math.max(count - 1, 0)} * (${scale * 100}% + ${gap}px))`,
      }}
    >
      {order.map((id, index) => (
        <AppCard
          id={id}
          index={index}
          key={id}
          onClosed={() => {
            if (count === 1) onDismiss()
          }}
          onOpen={() => onOpen(id)}
          style={{
            height: `${scale * 100}%`,
            left: `calc(${inset * 100}cqw + ${index} * (${scale * 100}cqw + ${gap}px))`,
            top: `calc(${inset * 100}% + ${top}px)`,
            width: `${scale * 100}cqw`,
          }}
        />
      ))}
    </div>
  )
}

function AppCard({
  id,
  index,
  onClosed,
  onOpen,
  style,
}: {
  id: string
  index: number
  onClosed: () => void
  onOpen: () => void
  style: CSSProperties
}) {
  const dispatch = useDispatch()
  const ref = useRef<HTMLDivElement>(null)
  const { name } = getPhoneApp(id)

  const withFrame = (
    action: (
      frame: HTMLElement,
      size: { height: number; width: number }
    ) => void
  ) => {
    const row = ref.current?.parentElement?.parentElement
    const frame = row && getFrame(row, id)
    if (frame)
      action(frame, { height: row.clientHeight, width: row.clientWidth })
  }

  const close = () =>
    withFrame((frame, size) =>
      moveFrame(frame, getCardPose(size, index, -size.height), {
        isLeaving: true,
        onFinish: () => {
          onClosed()
          dispatch(closeWindow(id))
        },
      })
    )

  const dragHandlers = useDrag({
    onMove: ({ y }) =>
      withFrame((frame, size) =>
        // Downwards there is nothing to do, so the card only gives a little.
        setPose(frame, getCardPose(size, index, y < 0 ? y : y * 0.15))
      ),
    onEnd: ({ speedY, y }, isCancelled) =>
      withFrame((frame, size) => {
        const isClosed = speedY < -CLOSE_SPEED || -y > size.height * CLOSE_SHARE

        if (!isCancelled && isClosed) close()
        else moveFrame(frame, getCardPose(size, index))
      }),
  })

  return (
    <div className="group absolute" ref={ref} style={style}>
      <div className="absolute bottom-full left-2 flex items-center gap-2 pb-2 text-white">
        <span className="w-7">
          <AppIcon id={id} />
        </span>
        <span className="text-[15px] font-semibold">{name}</span>
      </div>
      <button
        aria-label={`Open ${name}`}
        className="size-full touch-pan-x rounded-[44px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-white"
        onClick={onOpen}
        type="button"
        {...dragHandlers}
      />
      {/* Swiping up has no match on a keyboard or for a screen reader. */}
      <button
        aria-label={`Close ${name}`}
        className="sr-only top-2 right-2 size-11 items-center justify-center rounded-full bg-black/60 text-white focus-visible:not-sr-only focus-visible:absolute focus-visible:flex"
        onClick={close}
        type="button"
      >
        <IconX aria-hidden className="size-5" />
      </button>
    </div>
  )
}
