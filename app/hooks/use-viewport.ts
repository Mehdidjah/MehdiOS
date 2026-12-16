import { useSyncExternalStore } from 'react'

const subscribe = (onResize: () => void) => {
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)
}

const getServerSize = () => 0

/** The size of the browser window in pixels. */
export function useViewport() {
  return {
    width: useSyncExternalStore(
      subscribe,
      () => window.innerWidth,
      getServerSize
    ),
    height: useSyncExternalStore(
      subscribe,
      () => window.innerHeight,
      getServerSize
    ),
  }
}
