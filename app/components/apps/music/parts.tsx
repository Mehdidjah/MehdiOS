import { Row } from '@/app/components/ui/list'
import { useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import { getMusicPlayer, togglePlayback, track } from '@/app/utils/music-player'
import {
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from '@tabler/icons-react'
import { Slider } from 'glisse'
import Image from 'next/image'
import type { ReactNode } from 'react'
import type { MusicProgress } from './use-music-progress'

export const useIsPlaying = () =>
  useSelector((state) => state.settings.isMusicPlaying)

export function Artwork({
  className,
  sizes,
}: {
  className: string
  sizes: string
}) {
  return (
    <span
      className={`relative block aspect-square shrink-0 overflow-hidden bg-linear-to-br from-rose-400 to-rose-600 dark:from-rose-500 dark:to-[#4d1425] ${className}`}
    >
      <Image
        alt=""
        className="object-contain p-[12%]"
        draggable={false}
        fill
        sizes={sizes}
        src={iconSrc.music}
      />
    </span>
  )
}

/** Both icons stay on the page, so one fades into the other. */
export function PlayIcon({ className = 'size-5' }: { className?: string }) {
  const isPlaying = useIsPlaying()
  const iconClass =
    'col-start-1 row-start-1 size-full transition-[opacity,scale] duration-200 ease-out motion-reduce:scale-100!'

  return (
    <span aria-hidden className={`inline-grid shrink-0 ${className}`}>
      <IconPlayerPlayFilled
        className={`${iconClass} ${isPlaying ? 'scale-50 opacity-0' : ''}`}
      />
      <IconPlayerPauseFilled
        className={`${iconClass} ${isPlaying ? '' : 'scale-50 opacity-0'}`}
      />
    </span>
  )
}

/** A button that is only an icon, as on a panel that already is glass. */
export function IconButton({
  children,
  className,
  label,
  onPress,
}: {
  children: ReactNode
  className: string
  label: string
  onPress: () => void
}) {
  return (
    <button
      aria-label={label}
      className={`focus-visible:outline-tint flex shrink-0 items-center justify-center rounded-full transition-[scale,background-color] duration-150 ease-out hover:bg-(--lg-hover) focus-visible:outline-2 active:bg-(--lg-hover) motion-safe:active:scale-[0.96] ${className}`}
      onClick={onPress}
      type="button"
    >
      {children}
    </button>
  )
}

/** The song in a list. Pressing it starts or pauses it. */
export function SongRow() {
  const isPlaying = useIsPlaying()

  return (
    <Row
      detail={track.artist}
      label={track.title}
      labelClass={isPlaying ? 'font-semibold text-tint' : ''}
      leading={
        <Artwork
          className="phone:w-12 phone:rounded-[10px] w-9 rounded-[7px]"
          sizes="48px"
        />
      }
      onPress={togglePlayback}
      trailing={
        <span className="phone:gap-3 text-secondary flex items-center gap-4">
          <span className="text-subhead tabular-nums">{track.duration}</span>
          <span className="sr-only">{isPlaying ? 'Pause' : 'Play'}</span>
          <PlayIcon className="phone:size-5 size-4" />
        </span>
      }
    />
  )
}

export function ProgressSlider({
  className,
  progress: { currentTime, duration },
}: {
  className?: string
  progress: MusicProgress
}) {
  return (
    <Slider
      aria-label="Song progress"
      className={className}
      max={duration}
      onValueChange={(seconds) => {
        if (duration) getMusicPlayer().currentTime = seconds
      }}
      step={0.1}
      value={Math.min(currentTime, duration)}
    />
  )
}
