'use client'

import { getAppName } from '@/app/components/apps/registry'
import { GlassLayer } from '@/app/components/ui/glass-layer'
import { selectActiveWindow } from '@/app/features/windows'
import { useMusicSync } from '@/app/hooks/use-music-sync'
import { useSelector } from '@/app/store'
import { AppleMenu } from './apple-menu'
import { Clock } from './clock'
import { ControlCenter } from './control-center'
import { Weather } from './weather'

/** Below this the screen would be too dark to find the slider again. */
const MIN_BRIGHTNESS = 35

/** Menus with the width from which the bar has room for them. */
const menus = [
  { label: 'File', visibleClass: 'sm:flex' },
  { label: 'Edit', visibleClass: 'sm:flex' },
  { label: 'View', visibleClass: 'md:flex' },
  { label: 'Go', visibleClass: 'md:flex' },
  { label: 'Window', visibleClass: 'lg:flex' },
  { label: 'Help', visibleClass: 'lg:flex' },
]

const menuButtonClass =
  'top-bar-button h-[22px] items-center rounded-full px-2 text-[13px] whitespace-nowrap text-white/95 sm:px-2.5'

export function TopBar() {
  const activeWindow = useSelector(selectActiveWindow)

  useMusicSync()

  return (
    <>
      <div
        className="sticky top-0 z-[3000] flex h-7 items-center justify-between px-2 text-xs font-medium text-white sm:px-4 sm:text-sm"
        data-theme="dark"
      >
        {/* Without a lit rim, which would frame the bar. */}
        <GlassLayer
          className="wallpaper-glass [--lg-rim-shine:0]!"
          variant="regular"
        />
        <div className="relative flex h-full min-w-0 items-center gap-0.5 sm:gap-1">
          <AppleMenu />
          <button
            className={`flex font-semibold ${menuButtonClass}`}
            type="button"
          >
            {activeWindow ? getAppName(activeWindow) : 'Finder'}
          </button>
          {menus.map(({ label, visibleClass }) => (
            <button
              className={`hidden font-medium ${visibleClass} ${menuButtonClass}`}
              key={label}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative flex h-full items-center gap-1.5">
          <ControlCenter />
          <div className="px-1.5 text-[12px]">
            <Weather />
          </div>
          <div className="px-1.5 text-[12px]">
            <Clock />
          </div>
        </div>
      </div>
      <BrightnessOverlay />
    </>
  )
}

/** Darkens the whole screen without filtering, and so repainting, the page. */
function BrightnessOverlay() {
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
