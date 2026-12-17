import { settingsIconSrc } from '@/app/utils/icons'
import Image from 'next/image'
import { AppearancePanel } from './appearance-panel'
import { GeneralPanel } from './general-panel'
import { WallpaperPanel } from './wallpaper-panel'

/** The pages of Settings, on the desktop and on the phone. */
export const sections = [
  {
    iconSrc: settingsIconSrc.general,
    panel: <GeneralPanel />,
    title: 'General',
  },
  {
    iconSrc: settingsIconSrc.appearance,
    panel: <AppearancePanel />,
    title: 'Appearance',
  },
  {
    iconSrc: settingsIconSrc.wallpapers,
    panel: <WallpaperPanel />,
    title: 'Wallpaper',
  },
]

export type Section = (typeof sections)[number]

export function SectionIcon({ section }: { section: Section }) {
  return (
    <Image
      alt=""
      className="phone:size-[30px] size-5 object-contain"
      draggable={false}
      height={30}
      src={section.iconSrc}
      width={30}
    />
  )
}
