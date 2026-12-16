'use client'

import { useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import { togglePlayback, track } from '@/app/utils/music-player'
import { IconDots } from '@tabler/icons-react'
import Image from 'next/image'
import { tileSubtitleClass, tileTitleClass } from './tiles'

export function MusicTile({ className }: { className: string }) {
  const isPlaying = useSelector((state) => state.settings.isMusicPlaying)

  return (
    <div
      className={`glass-tile flex flex-col justify-between rounded-[28px] px-[20px] py-[17px] ${className}`}
      data-liquid-glass
    >
      <div className="flex size-12 items-center justify-center overflow-hidden rounded-[16px] bg-white/[0.06]">
        <Image alt="" height={34} src={iconSrc.music} width={34} />
      </div>
      <div className="space-y-0.5">
        <p className={tileTitleClass}>{track.title}</p>
        <p className={tileSubtitleClass}>{track.artist}</p>
      </div>
      <div className="flex items-center justify-between">
        <button
          aria-label="More music options"
          className="text-white/75 transition hover:text-white"
          type="button"
        >
          <IconDots className="size-4" stroke={1.8} />
        </button>
        <button
          className="rounded-full bg-white/[0.08] px-3 py-1 text-[12px] font-semibold text-white transition hover:bg-white/[0.14]"
          onClick={togglePlayback}
          type="button"
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
      </div>
    </div>
  )
}
