'use client'

import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { author } from '@/app/data/author'
import { settingsIconSrc } from '@/app/utils/icons'
import { IconSearch } from '@tabler/icons-react'
import Image from 'next/image'
import { type KeyboardEvent, useRef, useState } from 'react'
import { AppearancePanel } from './appearance-panel'
import { GeneralPanel } from './general-panel'
import { WallpaperPanel } from './wallpaper-panel'

const sections = [
  {
    id: 'general',
    label: 'General',
    iconSrc: settingsIconSrc.general,
    panel: <GeneralPanel />,
  },
  {
    id: 'appearance',
    label: 'Appearance',
    iconSrc: settingsIconSrc.appearance,
    panel: <AppearancePanel />,
  },
  {
    id: 'wallpapers',
    label: 'Wallpaper',
    iconSrc: settingsIconSrc.wallpapers,
    panel: <WallpaperPanel />,
  },
]

/** How far a key moves the selection in the list of sections. */
const keySteps: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
}

export function Settings() {
  const tabListRef = useRef<HTMLDivElement>(null)
  const [activeSection, setActiveSection] = useState(sections[0])
  const [query, setQuery] = useState('')
  const visibleSections = sections.filter(({ label }) =>
    label.toLowerCase().includes(query.trim().toLowerCase())
  )
  // The active section can be filtered out, but one tab has to stay focusable.
  const focusableSection = visibleSections.includes(activeSection)
    ? activeSection
    : visibleSections[0]

  const handleTabKeyDown = (event: KeyboardEvent, index: number) => {
    const count = visibleSections.length
    let nextIndex: number

    if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = count - 1
    else if (event.key in keySteps) {
      nextIndex = (index + keySteps[event.key] + count) % count
    } else return

    event.preventDefault()
    setActiveSection(visibleSections[nextIndex])
    tabListRef.current
      ?.querySelectorAll<HTMLElement>('[role="tab"]')
      [nextIndex].focus()
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-[92px_minmax(0,1fr)] overflow-hidden bg-white/95 text-zinc-900 md:grid-cols-[220px_minmax(0,1fr)] dark:bg-[#141416] dark:text-white">
      <aside className="flex min-h-0 flex-col overflow-hidden border-r border-black/7 bg-[rgba(238,238,243,0.72)] dark:border-white/7 dark:bg-[rgba(40,40,42,0.67)]">
        <WindowDragArea className="flex h-[46px] shrink-0 items-center px-2 md:px-3.5">
          <WindowControls />
        </WindowDragArea>

        <label className="relative mx-2.5 mb-2 hidden shrink-0 md:block">
          <IconSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2 size-[13px] -translate-y-1/2 text-black/35 dark:text-white/35"
            stroke={2.2}
          />
          <input
            aria-label="Search settings"
            className="h-[25px] w-full rounded-[5px] border border-black/10 bg-white/75 pr-2 pl-[26px] text-[12px] outline-hidden transition placeholder:text-black/35 focus:border-black/15 focus:bg-white/90 dark:border-white/8 dark:bg-[rgba(40,40,42,0.5)] dark:text-white/92 dark:placeholder:text-white/32 dark:focus:border-white/14 dark:focus:bg-white/10"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            type="search"
            value={query}
          />
        </label>

        <button
          aria-label={`Open General settings for ${author.name}`}
          className="mx-1.5 mb-1 flex shrink-0 items-center justify-center gap-2.5 rounded-[7px] px-1.5 py-2 text-left transition hover:bg-black/5 md:justify-start md:px-2.5 dark:hover:bg-white/6"
          onClick={() => setActiveSection(sections[0])}
          type="button"
        >
          <Image
            alt=""
            className="size-7 shrink-0 rounded-full object-cover"
            height={28}
            src={author.photo}
            width={28}
          />
          <span className="hidden min-w-0 md:block">
            <span className="block truncate text-[12px] font-medium">
              {author.name}
            </span>
            <span className="mt-px block truncate text-[10.5px] text-black/50 dark:text-white/52">
              Portfolio Settings
            </span>
          </span>
        </button>

        <div className="mx-3 my-1 h-px shrink-0 bg-black/7 dark:bg-white/7" />

        <div
          aria-label="Settings sections"
          aria-orientation="vertical"
          className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-1.5 pt-0.5 pb-3"
          ref={tabListRef}
          role="tablist"
        >
          {visibleSections.map((section, index) => {
            const isSelected = section === activeSection

            return (
              <button
                aria-controls={`settings-panel-${section.id}`}
                aria-label={section.label}
                aria-selected={isSelected}
                className={`my-px flex h-[30px] w-full items-center justify-center gap-2 rounded-md px-1.5 text-[12.5px] transition md:justify-start md:px-2.5 ${
                  isSelected
                    ? 'bg-[#007aff] font-medium text-white'
                    : 'text-zinc-700 hover:bg-black/5 dark:text-white/92 dark:hover:bg-white/[0.055]'
                }`}
                id={`settings-section-${section.id}`}
                key={section.id}
                onClick={() => setActiveSection(section)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                role="tab"
                tabIndex={section === focusableSection ? 0 : -1}
                type="button"
              >
                <Image
                  alt=""
                  className="size-5 shrink-0 object-contain"
                  height={20}
                  src={section.iconSrc}
                  width={20}
                />
                <span className="hidden truncate md:block">
                  {section.label}
                </span>
              </button>
            )
          })}

          {visibleSections.length === 0 && (
            <p className="px-2 py-4 text-center text-[11px] text-black/40 dark:text-white/40">
              No settings found
            </p>
          )}
        </div>
      </aside>

      <main className="min-h-0 [scrollbar-width:thin] overflow-y-auto bg-[rgba(246,246,248,0.99)] dark:bg-[rgba(20,20,22,0.99)]">
        <div
          aria-labelledby={`settings-section-${activeSection.id}`}
          className="animate-section-in"
          id={`settings-panel-${activeSection.id}`}
          key={activeSection.id}
          role="tabpanel"
        >
          {activeSection.panel}
        </div>
      </main>
    </div>
  )
}
