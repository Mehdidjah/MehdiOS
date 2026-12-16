'use client'

import { preloadApps } from '@/app/components/apps/registry'
import { Dock } from '@/app/components/dock'
import { TopBar } from '@/app/components/top-bar'
import { AppWindow } from '@/app/components/window/app-window'
import { blurWindows } from '@/app/features/windows'
import { useContextMenu } from '@/app/hooks/use-context-menu'
import { useViewport } from '@/app/hooks/use-viewport'
import { useDispatch, useSelector } from '@/app/store'
import { useEffect } from 'react'
import { shallowEqual } from 'react-redux'
import { DesktopIcon } from './desktop-icon'
import { DesktopMenu } from './desktop-menu'
import { LockScreen } from './lock-screen'

/** Shorter than this, windows have no room. Narrow screens get the phone. */
const MIN_HEIGHT = 480

/** MehdiOS on a computer: the menu bar, the desktop and the dock. */
export function Desktop({
  isLocked,
  onUnlock,
}: {
  isLocked: boolean
  onUnlock: () => void
}) {
  useEffect(preloadApps, [])

  return (
    <>
      <TopBar />
      {isLocked ? <LockScreen onUnlock={onUnlock} /> : <Windows />}
      <Dock />
    </>
  )
}

/** The icons, the open windows and the right-click menu of the desktop. */
function Windows() {
  const { height, width } = useViewport()
  const menu = useContextMenu()
  const openIds = useSelector(
    ({ windows }) =>
      windows.items
        .filter(({ status }) => status !== 'close')
        .map(({ id }) => id),
    shallowEqual
  )

  useBlurOnOutsideClick()

  if (height < MIN_HEIGHT) {
    return <ScreenTooSmall height={height} width={width} />
  }

  return (
    <div
      className="h-[calc(100vh-28px)] overflow-hidden"
      onContextMenu={menu.open}
    >
      <DesktopIcons />
      {menu.position && <DesktopMenu position={menu.position} />}
      {openIds.map((id) => (
        <AppWindow id={id} key={id} />
      ))}
    </div>
  )
}

function DesktopIcons() {
  const { sort, view } = useSelector((state) => state.settings.desktop)
  const folders = useSelector(
    ({ windows }) =>
      windows.items.filter(({ placement }) => placement === 'desktop'),
    shallowEqual
  )
  const sortedFolders =
    sort === 'name'
      ? folders.toSorted((a, b) =>
          a.name.toLowerCase().localeCompare(b.name.toLowerCase())
        )
      : folders

  return (
    <div className="h-full overflow-auto">
      <div
        className={`flex flex-wrap ${
          view === 'vertical'
            ? 'h-full w-fit flex-col pb-10'
            : 'h-fit w-full p-2 sm:p-4'
        }`}
      >
        {sortedFolders.map((folder) => (
          <DesktopIcon folder={folder} key={folder.name} />
        ))}
      </div>
    </div>
  )
}

function ScreenTooSmall({ height, width }: { height: number; width: number }) {
  return (
    <div className="fixed inset-0 z-9999 flex flex-col items-center justify-center gap-4 overflow-x-hidden bg-black p-4 sm:gap-5">
      <h1 className="text-center text-base font-medium text-white sm:text-lg md:text-2xl">
        Screen size too small
      </h1>
      <h2 className="text-center text-xs font-medium text-rose-400 sm:text-sm md:text-xl">
        Minimum height: {MIN_HEIGHT}px
      </h2>
      <h2 className="text-center text-xs font-medium text-gray-400 sm:text-sm md:text-xl">
        Current: {width}x{height}px
      </h2>
    </div>
  )
}

/** Draws every window as inactive after a click that lands outside of them. */
function useBlurOnOutsideClick() {
  const dispatch = useDispatch()

  useEffect(() => {
    const listeners = new AbortController()
    const handleEvent = ({ target }: Event) => {
      if (target instanceof Element && !target.closest('[data-window]')) {
        dispatch(blurWindows())
      }
    }

    // Capturing runs this first, so a click in the dock can still focus the
    // window it opens.
    for (const type of ['click', 'contextmenu', 'dblclick']) {
      document.addEventListener(type, handleEvent, {
        capture: true,
        signal: listeners.signal,
      })
    }

    return () => listeners.abort()
  }, [dispatch])
}
