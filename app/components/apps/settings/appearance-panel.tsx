import { useWallpaper } from '@/app/hooks/use-wallpaper'
import { settingsIconSrc } from '@/app/utils/icons'
import { useTheme } from 'next-themes'
import Image from 'next/image'
import { SettingsGroup, SettingsPanel, SettingsRow } from './parts'

const themes = [
  {
    id: 'light',
    label: 'Light',
    previewClass: 'border-black/10 bg-[#f2f2f4]',
  },
  { id: 'dark', label: 'Dark', previewClass: 'border-white/10 bg-[#1c1c1e]' },
  {
    id: 'system',
    label: 'Auto',
    previewClass:
      'border-black/10 bg-gradient-to-r from-[#f2f2f4] from-50% to-[#1c1c1e] to-50% dark:border-white/10',
  },
]

export function AppearancePanel() {
  const { resolvedTheme, setTheme, theme = 'system' } = useTheme()

  return (
    <SettingsPanel
      description="Customize MehdiOS visual style and desktop preview."
      iconSrc={settingsIconSrc.appearance}
      title="Appearance"
    >
      <SettingsGroup
        className="grid grid-cols-3 gap-2 p-2"
        label="Appearance Mode"
      >
        {themes.map(({ id, label, previewClass }) => (
          <button
            aria-pressed={theme === id}
            className={`rounded-[7px] border p-1.5 text-center transition ${
              theme === id
                ? 'border-[#007aff] bg-[#007aff]/12 ring-1 ring-[#007aff]/25'
                : 'border-black/7 hover:bg-black/4 dark:border-white/7 dark:hover:bg-white/5'
            }`}
            key={id}
            onClick={() => setTheme(id)}
            type="button"
          >
            <span
              className={`mx-auto block aspect-[4/3] overflow-hidden rounded-[5px] border ${previewClass}`}
            >
              <span className="mt-1.5 ml-1.5 block h-1 w-[65%] rounded-full bg-[#007aff]/80" />
              <span className="mt-1 ml-1.5 block h-1 w-[45%] rounded-full bg-zinc-400/60" />
            </span>
            <span className="mt-1.5 block text-[11px] font-medium text-zinc-700 dark:text-white/75">
              {label}
            </span>
          </button>
        ))}
      </SettingsGroup>

      <SettingsGroup label="Desktop">
        <SettingsRow
          description={`Preview using the active ${resolvedTheme} theme.`}
          label="Current Wallpaper"
        >
          <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-md border border-black/10 bg-zinc-200 dark:border-white/10 dark:bg-zinc-900">
            <Image
              alt="Current MehdiOS wallpaper"
              className="object-cover object-center"
              fill
              sizes="96px"
              src={useWallpaper()}
            />
          </div>
        </SettingsRow>
      </SettingsGroup>
    </SettingsPanel>
  )
}
