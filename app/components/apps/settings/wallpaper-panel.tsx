import { setWallpaper } from '@/app/features/settings'
import { useDispatch, useSelector } from '@/app/store'
import { settingsIconSrc } from '@/app/utils/icons'
import { IconCheck } from '@tabler/icons-react'
import { useTheme } from 'next-themes'
import Image from 'next/image'
import { SettingsGroup, SettingsPanel } from './parts'
import { isSameWallpaper, wallpapers } from './wallpapers'

export function WallpaperPanel() {
  const dispatch = useDispatch()
  const wallpaper = useSelector((state) => state.settings.wallpaper)
  const { resolvedTheme } = useTheme()

  return (
    <SettingsPanel
      description="Choose a local background image for the portfolio desktop."
      iconSrc={settingsIconSrc.wallpapers}
      title="Wallpaper"
    >
      <SettingsGroup
        className="grid grid-cols-2 gap-3 p-3"
        label="MehdiOS Wallpapers"
      >
        {wallpapers.map(({ dark, light, name }) => {
          const isSelected = isSameWallpaper(wallpaper, { dark, light })

          return (
            <button
              aria-label={`Use ${name} wallpaper`}
              aria-pressed={isSelected}
              className="group min-w-0 text-left"
              key={name}
              onClick={() => dispatch(setWallpaper({ dark, light }))}
              type="button"
            >
              <span
                className={`relative block aspect-video overflow-hidden rounded-[7px] border-2 bg-zinc-200 transition group-hover:-translate-y-px dark:bg-zinc-900 ${
                  isSelected
                    ? 'border-[#007aff] ring-2 ring-[#007aff]/20'
                    : 'border-transparent group-hover:border-black/10 dark:group-hover:border-white/15'
                }`}
              >
                <Image
                  alt=""
                  className="object-cover object-center"
                  fill
                  sizes="150px"
                  src={resolvedTheme === 'dark' ? dark : light}
                />
                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-[#007aff] text-white shadow-md">
                    <IconCheck aria-hidden className="size-3.5" stroke={2.4} />
                  </span>
                )}
              </span>
              <span className="mt-1.5 block truncate text-[11px] font-medium text-zinc-700 dark:text-white/75">
                {name}
              </span>
            </button>
          )
        })}
      </SettingsGroup>
    </SettingsPanel>
  )
}
