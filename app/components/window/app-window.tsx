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
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { AppErrorBoundary } from './app-error-boundary'
import { ResizeHandles } from './resize-handles'
import { TitledWindow } from './titled-window'
import { WindowContext } from './window-context'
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
  const [dragHandle, setDragHandle] = useState<HTMLElement | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const appName = item ? getAppName(item) : ''
  const status = item?.status

  useLayoutEffect(() => {
    if (frameRef.current) return motion.mount(frameRef.current)
  }, [motion])

  useEffect(() => {
    if (dragHandle) return motion.attachDragHandle(dragHandle)
  }, [dragHandle, motion])

  useEffect(() => {
    if (status === 'open') motion.restore()
  }, [motion, status])

  const canFillScreen = Boolean(spec.fullscreen)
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
      setDragHandle,
    }),
    [appName, canFillScreen, dispatch, id, isFocused, isFullscreen, motion]
  )

  return (
    <div
      aria-label={`${appName} window`}
      className={`absolute max-w-full min-w-0 overflow-hidden ${spec.surfaceClass({ isFocused, isFullscreen })} ${
        status === 'minimize' ? 'hidden' : ''
      }`}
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
            <TitledWindow>
              <p className="p-4 text-center">
                This app could not be opened. Reload the page to try again.
              </p>
            </TitledWindow>
          }
        >
          <Suspense fallback={null}>
            {spec.hasTitleBar ? (
              <TitledWindow>{content}</TitledWindow>
            ) : (
              content
            )}
          </Suspense>
        </AppErrorBoundary>
      </WindowContext>
    </div>
  )
}
