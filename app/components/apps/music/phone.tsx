'use client'

import { EmptyState } from '@/app/components/ui/empty-state'
import { List } from '@/app/components/ui/list'
import { Screen } from '@/app/components/phone/ui/screen'
import { GlassLayer } from '@/app/components/ui/glass-layer'
import { setVolume } from '@/app/features/settings'
import { useBackLayer } from '@/app/hooks/use-back-layer'
import { useDispatch, useSelector } from '@/app/store'
import {
  canSetVolume,
  formatDuration,
  restartTrack,
  togglePlayback,
  track,
} from '@/app/utils/music-player'
import {
  IconMusic,
  IconPlayerSkipBackFilled,
  IconPlayerSkipForwardFilled,
  IconPlaylist,
  IconSearch,
  IconVolume,
  IconVolume2,
} from '@tabler/icons-react'
import { SearchField, Sheet, Slider, TabBar } from 'glisse'
import { useState } from 'react'
import {
  Artwork,
  IconButton,
  PlayIcon,
  ProgressSlider,
  SongRow,
  useIsPlaying,
} from './parts'
import { isTrackFound } from './search'
import { useMusicProgress } from './use-music-progress'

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
    <div className="absolute inset-0" data-accent="rose">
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

function Library() {
  return (
    <Screen className={contentClass} titlePlace="large" title="Library">
      <button
        className="focus-visible:outline-tint mb-7 block w-full max-w-[420px] text-left outline-offset-4 transition-[scale] duration-150 ease-out focus-visible:outline-2 motion-safe:active:scale-[0.98]"
        onClick={togglePlayback}
        type="button"
      >
        <Artwork
          className="w-full rounded-[26px] landscape:w-[200px]"
          sizes="400px"
        />
        <span className="text-headline block pt-2.5 leading-6 font-semibold">
          {track.album}
        </span>
        <span className="text-body text-secondary block">{track.artist}</span>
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

/** The song that plays, over the tabs. It opens Now Playing. */
function MiniPlayer({ onOpen }: { onOpen: () => void }) {
  const isPlaying = useIsPlaying()

  return (
    <div className="relative h-14 w-full max-w-[460px] rounded-full">
      <GlassLayer variant="regular" />
      <div className="relative flex h-full items-center gap-1 pr-2">
        <button
          aria-label={`${track.title} by ${track.artist}. Open Now Playing`}
          className="focus-visible:outline-tint flex h-full min-w-0 flex-1 items-center gap-3 rounded-full pl-2.5 text-left focus-visible:outline-2"
          onClick={onOpen}
          type="button"
        >
          <Artwork className="w-10 rounded-full" sizes="40px" />
          <span className="min-w-0">
            <span className="text-subhead block truncate leading-5 font-semibold">
              {track.title}
            </span>
            <span className="text-caption text-secondary block truncate leading-4">
              {track.artist}
            </span>
          </span>
        </button>
        <IconButton
          className="size-11"
          label={isPlaying ? 'Pause' : 'Play'}
          onPress={togglePlayback}
        >
          <PlayIcon className="size-6" />
        </IconButton>
        <IconButton
          className="size-11"
          label="Next track: restart Starboy"
          onPress={restartTrack}
        >
          <IconPlayerSkipForwardFilled aria-hidden className="size-6" />
        </IconButton>
      </div>
    </div>
  )
}

function NowPlaying() {
  const dispatch = useDispatch()
  const isPlaying = useIsPlaying()
  const volume = useSelector((state) => state.settings.volume)
  const progress = useMusicProgress()
  const { currentTime, duration } = progress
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
        <p className="text-secondary truncate pb-5 text-[19px]">
          {track.artist}
        </p>

        <ProgressSlider progress={progress} />
        <div className="text-caption text-secondary flex justify-between font-medium tabular-nums">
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
            <PlayIcon className="size-12" />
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
          <div className="text-secondary flex items-center gap-3">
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
