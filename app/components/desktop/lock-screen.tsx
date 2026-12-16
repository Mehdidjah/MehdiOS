'use client'

import { author } from '@/app/data/author'
import { useNow } from '@/app/hooks/use-now'
import { useWallpaper } from '@/app/hooks/use-wallpaper'
import { formatLongDate, formatTime } from '@/app/utils/clock'
import { IconArrowRight } from '@tabler/icons-react'
import Image from 'next/image'
import { type FormEvent, useRef } from 'react'

const slideOut = (element: HTMLElement | null) =>
  element?.animate(
    { translate: '100%' },
    {
      duration: 500,
      easing: 'cubic-bezier(0.7, 0, 0.84, 0)',
      fill: 'forwards',
    }
  ).finished

/** Asks for a password and accepts anything, the empty one included. */
export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const now = useNow()
  const wallpaper = useWallpaper()
  const screenRef = useRef<HTMLDivElement>(null)
  const blankRef = useRef<HTMLDivElement>(null)

  const unlock = async (event: FormEvent) => {
    event.preventDefault()

    await slideOut(screenRef.current)
    await slideOut(blankRef.current)
    onUnlock()
  }

  return (
    <>
      <div
        ref={screenRef}
        className="fixed inset-0 z-9999 flex flex-col items-center justify-between gap-5 bg-black bg-cover bg-center bg-no-repeat py-20"
        // The glass canvas loads this file too, so it is downloaded once.
        style={{ backgroundImage: `url(${wallpaper.src})` }}
      >
        <div>
          <p className="text-center text-2xl font-medium text-[#ffffb5]">
            {now && formatLongDate(now)}
          </p>
          <p className="text-7xl font-medium text-[#ffffb5]">
            {now && formatTime(now)}
          </p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <Image
            alt=""
            src={author.photo}
            width={40}
            height={40}
            className="rounded-full"
          />
          <form className="relative mt-1 w-48" onSubmit={unlock}>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
              style={{
                backdropFilter: 'blur(10px) saturate(1.01)',
                background: 'rgba(0, 0, 0, 0.1)',
                boxShadow:
                  'inset 0 1.5px 0 rgba(255, 255, 255, 0.15), inset 0 8px 16px -4px rgba(255, 255, 255, 0.08), inset 0 0 0 1.5px rgba(128, 128, 128, 0.22), 0 18px 44px -12px rgba(0, 0, 0, 0.45)',
                WebkitBackdropFilter: 'blur(10px) saturate(1.01)',
              }}
            >
              <span
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0) 50%)',
                }}
              />
            </div>
            <input
              autoComplete="off"
              className="font-apple relative z-10 h-8 w-full bg-transparent px-4 pr-8 text-[13px] text-white transition-all outline-none placeholder:text-white/60"
              placeholder="Enter Password"
              type="password"
            />
            <button
              aria-label="Unlock"
              className="absolute top-1/2 right-1 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-white"
              type="submit"
            >
              <IconArrowRight aria-hidden className="size-3.5" stroke={2.2} />
            </button>
          </form>
          <p className="text-xs text-white/60">
            No password needed. Press Enter to unlock.
          </p>
        </div>
      </div>
      <div ref={blankRef} className="bg-dark-background fixed inset-0 z-9998" />
    </>
  )
}
