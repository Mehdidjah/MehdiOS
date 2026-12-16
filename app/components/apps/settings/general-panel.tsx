import { author } from '@/app/data/author'
import { useSelector } from '@/app/store'
import { settingsIconSrc } from '@/app/utils/icons'
import { useTheme } from 'next-themes'
import { SettingsGroup, SettingsPanel, SettingsRow } from './parts'
import { isSameWallpaper, wallpapers } from './wallpapers'

export function GeneralPanel() {
  const wallpaper = useSelector((state) => state.settings.wallpaper)
  const { resolvedTheme, theme } = useTheme()
  const themeLabels: Record<string, string> = {
    dark: 'Dark',
    light: 'Light',
    system: `Automatic (${resolvedTheme})`,
  }
  const wallpaperName = wallpapers.find((option) =>
    isSameWallpaper(option, wallpaper)
  )?.name

  return (
    <SettingsPanel
      description="Manage the portfolio desktop, appearance, and active background."
      iconSrc={settingsIconSrc.general}
      title="General"
    >
      <SettingsGroup label="MehdiOS">
        <SettingsRow label="Profile">{author.name}</SettingsRow>
        <SettingsRow
          description="Projects, applications, and content remain unchanged."
          label="Portfolio"
        >
          Ready
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup label="Personalization">
        <SettingsRow label="Appearance">
          {themeLabels[theme ?? 'system']}
        </SettingsRow>
        <SettingsRow label="Wallpaper">{wallpaperName}</SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  )
}
