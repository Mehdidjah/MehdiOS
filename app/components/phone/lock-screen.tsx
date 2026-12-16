'use client'

import { author } from '@/app/data/author'
import { welcomeMessages } from '@/app/components/apps/messages/welcome'
import { openWindow } from '@/app/features/windows'
import { useDrag } from '@/app/hooks/use-drag'
import { useNow } from '@/app/hooks/use-now'
import { useWallpaper } from '@/app/hooks/use-wallpaper'
import { useDispatch } from '@/app/store'
import { formatClock, formatLongDate } from '@/app/utils/clock'
import { Glass } from 'glisse'
import Image from 'next/image'
import { useRef } from 'react'
import { AppIcon } from './app-icon'
import { IOS_EASING, prefersReducedMotion } from './app-motion'

const UNLOCK_SPEED = 0.4
const UNLOCK_SHARE = 0.25

/** Opens with a swipe up, a press, or the message that waits on it. */
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const dispatch = useDispatch()
  const now = useNow()
  const wallpaper = useWallpaper()
  const screenRef = useRef<HTMLDivElement>(null)

  const slide = (translate: string, onFinish?: () => void) => {
    const screen = screenRef.current
    if (!screen) return

    const keyframes = prefersReducedMotion() ? { opacity: 0 } : { translate }
    const animation = screen.animate(keyframes, {
      duration: onFinish ? 420 : 260,
      easing: IOS_EASING,
      fill: 'forwards',
    })
    animation.onfinish = () => {
      if (onFinish) return onFinish()
      screen.style.translate = ''
      animation.cancel()
    }
  }

  const unlock = () => slide('0 -105%', onUnlock)

  const dragHandlers = useDrag({
    onMove: ({ y }) => {
      if (screenRef.current) {
        screenRef.current.style.translate = `0 ${Math.min(y, 0)}px`
      }
    },
    onEnd: ({ speedY, y }, isCancelled) => {
      const isFar = -y > window.innerHeight * UNLOCK_SHARE

      if (!isCancelled && (isFar || speedY < -UNLOCK_SPEED)) unlock()
      else slide('0 0')
    },
  })

  return (
    <div
      className="absolute inset-0 z-50 flex touch-none flex-col items-center bg-black bg-cover bg-center px-4 pt-[calc(var(--ios-top)+2cqh)] text-white"
      data-theme="dark"
      ref={screenRef}
      style={{ backgroundImage: `url(${wallpaper.src})` }}
      {...dragHandlers}
    >
      <button
        aria-label="Unlock"
        className="absolute inset-0 outline-none focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white"
        onClick={unlock}
        type="button"
      />
      <p className="pointer-events-none text-[20px] font-semibold [text-shadow:0_1px_6px_rgb(0_0_0/0.3)]">
        {now && formatLongDate(now)}
      </p>
      <p className="pointer-events-none text-[clamp(64px,26cqw,112px)] leading-none font-semibold tracking-[-0.02em] tabular-nums [text-shadow:0_2px_16px_rgb(0_0_0/0.25)] landscape:text-[64px]">
        {now && formatClock(now)}
      </p>

      <div className="wallpaper-glass mt-auto w-full max-w-[420px]">
        <Glass className="rounded-[26px]" interactive variant="regular">
          <button
            className="flex w-full items-center gap-3 rounded-[26px] p-3.5 text-left focus-visible:outline-2 focus-visible:outline-white"
            onClick={() => {
              dispatch(openWindow('messages'))
              unlock()
            }}
            type="button"
          >
            <span className="relative w-10 shrink-0">
              <Image
                alt=""
                className="aspect-square rounded-full object-cover"
                draggable={false}
                height={40}
                src={author.photo}
                width={40}
              />
              <span className="absolute -right-1 -bottom-1 w-4">
                <AppIcon id="messages" />
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2 text-[15px] leading-5 font-semibold">
                {author.name}
                <span className="text-[13px] font-normal text-white/75">
                  now
                </span>
              </span>
              <span className="line-clamp-2 text-[15px] leading-5 text-white/95">
                {welcomeMessages[0]}
              </span>
            </span>
          </button>
        </Glass>
      </div>

      <p className="pointer-events-none pt-6 pb-3 text-[15px] font-medium text-white/90 [text-shadow:0_1px_4px_rgb(0_0_0/0.4)] landscape:pt-3">
        Swipe up to open
      </p>
      <span className="pointer-events-none mb-[calc(--spacing(2)+env(safe-area-inset-bottom))] h-[5px] w-[139px] rounded-full bg-white" />
    </div>
  )
}
