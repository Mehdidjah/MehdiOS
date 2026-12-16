import typingMaster from '@/public/assets/icons/typing-master.png'

const NEW_STYLE_PATH = '/assets/new%20icon%20style'
const MACWEB_PATH = '/assets/macweb-icons'
const MACX_PATH = '/assets/macx-icons'

export const iconSrc = {
  calculator: `${NEW_STYLE_PATH}/calculator.webp`,
  contacts: `${NEW_STYLE_PATH}/contacts.webp`,
  finder: `${MACWEB_PATH}/finder.webp`,
  finderFolder: `${MACX_PATH}/FinderFolder.png`,
  folder: `${NEW_STYLE_PATH}/folder.webp`,
  messages: `${NEW_STYLE_PATH}/messages.webp`,
  music: `${MACX_PATH}/Music.png`,
  notes: `${NEW_STYLE_PATH}/notes.webp`,
  safari: `${NEW_STYLE_PATH}/safari.webp`,
  settings: `${MACWEB_PATH}/settings.webp`,
  terminal: `${NEW_STYLE_PATH}/terminal.webp`,
  trash: `${NEW_STYLE_PATH}/trash.webp`,
  typingMaster: typingMaster.src,
} as const

export const settingsIconSrc = {
  general: iconSrc.settings,
  appearance: `${MACWEB_PATH}/settings-sections/appearance.webp`,
  wallpapers: `${MACWEB_PATH}/settings-sections/wallpapers.webp`,
} as const
