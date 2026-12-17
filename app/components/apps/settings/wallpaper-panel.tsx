import { setWallpaper } from '@/app/features/settings'
import { useDispatch, useSelector } from '@/app/store'
import { useTheme } from 'next-themes'
import Image from 'next/image'
import { Choice } from './choice'
import { isSameWallpaper, wallpapers } from './wallpapers'

export function WallpaperPanel() {
  const dispatch = useDispatch()
  const { resolvedTheme } = useTheme()
  const wallpaper = useSelector((state) => state.settings.wallpaper)

  return (
    <div className="phone:gap-3 phone:landscape:grid-cols-6 grid grid-cols-3 gap-4">
      {wallpapers.map(({ dark, light, name }) => {
        const isSelected = isSameWallpaper(wallpaper, { dark, light })

        return (
          <button
            aria-label={`Use ${name} wallpaper`}
            aria-pressed={isSelected}
            className="group phone:gap-2 phone:text-caption text-subhead flex min-w-0 flex-col items-center gap-1.5 outline-none"
            key={name}
            onClick={() => dispatch(setWallpaper({ dark, light }))}
            type="button"
          >
            <span
              className={`phone:aspect-[9/17] phone:rounded-[20px] bg-pressed relative block aspect-[16/10] w-full overflow-hidden rounded-[12px] outline-offset-2 transition-[filter] duration-150 group-active:brightness-75 ${
                isSelected
                  ? 'outline-3 outline-(--lg-fill)'
                  : 'group-focus-visible:outline-secondary group-focus-visible:outline-3'
              }`}
            >
              <Image
                alt=""
                className="object-cover"
                draggable={false}
                fill
                sizes="170px"
                src={resolvedTheme === 'dark' ? dark : light}
              />
              {isSelected && (
                <span className="phone:inset-x-0 phone:bottom-2.5 absolute right-2 bottom-2 flex justify-center">
                  <Choice isSelected />
                </span>
              )}
            </span>
            <span className="max-w-full truncate">{name}</span>
          </button>
        )
      })}
    </div>
  )
}
