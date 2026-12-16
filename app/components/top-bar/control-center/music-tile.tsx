'use client'

import { useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import { togglePlayback, track } from '@/app/utils/music-player'
import { IconDots } from '@tabler/icons-react'
import { Button, Glass } from 'glisse'
import Image from 'next/image'
import { tileSubtitleClass, tileTitleClass } from './tiles'

export function MusicTile({
  className,
  onOpen,
}: {
  className: string
  /** Opens Music from the button in the corner. */
  onOpen?: () => void
}) {
  const isPlaying = useSelector((state) => state.settings.isMusicPlaying)

  return (
    <Glass
      className={`flex flex-col justify-between rounded-[28px] px-[20px] py-[15px] ${className}`}
    >
      <div className="flex size-12 items-center justify-center overflow-hidden rounded-[16px] bg-(--lg-within)">
        <Image alt="" height={34} src={iconSrc.music} width={34} />
      </div>
      <div className="space-y-0.5">
        <p className={tileTitleClass}>{track.title}</p>
        <p className={tileSubtitleClass}>{track.artist}</p>
      </div>
      <div className="flex items-center justify-between">
        <Button
          aria-label={onOpen ? 'Open Music' : 'More music options'}
          icon={<IconDots stroke={1.8} />}
          onClick={onOpen}
          size="sm"
        />
        <Button onClick={togglePlayback} size="sm">
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
      </div>
    </Glass>
  )
}
