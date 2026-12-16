import { type RefObject, useEffect, useEffectEvent } from 'react'

const EVENTS = ['click', 'contextmenu', 'dblclick'] as const

/** Runs `onClickOutside` for every click that lands outside of `ref`. */
export function useClickOutside(
  onClickOutside: () => void,
  ref: RefObject<HTMLElement | null>
) {
  const handleEvent = useEffectEvent((event: MouseEvent) => {
    if (ref.current && !ref.current.contains(event.target as Node)) {
      onClickOutside()
    }
  })

  useEffect(() => {
    const listeners = new AbortController()
    for (const type of EVENTS) {
      document.addEventListener(type, (event) => handleEvent(event), {
        signal: listeners.signal,
      })
    }

    return () => listeners.abort()
  }, [])
}
