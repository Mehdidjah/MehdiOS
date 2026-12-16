import { useSyncExternalStore } from 'react'

/** Phones held upright, and phones on their side. Tablets get the desktop. */
const PHONE_QUERY =
  '(max-width: 767px), (max-width: 959px) and (max-height: 479px)'

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(PHONE_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export const isPhone = () => window.matchMedia(PHONE_QUERY).matches

/** Whether to show the iPhone version. Always false in prerendered HTML. */
export const useIsPhone = () =>
  useSyncExternalStore(subscribe, isPhone, () => false)
