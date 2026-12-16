'use client'

import { openWindow, minimizeWindow } from '@/app/features/windows'
import { useBackLayer } from '@/app/hooks/use-back-layer'
import { useDispatch, useSelector } from '@/app/store'
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { shallowEqual } from 'react-redux'
import { AppFrame } from './app-frame'
import { moveFrame, place, setPose } from './app-motion'
import { AppCards } from './app-cards'
import { getPhoneApp } from './apps'
import { HomeIndicator, type SwipeResult } from './home-indicator'
import { HomeScreen } from './home-screen'
import {
  bringToStage,
  createStage,
  getFrame,
  hasCards,
  playMove,
} from './stage'
import { StatusBar } from './status-bar'

/** How small an app gets while it is dragged up from the bottom edge. */
const MIN_DRAG_SCALE = 0.35

/** The Home Screen, the running apps, and the way from one to the other. */
export function Springboard({
  isInert,
  onOpenControlCenter,
}: {
  /** While the lock screen or Control Center covers it. */
  isInert: boolean
  onOpenControlCenter: () => void
}) {
  const dispatch = useDispatch()
  const homeRef = useRef<HTMLDivElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const foregroundId = useSelector(({ windows: { activeId, items } }) => {
    const item = items.find(({ id }) => id === activeId)
    return item?.status === 'open' ? item.id : null
  })
  const [stage, setStage] = useState(() => createStage(foregroundId))
  const [isDragging, setIsDragging] = useState(false)

  if (stage.id !== foregroundId) setStage(bringToStage(stage, foregroundId))

  const { id, isSwitcherOpen, leavingId, move, returnId } = stage
  const zIndexes = useSelector(({ windows }) => windows.zIndexes)
  const runningIds = useSelector(
    ({ windows }) =>
      windows.items
        .filter(({ status }) => status !== 'close')
        .map((item) => item.id),
    shallowEqual
  )
  // Frames never change places in the page, which would reload Safari's.
  const frameIds = useSelector(
    ({ windows }) =>
      windows.items
        .filter((item) => item.status !== 'close' || item.id === leavingId)
        .map((item) => item.id),
    shallowEqual
  )
  const order = runningIds.toSorted(
    (left, right) => (zIndexes[left] ?? 0) - (zIndexes[right] ?? 0)
  )
  const areCardsVisible = hasCards(stage)
  const isHomeCovered = id !== null && !move && !isDragging && !isSwitcherOpen
  const isOverHome = id === null || areCardsVisible

  const play = useEffectEvent(() => {
    if (!rowRef.current) return

    playMove({
      home: homeRef.current,
      onFinish: () =>
        setStage((current) =>
          current === stage
            ? { ...stage, leavingId: null, move: null }
            : current
        ),
      order,
      row: rowRef.current,
      stage,
    })
  })

  useLayoutEffect(() => {
    if (move) play()
  }, [move, stage])

  const moveFocus = useEffectEvent(() => {
    const frame = getFrame(rowRef.current!, id)
    if (frame && !frame.contains(document.activeElement)) {
      frame.focus({ preventScroll: true })
    }
  })

  // What was pressed on the Home Screen is out of reach in the app.
  useEffect(() => {
    if (id) moveFocus()
  }, [id])

  const openApp = (appId: string) => {
    dispatch(openWindow(appId))
    if (isSwitcherOpen) setStage({ ...createStage(appId), move: 'pick' })
  }

  const goHome = () => {
    if (isSwitcherOpen) setStage({ ...createStage(null), move: 'dismiss' })
    if (id) dispatch(minimizeWindow(id))
  }

  const openSwitcher = () => {
    if (order.length > 0) {
      setStage({
        ...stage,
        isSwitcherOpen: true,
        leavingId: null,
        move: 'gather',
      })
    }
  }

  const goBack = () => {
    if (!isSwitcherOpen && returnId) openApp(returnId)
    else goHome()
  }

  useBackLayer({
    goBack,
    level: 0,
    steps: isSwitcherOpen ? 1 : Number(id !== null) + Number(returnId !== null),
  })

  const dragApp = (x: number, y: number) => {
    const row = rowRef.current
    const frame = row && getFrame(row, id)
    if (!frame) return

    const { clientHeight: height, clientWidth: width } = row
    const lift = Math.max(0, -y)
    const scale = Math.max(MIN_DRAG_SCALE, 1 - (lift / height) * 0.9)
    setPose(
      frame,
      place(
        (width * (1 - scale)) / 2 + x * 0.8,
        height * (1 - scale) - lift * 0.35,
        scale
      )
    )
  }

  const finishSwipe = (result: SwipeResult) => {
    setIsDragging(false)

    if (result === 'switcher') openSwitcher()
    else if (result === 'home') goHome()
    else if (id) {
      const frame = getFrame(rowRef.current!, id)
      if (frame)
        moveFrame(frame, place(0, 0, 1), {
          onFinish: () => setPose(frame, null),
        })
    }
  }

  return (
    <div className="absolute inset-0" inert={isInert}>
      <HomeScreen
        isHidden={isHomeCovered}
        isInert={id !== null || isSwitcherOpen}
        onOpen={openApp}
        ref={homeRef}
      />

      <div
        className={`pointer-events-none absolute inset-0 bg-black/35 backdrop-blur-2xl transition-opacity duration-300 ${
          isSwitcherOpen ? 'opacity-100' : 'opacity-0'
        } ${areCardsVisible ? '' : 'invisible'}`}
      />

      <div
        className={`absolute inset-0 isolate scrollbar-none ${
          isSwitcherOpen
            ? 'touch-pan-x overflow-x-auto overflow-y-hidden overscroll-contain'
            : 'pointer-events-none overflow-hidden'
        }`}
        ref={rowRef}
      >
        {frameIds.map((frameId) => (
          <AppFrame
            id={frameId}
            isForeground={frameId === id && !isSwitcherOpen}
            isVisible={
              frameId === id || frameId === leavingId || areCardsVisible
            }
            key={frameId}
            zIndex={
              frameId === id
                ? 2
                : frameId === leavingId && move !== 'forward'
                  ? 3
                  : 1
            }
          />
        ))}
        {areCardsVisible && (
          <AppCards
            isInteractive={isSwitcherOpen}
            onDismiss={goHome}
            onOpen={openApp}
            order={order}
          />
        )}
      </div>

      <StatusBar
        isLight={isOverHome || getPhoneApp(id).isDark === true}
        onOpenControlCenter={onOpenControlCenter}
        onReturn={goBack}
        returnName={
          returnId && !isSwitcherOpen ? getPhoneApp(returnId).name : undefined
        }
      />
      <HomeIndicator
        isLight={isOverHome || getPhoneApp(id).isDark === true}
        isVisible={id !== null && !isSwitcherOpen}
        onDrag={dragApp}
        onDragStart={() => setIsDragging(true)}
        onPress={goHome}
        onSwipe={finishSwipe}
      />
    </div>
  )
}
