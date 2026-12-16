'use client'

import { GlassLayer } from '@/app/components/ui/glass-layer'
import { author } from '@/app/data/author'
import { selectItems } from '@/app/features/windows'
import { useSelector } from '@/app/store'
import type { ReactNode, Ref } from 'react'
import { AppIcon } from './app-icon'
import { getPhoneApp } from './apps'
import { ProfileWidget, ProjectWidget } from './widgets'

const dockIds = ['messages', 'chrome', 'contact', 'music']
const gridIds = [
  'projects',
  'inotes',
  'calculator',
  'settings',
  'terminal',
  'typing-master',
]
const links = [
  { id: 'github', name: 'GitHub', href: author.github },
  { id: 'linkedin', name: 'LinkedIn', href: author.linkedin },
]

const itemClass =
  'group flex min-w-0 flex-col items-center gap-1.5 outline-none'

export function HomeScreen({
  isHidden,
  isInert,
  onOpen,
  ref,
}: {
  /** Not drawn while an app covers it. */
  isHidden: boolean
  isInert: boolean
  onOpen: (id: string) => void
  ref: Ref<HTMLDivElement>
}) {
  const items = useSelector(selectItems)
  // Apps can be thrown away on the desktop.
  const isInstalled = (id: string) => items.some((item) => item.id === id)

  return (
    <div
      aria-label="Home Screen"
      className={`absolute inset-0 flex flex-col pt-(--ios-top) pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-white ${
        isHidden ? 'invisible' : ''
      }`}
      data-theme="dark"
      inert={isInert}
      ref={ref}
      role="region"
    >
      <div className="mx-auto flex min-h-0 w-full max-w-[460px] flex-1 scrollbar-none flex-col gap-5 overflow-y-auto overscroll-contain px-[22px] pt-3 pb-4 landscape:max-w-[820px] landscape:flex-row landscape:items-start landscape:gap-6">
        <div className="grid shrink-0 grid-cols-2 gap-[22px] landscape:w-[42%]">
          <ProfileWidget onOpen={() => onOpen('contact')} />
          <ProjectWidget onOpen={() => onOpen('projects')} />
        </div>
        <div className="grid grid-cols-4 gap-x-3 gap-y-5 landscape:flex-1">
          {gridIds.filter(isInstalled).map((id) => (
            <HomeIcon id={id} key={id} onOpen={onOpen} />
          ))}
          {links.map(({ href, id, name }) => (
            <a
              className={itemClass}
              draggable={false}
              href={href}
              key={id}
              rel="noopener noreferrer"
              target="_blank"
            >
              <IconTile id={id} />
              <IconLabel>{name}</IconLabel>
            </a>
          ))}
        </div>
      </div>

      <nav
        aria-label="Dock"
        className="wallpaper-glass relative mx-auto mb-[calc(--spacing(3)+env(safe-area-inset-bottom))] w-[calc(100%-24px)] max-w-[440px] shrink-0 rounded-[34px]"
      >
        <GlassLayer variant="clear" />
        <div className="relative grid grid-cols-4 justify-items-center px-3 py-3.5">
          {dockIds.filter(isInstalled).map((id) => (
            <button
              aria-label={getPhoneApp(id).name}
              className="group outline-none"
              key={id}
              onClick={() => onOpen(id)}
              type="button"
            >
              <IconTile id={id} />
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

function HomeIcon({
  id,
  onOpen,
}: {
  id: string
  onOpen: (id: string) => void
}) {
  return (
    <button className={itemClass} onClick={() => onOpen(id)} type="button">
      <IconTile id={id} />
      <IconLabel>{getPhoneApp(id).name}</IconLabel>
    </button>
  )
}

/** The app grows out of this picture, and shrinks back into it. */
function IconTile({ id }: { id: string }) {
  return (
    <span
      className="block w-[clamp(52px,15.5cqw,64px)] rounded-[23%] outline-offset-3 transition-[filter] duration-150 group-focus-visible:outline-2 group-focus-visible:outline-white group-active:brightness-70"
      data-app-icon={id}
    >
      <AppIcon id={id} />
    </span>
  )
}

function IconLabel({ children }: { children: ReactNode }) {
  return (
    <span className="max-w-[calc(100%+12px)] truncate text-[12px] leading-4 font-medium [text-shadow:0_1px_3px_rgb(0_0_0/0.55)]">
      {children}
    </span>
  )
}
