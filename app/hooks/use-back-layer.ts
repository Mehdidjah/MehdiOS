import { useEffect, useEffectEvent } from 'react'

interface BackLayer {
  /** How many times this layer can go back. */
  steps: number
  /** Higher layers go back first. */
  level: number
  goBack: (isInstant: boolean) => void
}

const STATE_KEY = 'phoneDepth'

const layers = new Set<BackLayer>()

/** How many entries the phone has added to the browser's history up to here. */
let depth = 0
let isSyncQueued = false

const readDepth = (state: unknown) => {
  const value = (state as Record<string, unknown> | null)?.[STATE_KEY]
  return typeof value === 'number' ? value : 0
}

const countSteps = () =>
  [...layers].reduce((total, { steps }) => total + steps, 0)

/**
 * Adds an entry for every step that has none yet. Steps that end without the
 * Back button leave theirs behind: taking entries out would also undo what the
 * pages in Safari added. The next step uses them up.
 */
const syncHistory = () => {
  isSyncQueued = false
  while (depth < countSteps()) {
    depth += 1
    window.history.pushState({ [STATE_KEY]: depth }, '')
  }
}

const queueSync = () => {
  if (isSyncQueued) return
  isSyncQueued = true
  // One sync for all the layers that change together.
  queueMicrotask(syncHistory)
}

const handlePopState = (event: PopStateEvent) => {
  const nextDepth = readDepth(event.state)
  const isBack = nextDepth < depth
  depth = nextDepth
  if (!isBack) return

  const topLayer = [...layers]
    .filter(({ steps }) => steps > 0)
    .sort((left, right) => right.level - left.level)
    .at(0)

  if (topLayer) {
    // Safari already showed the page sliding away when it was swiped back.
    topLayer.goBack(event.hasUAVisualTransition === true)
    queueSync()
  } else {
    // Only leftover entries separate the Home Screen from the previous site.
    window.history.go(-depth - 1)
  }
}

const addLayer = (layer: BackLayer) => {
  if (layers.size === 0) {
    depth = readDepth(window.history.state)
    window.addEventListener('popstate', handlePopState)
  }
  layers.add(layer)
  queueSync()

  return () => {
    layers.delete(layer)
    if (layers.size === 0) {
      window.removeEventListener('popstate', handlePopState)
    }
  }
}

/**
 * Lets the browser's Back button, and the swipe from the edge of the screen,
 * undo something on the phone. `steps` is how many times it can be undone now.
 */
export function useBackLayer({ goBack, level, steps }: BackLayer) {
  const handleBack = useEffectEvent(goBack)

  useEffect(
    () =>
      addLayer({
        level,
        steps,
        goBack: (isInstant) => handleBack(isInstant),
      }),
    [level, steps]
  )
}
