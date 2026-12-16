const NEW_ICON_STYLE_BASE_PATH = '/assets/new%20icon%20style'
const MACWEB_ICON_BASE_PATH = '/assets/macweb-icons'
const MACX_ICON_BASE_PATH = '/assets/macx-icons'

export const macwebAppIconSrc = {
  finder: {
    dark: `${MACWEB_ICON_BASE_PATH}/Finder_Dark.png`,
    light: `${MACWEB_ICON_BASE_PATH}/finder.webp`,
  },
  settings: {
    dark: `${MACWEB_ICON_BASE_PATH}/Settings_Dark.png`,
    light: `${MACWEB_ICON_BASE_PATH}/settings.webp`,
  },
} as const

export const macwebSettingsSectionIconSrc = {
  general: macwebAppIconSrc.settings.light,
  appearance: `${MACWEB_ICON_BASE_PATH}/settings-sections/appearance.webp`,
  wallpaper: `${MACWEB_ICON_BASE_PATH}/settings-sections/wallpapers.webp`,
} as const

export const macxAppIconSrc = {
  music: `${MACX_ICON_BASE_PATH}/Music.png`,
} as const

export const newIconSrc = {
  calculator: `${NEW_ICON_STYLE_BASE_PATH}/calculator.webp`,
  contact: `${NEW_ICON_STYLE_BASE_PATH}/contacts.webp`,
  finder: macwebAppIconSrc.finder.light,
  folder: `${NEW_ICON_STYLE_BASE_PATH}/folder.webp`,
  messages: `${NEW_ICON_STYLE_BASE_PATH}/messages.webp`,
  music: macxAppIconSrc.music,
  notes: `${NEW_ICON_STYLE_BASE_PATH}/notes.webp`,
  safari: `${NEW_ICON_STYLE_BASE_PATH}/safari.webp`,
  settings: macwebAppIconSrc.settings.light,
  terminal: `${NEW_ICON_STYLE_BASE_PATH}/terminal.webp`,
  trash: `${NEW_ICON_STYLE_BASE_PATH}/trash.webp`,
} as const
