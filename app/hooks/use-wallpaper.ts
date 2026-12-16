import { useSelector } from '@/app/store'
import { useTheme } from 'next-themes'

/** The chosen wallpaper in the version that matches the current theme. */
export function useWallpaper() {
  const wallpaper = useSelector((state) => state.settings.wallpaper)
  const { resolvedTheme } = useTheme()

  return resolvedTheme === 'dark' ? wallpaper.dark : wallpaper.light
}
