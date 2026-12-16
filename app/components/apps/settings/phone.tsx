'use client'

import { List, Row, RowValue } from '@/app/components/phone/ui/list'
import { NavStack } from '@/app/components/phone/ui/nav-stack'
import { Screen } from '@/app/components/phone/ui/screen'
import { author } from '@/app/data/author'
import { projects } from '@/app/data/projects'
import { setBrightness, setWallpaper } from '@/app/features/settings'
import { openWindow } from '@/app/features/windows'
import { useDispatch, useSelector } from '@/app/store'
import { settingsIconSrc } from '@/app/utils/icons'
import { IconCheck, IconSun, IconSunFilled } from '@tabler/icons-react'
import { Slider } from 'glisse'
import { useTheme } from 'next-themes'
import Image from 'next/image'
import { type ReactNode, useState } from 'react'
import { isSameWallpaper, wallpapers } from './wallpapers'

const pages = {
  general: { title: 'General', content: <General /> },
  appearance: { title: 'Display & Brightness', content: <Appearance /> },
  wallpapers: { title: 'Wallpaper', content: <Wallpapers /> },
}

type PageId = keyof typeof pages

export function PhoneSettings() {
  const dispatch = useDispatch()
  const [openId, setOpenId] = useState<PageId | null>(null)

  const pageRow = (id: PageId) => (
    <Row
      key={id}
      label={pages[id].title}
      leading={
        <Image
          alt=""
          className="size-[30px] object-contain"
          draggable={false}
          height={30}
          src={settingsIconSrc[id]}
          width={30}
        />
      }
      onPress={() => setOpenId(id)}
    />
  )

  return (
    <NavStack
      onBack={() => setOpenId(null)}
      pages={[
        {
          key: 'settings',
          content: (
            <Screen titlePlace="large" title="Settings">
              <List>
                <Row
                  detail={author.role}
                  label={author.name}
                  labelClass="text-[20px] font-semibold"
                  leading={
                    <Image
                      alt=""
                      className="size-[60px] rounded-full object-cover"
                      draggable={false}
                      height={60}
                      src={author.photo}
                      width={60}
                    />
                  }
                  onPress={() => dispatch(openWindow('contact'))}
                />
              </List>
              <List>{pageRow('general')}</List>
              <List>
                {pageRow('appearance')}
                {pageRow('wallpapers')}
              </List>
            </Screen>
          ),
        },
        ...(openId
          ? [
              {
                key: openId,
                content: (
                  <Screen title={pages[openId].title}>
                    <div className="pt-2">{pages[openId].content}</div>
                  </Screen>
                ),
              },
            ]
          : []),
      ]}
    />
  )
}

const useWallpaperName = () => {
  const wallpaper = useSelector((state) => state.settings.wallpaper)
  return wallpapers.find((option) => isSameWallpaper(option, wallpaper))?.name
}

const themes = [
  { id: 'light', label: 'Light', previewClass: 'bg-[#f2f2f7]' },
  { id: 'dark', label: 'Dark', previewClass: 'bg-[#1c1c1e]' },
  {
    id: 'system',
    label: 'Automatic',
    previewClass:
      'bg-gradient-to-r from-[#f2f2f7] from-50% to-[#1c1c1e] to-50%',
  },
]

function General() {
  const { theme } = useTheme()
  const wallpaperName = useWallpaperName()

  return (
    <List footer="MehdiOS is a portfolio that looks like macOS on a computer and like iOS on a phone.">
      <Row label="Name" trailing={<RowValue>MehdiOS</RowValue>} />
      <Row label="Made by" trailing={<RowValue>{author.name}</RowValue>} />
      <Row label="Projects" trailing={<RowValue>{projects.length}</RowValue>} />
      <Row
        label="Appearance"
        trailing={
          <RowValue>
            {themes.find(({ id }) => id === theme)?.label ?? 'Automatic'}
          </RowValue>
        }
      />
      <Row label="Wallpaper" trailing={<RowValue>{wallpaperName}</RowValue>} />
    </List>
  )
}

/** The circle with a check mark that shows which option is chosen. */
function Choice({ isSelected }: { isSelected: boolean }) {
  return (
    <span
      className={`flex size-6 items-center justify-center rounded-full ${
        isSelected
          ? 'bg-(--ios-tint) text-white dark:text-black'
          : 'border-2 border-(--ios-tertiary)'
      }`}
    >
      {isSelected && <IconCheck aria-hidden className="size-4" stroke={3} />}
    </span>
  )
}

function Appearance() {
  const dispatch = useDispatch()
  const { setTheme, theme = 'system' } = useTheme()
  const brightness = useSelector((state) => state.settings.brightness)

  return (
    <>
      <List header="Appearance">
        <div className="grid grid-cols-3 gap-2 px-3 py-4">
          {themes.map(({ id, label, previewClass }) => (
            <button
              aria-pressed={theme === id}
              className="flex flex-col items-center gap-2 rounded-[18px] py-2 text-[15px] focus-visible:outline-2 focus-visible:outline-(--ios-tint) active:opacity-60"
              key={id}
              onClick={() => setTheme(id)}
              type="button"
            >
              <span
                className={`flex aspect-[9/17] w-[58px] flex-col gap-1.5 rounded-[14px] px-2 pt-4 ring-1 ring-(--ios-separator) ${previewClass}`}
              >
                <span className="h-1.5 w-[70%] rounded-full bg-[#007aff]" />
                <span className="h-1.5 w-full rounded-full bg-zinc-400/60" />
                <span className="h-1.5 w-[85%] rounded-full bg-zinc-400/60" />
              </span>
              {label}
              <Choice isSelected={theme === id} />
            </button>
          ))}
        </div>
      </List>
      <List header="Brightness">
        <div className="flex min-h-[56px] items-center gap-3 px-4 text-(--ios-secondary)">
          <IconSun aria-hidden className="size-5 shrink-0" />
          <Slider
            aria-label="Brightness"
            onValueChange={(value) => dispatch(setBrightness(value))}
            value={brightness}
          />
          <IconSunFilled aria-hidden className="size-6 shrink-0" />
        </div>
      </List>
    </>
  )
}

function Wallpapers() {
  const dispatch = useDispatch()
  const { resolvedTheme } = useTheme()
  const wallpaper = useSelector((state) => state.settings.wallpaper)

  return (
    <div className="grid grid-cols-3 gap-3 landscape:grid-cols-6">
      {wallpapers.map(({ dark, light, name }) => {
        const isSelected = isSameWallpaper(wallpaper, { dark, light })

        return (
          <button
            aria-label={`Use ${name} wallpaper`}
            aria-pressed={isSelected}
            className="group flex min-w-0 flex-col items-center gap-2 text-[13px] outline-none"
            key={name}
            onClick={() => dispatch(setWallpaper({ dark, light }))}
            type="button"
          >
            <WallpaperPreview isSelected={isSelected}>
              <Image
                alt=""
                className="object-cover"
                draggable={false}
                fill
                sizes="130px"
                src={resolvedTheme === 'dark' ? dark : light}
              />
            </WallpaperPreview>
            <span className="max-w-full truncate">{name}</span>
          </button>
        )
      })}
    </div>
  )
}

function WallpaperPreview({
  children,
  isSelected,
}: {
  children: ReactNode
  isSelected: boolean
}) {
  return (
    <span
      className={`relative block aspect-[9/17] w-full overflow-hidden rounded-[20px] bg-(--ios-pressed) outline-offset-2 transition-[filter] duration-150 group-active:brightness-75 ${
        isSelected
          ? 'outline-3 outline-(--ios-tint)'
          : 'group-focus-visible:outline-3 group-focus-visible:outline-(--ios-secondary)'
      }`}
    >
      {children}
      {isSelected && (
        <span className="absolute inset-x-0 bottom-2.5 flex justify-center">
          <Choice isSelected />
        </span>
      )}
    </span>
  )
}
