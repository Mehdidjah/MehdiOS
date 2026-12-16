'use client'

import { author } from '@/app/data/author'
import { useNow } from '@/app/hooks/use-now'
import { useWallpaper } from '@/app/hooks/use-wallpaper'
import { formatLongDate, formatTime } from '@/app/utils/clock'
import { IconArrowRight } from '@tabler/icons-react'
import { Button, Input } from 'glisse'
import Image from 'next/image'
import { type CSSProperties, type FormEvent, useRef } from 'react'

/** Fits the button inside the round end of the password field. */
const unlockButtonSize = { '--lg-control-size': '24px' } as CSSProperties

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
        data-theme="dark"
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
          <form className="mt-1 w-48" onSubmit={unlock}>
            <Input
              aria-label="Password"
              autoComplete="off"
              className="font-apple"
              placeholder="Enter Password"
              size="md"
              trailing={
                <Button
                  aria-label="Unlock"
                  className="-mr-2.5"
                  icon={<IconArrowRight aria-hidden stroke={2.2} />}
                  style={unlockButtonSize}
                  type="submit"
                />
              }
              type="password"
            />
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
