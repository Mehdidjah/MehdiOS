'use client'

import { useDrag } from '@/app/hooks/use-drag'
import { useNow } from '@/app/hooks/use-now'
import { formatClock } from '@/app/utils/clock'
import { IconCaretLeftFilled } from '@tabler/icons-react'

const PULL_DISTANCE = 24

/** The time, or the way back to the last app, and the door to Control Center. */
export function StatusBar({
  isLight,
  onOpenControlCenter,
  onReturn,
  returnName,
}: {
  /** White text, for wallpapers and dark apps. */
  isLight: boolean
  onOpenControlCenter: () => void
  onReturn: () => void
  returnName?: string
}) {
  const now = useNow()
  const pullHandlers = useDrag({
    onEnd: ({ y }, isCancelled) => {
      if (!isCancelled && y > PULL_DISTANCE) onOpenControlCenter()
    },
  })

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 flex h-(--ios-top) items-end justify-between pr-[calc(--spacing(4)+env(safe-area-inset-right))] pl-[calc(--spacing(4)+env(safe-area-inset-left))] transition-colors duration-200 ${
        isLight ? 'text-white' : 'text-black dark:text-white'
      }`}
    >
      {returnName ? (
        <button
          aria-label={`Back to ${returnName}`}
          className="pointer-events-auto flex h-11 items-center gap-0.5 rounded-lg px-1 text-[15px] font-semibold active:opacity-50"
          onClick={onReturn}
          type="button"
        >
          <IconCaretLeftFilled aria-hidden className="size-3.5" />
          {returnName}
        </button>
      ) : (
        <span className="flex h-11 items-center px-3 text-[17px] font-semibold tabular-nums">
          {now && formatClock(now)}
        </span>
      )}
      <button
        aria-label="Open Control Center"
        className="pointer-events-auto flex h-11 touch-none items-center gap-1.5 rounded-lg px-2 active:opacity-50"
        onClick={onOpenControlCenter}
        type="button"
        {...pullHandlers}
      >
        <SignalIcon />
        <WifiIcon />
        <BatteryIcon />
      </button>
    </div>
  )
}

function SignalIcon() {
  return (
    <svg aria-hidden className="h-[11px] fill-current" viewBox="0 0 18 12">
      <rect height="4" rx="1" width="3" x="0" y="8" />
      <rect height="6.5" rx="1" width="3" x="5" y="5.5" />
      <rect height="9" rx="1" width="3" x="10" y="3" />
      <rect height="12" rx="1" width="3" x="15" y="0" />
    </svg>
  )
}

function WifiIcon() {
  return (
    <svg aria-hidden className="h-[12px] fill-current" viewBox="0 0 17 12">
      <path d="M8.5 2.4c2.4 0 4.7.9 6.4 2.6.1.1.3.1.5 0l1.2-1.3c.1-.1.1-.4 0-.5C12.1-1 4.9-1 .4 3.2c-.1.1-.1.4 0 .5L1.6 5c.1.1.3.1.5 0 1.7-1.7 4-2.6 6.4-2.6Zm0 4.1c1.3 0 2.6.5 3.6 1.4.1.1.4.1.5 0l1.2-1.3c.2-.1.2-.4 0-.5a7.7 7.7 0 0 0-10.6 0c-.2.1-.2.4 0 .5l1.2 1.3c.1.1.4.1.5 0 1-.9 2.3-1.4 3.6-1.4Zm2.4 2.9c.1-.1.1-.4 0-.5a3.6 3.6 0 0 0-4.8 0c-.1.1-.1.4 0 .5l2.1 2.2c.2.1.4.1.5 0l2.2-2.2Z" />
    </svg>
  )
}

function BatteryIcon() {
  return (
    <svg aria-hidden className="h-[13px]" fill="none" viewBox="0 0 27 13">
      <rect
        height="12"
        opacity="0.4"
        rx="3.8"
        stroke="currentColor"
        width="23"
        x="0.5"
        y="0.5"
      />
      <path
        d="M25 4.5v4.2c.8-.4 1.4-1.2 1.4-2.1S25.8 4.9 25 4.5Z"
        fill="currentColor"
        opacity="0.45"
      />
      <rect fill="currentColor" height="9" rx="2.5" width="20" x="2" y="2" />
    </svg>
  )
}
