'use client'

import { useSelector } from '@/app/store'

/** Below this the screen would be too dark to find the slider again. */
const MIN_BRIGHTNESS = 35

/** Darkens the whole screen without filtering, and so repainting, the page. */
export function BrightnessOverlay() {
  const brightness = useSelector((state) => state.settings.brightness)
  if (brightness >= 100) return null

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[10000] bg-black"
      data-brightness
      style={{ opacity: 1 - Math.max(MIN_BRIGHTNESS, brightness) / 100 }}
    />
  )
}
