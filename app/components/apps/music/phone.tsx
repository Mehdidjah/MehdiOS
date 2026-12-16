'use client'

import { EmptyState } from '@/app/components/phone/ui/empty-state'
import { List, Row } from '@/app/components/phone/ui/list'
import { Screen } from '@/app/components/phone/ui/screen'
import { GlassLayer } from '@/app/components/ui/glass-layer'
import { setVolume } from '@/app/features/settings'
import { useBackLayer } from '@/app/hooks/use-back-layer'
import { useDispatch, useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import {
  canSetVolume,
  formatDuration,
  getMusicPlayer,
  restartTrack,
  togglePlayback,
  track,
} from '@/app/utils/music-player'
import {
  IconMusic,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
  IconPlayerSkipBackFilled,
  IconPlayerSkipForwardFilled,
  IconPlaylist,
  IconSearch,
  IconVolume,
  IconVolume2,
} from '@tabler/icons-react'
import { SearchField, Sheet, Slider, TabBar } from 'glisse'
import Image from 'next/image'
import { type CSSProperties, type ReactNode, useState } from 'react'
import { isTrackFound } from './search'
import { useMusicProgress } from './use-music-progress'

/** The color of filled sliders and buttons, and of the selected tab. */
const roseAccent = {
  '--lg-fill': 'var(--color-rose-500)',
  '--lg-tab-selected': 'var(--color-rose-500)',
} as CSSProperties

const tabs = [
  { icon: <IconPlaylist aria-hidden />, label: 'Library', value: 'library' },
  { icon: <IconSearch aria-hidden />, label: 'Search', value: 'search' },
]

export function PhoneMusic() {
  const [tab, setTab] = useState('library')
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)

  useBackLayer({
    goBack: () => setIsPlayerOpen(false),
    level: 2,
    steps: isPlayerOpen ? 1 : 0,
  })

  return (
    <div className="absolute inset-0" style={roseAccent}>
      {tab === 'library' ? <Library /> : <Search />}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 pr-[calc(--spacing(4)+env(safe-area-inset-right))] pb-(--ios-bottom) pl-[calc(--spacing(4)+env(safe-area-inset-left))] *:pointer-events-auto landscape:flex-row-reverse">
        <MiniPlayer onOpen={() => setIsPlayerOpen(true)} />
        <TabBar
          aria-label="Music"
          className="[--lg-tab-height:48px]! [--lg-tab-width:96px]!"
          items={tabs}
          onValueChange={setTab}
          value={tab}
        />
      </div>

      <Sheet
        aria-label="Now Playing"
        fullWidth
        onOpenChange={setIsPlayerOpen}
        open={isPlayerOpen}
      >
        <NowPlaying />
      </Sheet>
    </div>
  )
}

/** Leaves room for the player and the tabs over the end of the list. */
const contentClass = 'pb-[calc(var(--ios-bottom)+150px)]!'

function Artwork({ className, sizes }: { className: string; sizes: string }) {
  return (
    <span
      className={`relative block aspect-square shrink-0 overflow-hidden bg-gradient-to-br from-rose-400 to-rose-600 dark:from-rose-500 dark:to-[#4d1425] ${className}`}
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

function SongRow() {
  const isPlaying = useSelector((state) => state.settings.isMusicPlaying)

  return (
    <Row
      detail={track.artist}
      label={track.title}
      labelClass={isPlaying ? 'text-rose-600 dark:text-rose-400' : ''}
      leading={<Artwork className="w-12 rounded-[10px]" sizes="48px" />}
      onPress={togglePlayback}
      trailing={
        <>
          <span className="sr-only">{isPlaying ? 'Pause' : 'Play'}</span>
          <PlayIcon isPlaying={isPlaying} />
        </>
      }
    />
  )
}

function Library() {
  return (
    <Screen className={contentClass} titlePlace="large" title="Library">
      <button
        className="mb-7 block w-full max-w-[420px] text-left outline-offset-4 transition-[scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-rose-500 motion-safe:active:scale-[0.98]"
        onClick={togglePlayback}
        type="button"
      >
        <Artwork
          className="w-full rounded-[26px] landscape:w-[200px]"
          sizes="400px"
        />
        <span className="block pt-2.5 text-[20px] leading-6 font-semibold">
          {track.album}
        </span>
        <span className="block text-[17px] text-(--ios-secondary)">
          {track.artist}
        </span>
      </button>
      <List header="Songs">
        <SongRow />
      </List>
    </Screen>
  )
}

function Search() {
  const [query, setQuery] = useState('')

  return (
    <Screen className={contentClass} titlePlace="large" title="Search">
      <SearchField
        aria-label="Search songs"
        className="mb-5 w-full! max-w-none!"
        onValueChange={setQuery}
        placeholder="Artists, Songs and Albums"
        value={query}
      />
      {isTrackFound(query) ? (
        <List>
          <SongRow />
        </List>
      ) : (
        <EmptyState
          icon={<IconMusic stroke={1.4} />}
          text="Check the spelling or try a new search."
          title={`No Results for “${query}”`}
        />
      )}
    </Screen>
  )
}

/** Both icons stay on the page, so one fades into the other. */
function PlayIcon({
  className = 'size-5',
  isPlaying,
}: {
  className?: string
  isPlaying: boolean
}) {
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

/** The song that plays, over the tabs. It opens Now Playing. */
function MiniPlayer({ onOpen }: { onOpen: () => void }) {
  const isPlaying = useSelector((state) => state.settings.isMusicPlaying)

  return (
    <div className="relative h-14 w-full max-w-[460px] rounded-full">
      <GlassLayer variant="regular" />
      <div className="relative flex h-full items-center gap-1 pr-2">
        <button
          aria-label={`${track.title} by ${track.artist}. Open Now Playing`}
          className="flex h-full min-w-0 flex-1 items-center gap-3 rounded-full pl-2.5 text-left focus-visible:outline-2 focus-visible:outline-rose-500"
          onClick={onOpen}
          type="button"
        >
          <Artwork className="w-10 rounded-full" sizes="40px" />
          <span className="min-w-0">
            <span className="block truncate text-[15px] leading-5 font-semibold">
              {track.title}
            </span>
            <span className="block truncate text-[13px] leading-4 text-(--ios-secondary)">
              {track.artist}
            </span>
          </span>
        </button>
        <IconButton
          label={isPlaying ? 'Pause' : 'Play'}
          onPress={togglePlayback}
        >
          <PlayIcon className="size-6" isPlaying={isPlaying} />
        </IconButton>
        <IconButton label="Next track: restart Starboy" onPress={restartTrack}>
          <IconPlayerSkipForwardFilled aria-hidden className="size-6" />
        </IconButton>
      </div>
    </div>
  )
}

/** A button that is only an icon, as on a panel that already is glass. */
function IconButton({
  children,
  className = 'size-11',
  label,
  onPress,
}: {
  children: ReactNode
  className?: string
  label: string
  onPress: () => void
}) {
  return (
    <button
      aria-label={label}
      className={`flex shrink-0 items-center justify-center rounded-full transition-[scale,background-color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-rose-500 active:bg-(--lg-hover) motion-safe:active:scale-[0.96] ${className}`}
      onClick={onPress}
      type="button"
    >
      {children}
    </button>
  )
}

function NowPlaying() {
  const dispatch = useDispatch()
  const isPlaying = useSelector((state) => state.settings.isMusicPlaying)
  const volume = useSelector((state) => state.settings.volume)
  const { currentTime, duration } = useMusicProgress()
  const [hasVolume] = useState(canSetVolume)

  return (
    <div className="mx-auto flex max-w-[420px] flex-col px-3 pt-4 pb-[calc(env(safe-area-inset-bottom)+--spacing(4))] landscape:max-w-none landscape:flex-row landscape:items-center landscape:gap-8">
      <Artwork
        className={`mx-auto w-[min(100%,42svh)] rounded-[28px] transition-[scale] duration-300 ease-out landscape:w-[50svh] ${
          isPlaying ? '' : 'motion-safe:scale-[0.86]'
        }`}
        sizes="380px"
      />
      <div className="min-w-0 flex-1">
        <h2 className="truncate pt-7 text-[24px] leading-7 font-bold landscape:pt-0">
          {track.title}
        </h2>
        <p className="truncate pb-5 text-[19px] text-(--ios-secondary)">
          {track.artist}
        </p>

        <Slider
          aria-label="Song progress"
          max={duration}
          onValueChange={(seconds) => {
            if (duration) getMusicPlayer().currentTime = seconds
          }}
          step={0.1}
          value={Math.min(currentTime, duration)}
        />
        <div className="flex justify-between text-[13px] font-medium text-(--ios-secondary) tabular-nums">
          <span>{formatDuration(currentTime)}</span>
          <span>{duration ? formatDuration(duration) : track.duration}</span>
        </div>

        {/* Both skip buttons restart the song, since there is only one. */}
        <div className="flex items-center justify-center gap-7 py-5">
          <IconButton
            className="size-16"
            label="Previous track: restart Starboy"
            onPress={restartTrack}
          >
            <IconPlayerSkipBackFilled aria-hidden className="size-8" />
          </IconButton>
          <IconButton
            className="size-20"
            label={isPlaying ? 'Pause' : 'Play'}
            onPress={togglePlayback}
          >
            <PlayIcon className="size-12" isPlaying={isPlaying} />
          </IconButton>
          <IconButton
            className="size-16"
            label="Next track: restart Starboy"
            onPress={restartTrack}
          >
            <IconPlayerSkipForwardFilled aria-hidden className="size-8" />
          </IconButton>
        </div>

        {hasVolume && (
          <div className="flex items-center gap-3 text-(--ios-secondary)">
            <IconVolume2 aria-hidden className="size-5 shrink-0" />
            <Slider
              aria-label="Music volume"
              onValueChange={(value) => dispatch(setVolume(value))}
              value={volume}
            />
            <IconVolume aria-hidden className="size-5 shrink-0" />
          </div>
        )}
      </div>
    </div>
  )
}
