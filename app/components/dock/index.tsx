'use client'

import { getApp } from '@/app/components/apps/registry'
import { GlassLayer } from '@/app/components/ui/glass-layer'
import { author } from '@/app/data/author'
import { minimizeWindow, openWindow, selectItems } from '@/app/features/windows'
import type { Folder } from '@/app/features/windows/folders'
import { useDispatch, useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import { IconBrandGithub } from '@tabler/icons-react'
import { useRef } from 'react'
import { DockIcon, DockLink } from './dock-item'
import { useDockMagnification } from './use-dock-magnification'

/** The apps at the bottom of the screen, growing under the pointer. */
export function Dock() {
  const dockRef = useRef<HTMLDivElement>(null)
  const dispatch = useDispatch()
  const items = useSelector(selectItems)

  // Without its Projects folder, Finder opens the Trash.
  const finderFolder =
    items.find(({ id }) => id === 'projects') ??
    items.find(({ id }) => id === 'trash')
  const taskbarApps = items.filter(({ placement }) => placement === 'taskbar')
  const openDesktopApps = items.filter(
    ({ id, placement, status }) =>
      placement === 'desktop' && status !== 'close' && id !== finderFolder?.id
  )

  useDockMagnification(dockRef)

  const open = ({ id }: Folder) => dispatch(openWindow(id))
  const toggle = (folder: Folder) => {
    if (folder.status === 'open') dispatch(minimizeWindow(folder.id))
    else open(folder)
  }

  return (
    <div
      className="wallpaper-glass pointer-events-none fixed inset-x-0 bottom-[18px] z-40 flex justify-center sm:bottom-6"
      data-theme="dark"
    >
      <div className="pointer-events-auto relative h-[78px] rounded-[23px]">
        <GlassLayer variant="clear" />
        <div
          className="relative flex h-full items-end justify-center gap-[3px] px-[7px] py-[10px]"
          ref={dockRef}
        >
          <DockIcon
            id="finder"
            isOpen={
              finderFolder !== undefined && finderFolder.status !== 'close'
            }
            name="Finder"
            onClick={() => finderFolder && toggle(finderFolder)}
            src={iconSrc.finder}
          />
          {taskbarApps.map((folder) => (
            <DockIcon
              id={folder.id}
              isOpen={folder.status !== 'close'}
              key={folder.id}
              name={folder.name}
              onClick={() => toggle(folder)}
              src={getApp(folder.id).icon}
            />
          ))}
          {openDesktopApps.map((folder) => (
            <DockIcon
              id={folder.id}
              isOpen
              key={folder.id}
              name={folder.name}
              onClick={() => {
                if (folder.status === 'minimize') open(folder)
              }}
              src={getApp(folder.id).icon}
            />
          ))}
          <DockLink href={author.github} name="Github">
            <IconBrandGithub className="size-8 text-white/95" stroke={1.4} />
          </DockLink>
        </div>
      </div>
    </div>
  )
}
