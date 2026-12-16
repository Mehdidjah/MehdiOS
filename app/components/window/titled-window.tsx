'use client'

import {
  IconChevronRight,
  IconLayoutBoard,
  IconListDetails,
} from '@tabler/icons-react'
import { Glass } from 'glisse'
import type { ReactNode } from 'react'
import { useWindow } from './window-context'
import { WindowControls } from './window-controls'
import { WindowDragArea } from './window-drag-area'
import type { TileArea } from './window-motion'

const tiles: { area: TileArea; frameClass: string; fillClass: string }[] = [
  { area: 'left', frameClass: 'justify-start', fillClass: 'h-full w-1/2' },
  { area: 'right', frameClass: 'justify-end', fillClass: 'h-full w-1/2' },
  { area: 'top', frameClass: 'items-start', fillClass: 'h-1/2 w-full' },
  { area: 'bottom', frameClass: 'items-end', fillClass: 'h-1/2 w-full' },
]

/** Appears while the green button is hovered. */
function MoveAndResizeMenu() {
  const { isFullscreen, tile, toggleFullscreen } = useWindow()

  return (
    <div
      className="invisible absolute top-7 -left-5 z-1000 transition-all delay-200 group-hover/fullscreen:visible"
      onClick={(event) => event.stopPropagation()}
    >
      <Glass
        className="w-56 rounded-[20px] p-2 text-(--lg-foreground)"
        variant="regular"
      >
        <h2 className="px-2 pt-1 text-start text-sm font-medium text-(--lg-muted)">
          Move & Resize
        </h2>
        <div className="grid grid-cols-4 items-center gap-5 p-4">
          {tiles.map(({ area, fillClass, frameClass }) => (
            <div
              className={`border-dark-background dark:border-light-background/80 flex h-5 rounded-sm border-2 p-px ${frameClass}`}
              key={area}
              onClick={() => tile(area)}
            >
              <div
                className={`bg-dark-background dark:bg-light-background/80 rounded-xs ${fillClass}`}
              />
            </div>
          ))}
        </div>
        <div className="mx-2 mb-1.5 h-px bg-(--lg-separator)" />
        <div
          className="bg-primary flex w-full items-center justify-between rounded-full px-3 py-1 text-sm text-white"
          onClick={toggleFullscreen}
        >
          <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
          <IconChevronRight className="size-5" stroke={2} />
        </div>
      </Glass>
    </div>
  )
}

function TitleBar() {
  const { appName } = useWindow()

  return (
    <WindowDragArea className="cursor-custom-auto! relative grid grid-cols-[auto_1fr] sm:grid-cols-[200px_1fr] lg:grid-cols-[250px_1fr]">
      <div className="bg-light-background dark:bg-dark-background flex items-center p-4">
        <WindowControls zoomMenu={<MoveAndResizeMenu />} />
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <h3 className="truncate text-[13px] font-semibold text-zinc-800 dark:text-white/90">
          {appName}
        </h3>
      </div>
      <div className="bg-light-background dark:bg-dark-background flex items-center justify-end px-2 sm:px-4">
        <div className="flex items-center gap-2 text-[#8d8d8d]">
          <button aria-label="List view" type="button">
            <IconListDetails stroke={2} />
          </button>
          <button aria-label="Board view" type="button">
            <IconLayoutBoard stroke={2} />
          </button>
        </div>
      </div>
    </WindowDragArea>
  )
}

/** The layout of windows whose content does not draw its own title bar. */
export function TitledWindow({ children }: { children: ReactNode }) {
  return (
    <>
      <TitleBar />
      <div className="bg-light-background text-light-text dark:bg-dark-background dark:text-dark-text h-full max-h-[calc(100%-44px)]">
        {children}
      </div>
    </>
  )
}
