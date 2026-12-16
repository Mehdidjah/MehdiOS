import { useSyncExternalStore } from 'react'

const MINUTE_MS = 60_000

const subscribe = (onTick: () => void) => {
  const intervalId = setInterval(onTick, 1000)
  return () => clearInterval(intervalId)
}

const getMinute = () => Math.floor(Date.now() / MINUTE_MS)

/** The current minute. Null in prerendered HTML, which has no visitor clock. */
export function useNow() {
  const minute = useSyncExternalStore(subscribe, getMinute, () => null)
  return minute === null ? null : new Date(minute * MINUTE_MS)
}
