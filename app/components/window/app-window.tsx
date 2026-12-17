'use client'

import { getApp, getAppName } from '@/app/components/apps/registry'
import {
  closeWindow,
  focusWindow,
  minimizeWindow,
  selectWindow,
} from '@/app/features/windows'
import { useDispatch, useSelector } from '@/app/store'
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { AppErrorBoundary } from './app-error-boundary'
import { ResizeHandles } from './resize-handles'
import { WindowContext } from './window-context'
import { WindowLayout } from './window-layout'
import { createWindowMotion, type TileArea } from './window-motion'

/** An open window: its frame, controls, dragging, resizing and app content. */
export function AppWindow({ id }: { id: string }) {
  const { content, spec } = getApp(id)
  const dispatch = useDispatch()
  const item = useSelector((state) => selectWindow(state, id))
  const zIndex = useSelector((state) => state.windows.zIndexes[id])
  const isFocused = useSelector((state) => state.windows.focusedId === id)
  const frameRef = useRef<HTMLDivElement>(null)
  const [motion] = useState(() => createWindowMotion(spec))
  const [dragHandles, setDragHandles] = useState<HTMLElement[]>([])
  const [isFullscreen, setIsFullscreen] = useState(false)
  const appName = item ? getAppName(item) : ''
  const status = item?.status

  useLayoutEffect(() => {
    if (frameRef.current) return motion.mount(frameRef.current)
  }, [motion])

  useEffect(() => {
    if (dragHandles.length > 0) return motion.attachDragHandles(dragHandles)
  }, [dragHandles, motion])

  useEffect(() => {
    if (status === 'open') motion.restore()
  }, [motion, status])

  const addDragHandle = useCallback((element: HTMLElement | null) => {
    if (!element) return

    setDragHandles((handles) => [...handles, element])
    return () =>
      setDragHandles((handles) => handles.filter((other) => other !== element))
  }, [])

  const canFillScreen = Boolean(spec.minSize)
  const chrome = useMemo(
    () => ({
      id,
      appName,
      isFocused,
      isFullscreen,
      close: () => motion.close(() => dispatch(closeWindow(id))),
      minimize: () => motion.minimize(() => dispatch(minimizeWindow(id))),
      toggleFullscreen: canFillScreen
        ? () => {
            if (isFullscreen) motion.exitFullscreen()
            else motion.enterFullscreen()
            setIsFullscreen(!isFullscreen)
          }
        : undefined,
      tile: (area: TileArea) => {
        if (motion.tile(area)) setIsFullscreen(false)
      },
      addDragHandle,
    }),
    [
      addDragHandle,
      appName,
      canFillScreen,
      dispatch,
      id,
      isFocused,
      isFullscreen,
      motion,
    ]
  )

  return (
    <div
      aria-label={`${appName} window`}
      // The line around it lies over the content, which fills the window.
      className={`bg-background font-apple text-body text-label absolute max-w-full min-w-0 overflow-hidden transition-[box-shadow] duration-200 after:pointer-events-none after:absolute after:inset-0 after:z-40 after:rounded-[inherit] after:inset-ring after:inset-ring-black/12 dark:after:inset-ring-white/16 ${
        isFullscreen ? '' : 'rounded-[26px]'
      } ${
        isFocused
          ? 'shadow-[0_28px_72px_rgb(0_0_0/0.45),0_6px_20px_rgb(0_0_0/0.18)]'
          : 'shadow-[0_10px_32px_rgb(0_0_0/0.3)]'
      } ${status === 'minimize' ? 'hidden' : ''}`}
      onContextMenu={(event) => event.stopPropagation()}
      onMouseDown={() => dispatch(focusWindow(id))}
      data-window
      ref={frameRef}
      style={{ zIndex }}
    >
      {spec.minSize && !isFullscreen && <ResizeHandles motion={motion} />}
      <WindowContext value={chrome}>
        <AppErrorBoundary
          fallback={
            <WindowLayout>
              <p className="m-auto p-6 text-center">
                This app could not be opened. Reload the page to try again.
              </p>
            </WindowLayout>
          }
        >
          <Suspense fallback={null}>{content}</Suspense>
        </AppErrorBoundary>
      </WindowContext>
    </div>
  )
}
