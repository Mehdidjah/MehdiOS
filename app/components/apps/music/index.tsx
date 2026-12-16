'use client'

import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { author } from '@/app/data/author'
import { setVolume } from '@/app/features/settings'
import { useDispatch, useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import {
  getMusicPlayer,
  playMusic,
  togglePlayback,
  track,
} from '@/app/utils/music-player'
import {
  IconAlbum,
  IconClock,
  IconHome,
  IconMusic,
  IconPin,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
  IconPlayerSkipBackFilled,
  IconPlayerSkipForwardFilled,
  IconPlus,
  IconRadio,
  IconSearch,
  IconSparkles,
  type IconProps,
  IconUsers,
  IconVideo,
  IconVolume,
} from '@tabler/icons-react'
import { Button, Glass, SearchField, Slider } from 'glisse'
import Image from 'next/image'
import {
  type ComponentType,
  type CSSProperties,
  useEffect,
  useRef,
  useState,
} from 'react'

const navigation = [
  { icon: IconSearch, label: 'Search' },
  { icon: IconHome, label: 'Home' },
  { icon: IconPlus, label: 'New' },
  { icon: IconRadio, label: 'Radio' },
]

const library = [
  { icon: IconPin, label: 'Pins' },
  { icon: IconClock, label: 'Recently Added' },
  { icon: IconUsers, label: 'Artists' },
  { icon: IconAlbum, label: 'Albums' },
  { icon: IconMusic, label: 'Songs' },
  { icon: IconVideo, label: 'Music Videos' },
  { icon: IconSparkles, label: 'Made for You' },
]

const sectionTitleClass =
  'hidden px-2 text-[10px] font-semibold tracking-[0.08em] text-black/35 uppercase md:block dark:text-white/35'

const searchText = `${track.title} ${track.artist} ${track.album}`.toLowerCase()

/** The color of filled sliders and buttons. */
const roseAccent = { '--lg-fill': 'var(--color-rose-500)' } as CSSProperties

const restartTrack = () => {
  getMusicPlayer().currentTime = 0
  playMusic()
}

/** Minutes and seconds, for example "3:05". */
const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const rest = String(Math.floor(seconds % 60)).padStart(2, '0')
  return `${minutes}:${rest}`
}

export function Music() {
  const searchRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const isTrackVisible = searchText.includes(query.trim().toLowerCase())

  return (
    <div
      className="grid h-full min-h-0 grid-cols-[88px_minmax(0,1fr)] overflow-hidden bg-[#fafafa] text-[#292929] md:grid-cols-[224px_minmax(0,1fr)] dark:bg-[#1c1c1e] dark:text-[#f5f5f7]"
      style={roseAccent}
    >
      <aside className="flex min-h-0 flex-col border-r border-black/8 bg-[#f5f5f7]/95 dark:border-white/8 dark:bg-[#252527]">
        <WindowDragArea className="flex h-[52px] shrink-0 items-center px-1.5 md:px-4">
          <WindowControls />
        </WindowDragArea>

        <nav aria-label="Music navigation" className="space-y-4 px-2 py-2">
          <div className="space-y-0.5">
            {navigation.map(({ icon, label }) => (
              <SidebarItem
                icon={icon}
                key={label}
                label={label}
                onClick={
                  label === 'Search'
                    ? () => searchRef.current?.focus()
                    : undefined
                }
              />
            ))}
          </div>
          <div>
            <p className={`pb-1 ${sectionTitleClass}`}>Library</p>
            <div className="space-y-0.5">
              {library.map(({ icon, label }) => (
                <SidebarItem
                  icon={icon}
                  isActive={label === 'Songs'}
                  key={label}
                  label={label}
                />
              ))}
            </div>
          </div>
          <p className={sectionTitleClass}>Playlists</p>
        </nav>

        <button
          aria-label="Music profile"
          className="mt-auto flex items-center justify-center gap-2 border-t border-black/7 p-3 text-left md:justify-start dark:border-white/7"
          type="button"
        >
          <Image
            alt={author.name}
            className="size-7 rounded-full object-cover"
            height={28}
            src={author.photo}
            width={28}
          />
          <span className="hidden min-w-0 text-xs font-medium md:block">
            {author.name}
          </span>
        </button>
      </aside>

      <section className="relative flex min-w-0 flex-col bg-white dark:bg-[#1c1c1e]">
        <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-black/7 px-4 md:px-6 dark:border-white/7">
          <h1 className="text-[13px] font-bold">Songs</h1>
          <SearchField
            aria-label="Search songs"
            className="w-36! sm:w-44!"
            onValueChange={setQuery}
            placeholder="Find in Songs"
            ref={searchRef}
            size="sm"
            value={query}
          />
        </header>

        <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-4 py-5 pb-32 md:px-6 md:py-6">
          {isTrackVisible ? <TrackGrid /> : <NoMatches query={query} />}
        </div>

        <Player />
      </section>
    </div>
  )
}

function SidebarItem({
  icon: Icon,
  isActive = false,
  label,
  onClick,
}: {
  icon: ComponentType<IconProps>
  isActive?: boolean
  label: string
  onClick?: () => void
}) {
  return (
    <button
      aria-current={isActive ? 'page' : undefined}
      aria-label={label}
      className={`flex w-full items-center justify-center gap-2 rounded-lg px-2 py-1.5 text-[13px] font-medium transition md:justify-start md:px-3 ${
        isActive
          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
          : 'text-black/65 hover:bg-black/4 dark:text-white/68 dark:hover:bg-white/5'
      }`}
      onClick={onClick}
      type="button"
    >
      <Icon className="size-[17px]" stroke={1.8} />
      <span className="hidden md:block">{label}</span>
    </button>
  )
}

function TrackGrid() {
  const isPlaying = useSelector((state) => state.settings.isMusicPlaying)

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      <button
        aria-label={`Play ${track.title} by ${track.artist}`}
        className="group flex min-w-0 flex-col text-left"
        onClick={togglePlayback}
        type="button"
      >
        <span className="relative mb-2 block aspect-square w-full overflow-hidden rounded-lg border border-black/5 bg-gradient-to-br from-rose-400 to-rose-600 shadow-sm dark:border-white/5 dark:from-rose-500 dark:to-[#4d1425]">
          <Image
            alt="Starboy artwork"
            className="object-contain p-[12%] transition group-hover:brightness-95"
            fill
            sizes="160px"
            src={iconSrc.music}
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/5 opacity-0 transition group-hover:opacity-100">
            <span className="flex size-10 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-md transition group-hover:scale-105">
              {isPlaying ? (
                <IconPlayerPauseFilled className="size-4" />
              ) : (
                <IconPlayerPlayFilled className="ml-0.5 size-4" />
              )}
            </span>
          </span>
        </span>
        <span className="w-full truncate text-[12px] font-semibold text-zinc-900 dark:text-white">
          {track.title}
        </span>
        <span className="mt-0.5 w-full truncate text-[11px] leading-none text-zinc-500 dark:text-zinc-400">
          {track.artist}
        </span>
      </button>
    </div>
  )
}

function NoMatches({ query }: { query: string }) {
  return (
    <div className="flex h-full min-h-56 flex-col items-center justify-center text-center text-black/45 dark:text-white/45">
      <IconMusic
        className="size-10 text-zinc-300 dark:text-zinc-700"
        stroke={1.4}
      />
      <p className="mt-3 text-sm">No songs match “{query}”.</p>
    </div>
  )
}

/** The bar with the progress, playback and volume controls. */
function Player() {
  const isPlaying = useSelector((state) => state.settings.isMusicPlaying)

  return (
    <Glass
      className="absolute! right-3 bottom-3 left-3 mx-auto flex max-w-[620px] items-center gap-3 rounded-full px-3 py-2 md:right-6 md:bottom-5 md:left-6"
      variant="regular"
    >
      <Image
        alt="Starboy artwork"
        className="size-11 shrink-0 rounded-md object-cover"
        height={44}
        src={iconSrc.music}
        width={44}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{track.title}</p>
        <p className="truncate text-[11px] text-(--lg-muted)">{track.artist}</p>
        <ProgressSlider />
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {/* Both skip buttons restart the song, since there is only one. */}
        <Button
          aria-label="Previous track: restart Starboy"
          icon={<IconPlayerSkipBackFilled />}
          onClick={restartTrack}
          size="md"
        />
        <Button
          aria-label={isPlaying ? 'Pause Starboy' : 'Play Starboy'}
          icon={
            isPlaying ? <IconPlayerPauseFilled /> : <IconPlayerPlayFilled />
          }
          onClick={togglePlayback}
          size="lg"
          variant="filled"
        />
        <Button
          aria-label="Next track: restart Starboy"
          icon={<IconPlayerSkipForwardFilled />}
          onClick={restartTrack}
          size="md"
        />
      </div>
      <VolumeSlider />
    </Glass>
  )
}

function ProgressSlider() {
  const [{ currentTime, duration }, setProgress] = useState({
    currentTime: 0,
    duration: 0,
  })

  useEffect(() => {
    const player = getMusicPlayer()
    const sync = () =>
      setProgress({
        currentTime: player.currentTime,
        duration: player.duration || 0,
      })

    player.addEventListener('timeupdate', sync)
    player.addEventListener('seeking', sync)
    player.addEventListener('loadedmetadata', sync)

    if (player.readyState === HTMLMediaElement.HAVE_NOTHING) {
      player.preload = 'metadata'
    } else {
      // Announces the progress of a song that is already loaded.
      player.dispatchEvent(new Event('timeupdate'))
    }

    return () => {
      player.removeEventListener('timeupdate', sync)
      player.removeEventListener('seeking', sync)
      player.removeEventListener('loadedmetadata', sync)
    }
  }, [])

  // On a phone the slider needs the room of the times.
  const timeClass =
    'hidden w-8 text-[10px] text-(--lg-muted) tabular-nums sm:block'

  return (
    <div className="flex items-center gap-2">
      <span className={`text-right ${timeClass}`}>
        {formatDuration(currentTime)}
      </span>
      {/* Taller than its track, to be easy to press. */}
      <Slider
        aria-label="Song progress"
        className="-mt-2 -mb-3"
        max={duration}
        onValueChange={(seconds) => {
          if (duration) getMusicPlayer().currentTime = seconds
        }}
        step={0.1}
        value={Math.min(currentTime, duration)}
      />
      <span className={timeClass}>
        {duration ? formatDuration(duration) : track.duration}
      </span>
    </div>
  )
}

function VolumeSlider() {
  const dispatch = useDispatch()
  const volume = useSelector((state) => state.settings.volume)

  return (
    <div className="hidden items-center gap-1.5 pr-2 lg:flex">
      <IconVolume aria-hidden className="size-4 text-(--lg-muted)" />
      <Slider
        aria-label="Music volume"
        className="w-24!"
        onValueChange={(value) => dispatch(setVolume(value))}
        value={volume}
      />
    </div>
  )
}
