import type { Wallpaper } from '@/app/features/settings'
import anime1 from '@/public/assets/background/anime1.webp'
import anime2 from '@/public/assets/background/anime2.webp'
import anime3 from '@/public/assets/background/anime3.webp'
import anime4 from '@/public/assets/background/anime4.webp'
import anime5 from '@/public/assets/background/anime5.webp'
import anime6 from '@/public/assets/background/anime6.webp'
import anime7 from '@/public/assets/background/anime7.webp'
import macosTahoe from '@/public/assets/background/macos-tahoe.jpg'
import venturaDark from '@/public/assets/background/ventura-dark.jpg'
import venturaLight from '@/public/assets/background/ventura-light.jpg'

const animeImages = [anime1, anime2, anime3, anime4, anime5, anime6, anime7]

export const wallpapers: (Wallpaper & { name: string })[] = [
  { name: 'macOS Tahoe', dark: macosTahoe, light: macosTahoe },
  ...animeImages.map((image, index) => ({
    name: `Anime ${index + 1}`,
    dark: image,
    light: image,
  })),
  { name: 'Ventura', dark: venturaDark, light: venturaLight },
]

export const isSameWallpaper = (a: Wallpaper, b: Wallpaper) =>
  a.dark.src === b.dark.src && a.light.src === b.light.src
