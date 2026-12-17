'use client'

import { EmptyState } from '@/app/components/ui/empty-state'
import { GlassLayer } from '@/app/components/ui/glass-layer'
import { List } from '@/app/components/ui/list'
import { ScrollView } from '@/app/components/ui/scroll-view'
import { WindowLayout } from '@/app/components/window/window-layout'
import {
  SidebarRow,
  SidebarSection,
  WindowSidebar,
} from '@/app/components/window/window-sidebar'
import { ToolbarSearch } from '@/app/components/window/window-search'
import { setVolume } from '@/app/features/settings'
import { useDispatch, useSelector } from '@/app/store'
import {
  formatDuration,
  restartTrack,
  togglePlayback,
  track,
} from '@/app/utils/music-player'
import {
  IconAlbum,
  IconMicrophone2,
  IconMusic,
  IconPlayerSkipBackFilled,
  IconPlayerSkipForwardFilled,
  IconVolume,
} from '@tabler/icons-react'
import { Button, Slider, ToolbarTitle } from 'glisse'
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

const views = [
  { Content: Songs, icon: IconMusic, label: 'Songs' },
  { Content: Albums, icon: IconAlbum, label: 'Albums' },
  { Content: Artists, icon: IconMicrophone2, label: 'Artists' },
]

export function Music() {
  const [view, setView] = useState(views[0])
  const [query, setQuery] = useState('')

  return (
    <WindowLayout
      accent="rose"
      sidebar={
        <WindowSidebar label="Music library">
          <SidebarSection title="Library">
            {views.map((option) => (
              <SidebarRow
                icon={<option.icon aria-hidden stroke={1.8} />}
                isActive={option === view}
                key={option.label}
                label={option.label}
                onSelect={() => setView(option)}
              />
            ))}
          </SidebarSection>
        </WindowSidebar>
      }
      toolbar={[
        <ToolbarTitle key="title" title={view.label} />,
        'spacer',
        <ToolbarSearch
          key="search"
          label={`Search ${view.label.toLowerCase()}`}
          onChange={setQuery}
          query={query}
        />,
      ]}
    >
      <ScrollView className="px-6 pb-24">
        {isTrackFound(query) ? (
          <view.Content />
        ) : (
          <EmptyState
            icon={<IconMusic />}
            text="Check the spelling or try a new search."
            title={`No Results for “${query}”`}
          />
        )}
      </ScrollView>
      <Player />
    </WindowLayout>
  )
}

function Songs() {
  const isPlaying = useIsPlaying()

  return (
    <>
      <div className="flex items-end gap-6 pt-2 pb-7">
        <Artwork
          className="w-[clamp(140px,26%,200px)] rounded-[18px] shadow-[0_14px_34px_-10px_rgb(225_29_72/0.5)]"
          sizes="200px"
        />
        <div className="min-w-0 pb-1">
          <h1 className="text-large-title truncate font-bold">{track.album}</h1>
          <p className="text-headline text-tint pb-4">{track.artist}</p>
          <Button
            icon={<PlayIcon className="size-4" />}
            onClick={togglePlayback}
            variant="filled"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </Button>
        </div>
      </div>
      <List>
        <SongRow />
      </List>
    </>
  )
}

function Albums() {
  return (
    <Cover
      artworkClass="rounded-[14px]"
      detail={track.artist}
      title={track.album}
    />
  )
}

function Artists() {
  return (
    <Cover artworkClass="rounded-full" detail="1 song" title={track.artist} />
  )
}

/** An album or an artist. Pressing it starts or pauses the song. */
function Cover({
  artworkClass,
  detail,
  title,
}: {
  artworkClass: string
  detail: string
  title: string
}) {
  const isPlaying = useIsPlaying()

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-5 pt-2">
      <button
        aria-label={`${isPlaying ? 'Pause' : 'Play'} ${title}`}
        className="group focus-visible:outline-tint min-w-0 rounded-[14px] text-left outline-offset-4 focus-visible:outline-2"
        onClick={togglePlayback}
        type="button"
      >
        <span className="relative block">
          <Artwork className={`w-full ${artworkClass}`} sizes="200px" />
          <span className="absolute right-2.5 bottom-2.5 flex size-9 items-center justify-center rounded-full bg-white text-rose-600 opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
            <PlayIcon className="size-4" />
          </span>
        </span>
        <span className="block truncate pt-2 font-semibold">{title}</span>
        <span className="text-subhead text-secondary block truncate">
          {detail}
        </span>
      </button>
    </div>
  )
}

/** The song that plays, over the content. */
function Player() {
  const dispatch = useDispatch()
  const isPlaying = useIsPlaying()
  const volume = useSelector((state) => state.settings.volume)
  const progress = useMusicProgress()
  const { currentTime, duration } = progress

  return (
    <section
      aria-label="Player"
      className="absolute inset-x-4 bottom-4 mx-auto flex h-14 max-w-[640px] items-center gap-3 rounded-full pr-5 pl-2.5"
    >
      <GlassLayer variant="regular" />
      <div className="relative flex items-center">
        {/* Both skip buttons restart the song, since there is only one. */}
        <IconButton
          className="size-8"
          label="Previous track: restart Starboy"
          onPress={restartTrack}
        >
          <IconPlayerSkipBackFilled aria-hidden className="size-4" />
        </IconButton>
        <IconButton
          className="size-10"
          label={isPlaying ? 'Pause' : 'Play'}
          onPress={togglePlayback}
        >
          <PlayIcon className="size-6" />
        </IconButton>
        <IconButton
          className="size-8"
          label="Next track: restart Starboy"
          onPress={restartTrack}
        >
          <IconPlayerSkipForwardFilled aria-hidden className="size-4" />
        </IconButton>
      </div>
      <Artwork className="w-9 rounded-[8px]" sizes="36px" />
      <div className="relative min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate">
            <strong className="font-semibold">{track.title}</strong>{' '}
            <span className="text-secondary">{track.artist}</span>
          </p>
          <p className="text-caption text-secondary shrink-0 tabular-nums">
            {formatDuration(currentTime)} /{' '}
            {duration ? formatDuration(duration) : track.duration}
          </p>
        </div>
        {/* Taller than its track, to be easy to press. */}
        <ProgressSlider className="-mt-1 -mb-2" progress={progress} />
      </div>
      <div className="relative flex w-28 shrink-0 items-center gap-2">
        <IconVolume aria-hidden className="text-secondary size-4 shrink-0" />
        <Slider
          aria-label="Music volume"
          onValueChange={(value) => dispatch(setVolume(value))}
          value={volume}
        />
      </div>
    </section>
  )
}
