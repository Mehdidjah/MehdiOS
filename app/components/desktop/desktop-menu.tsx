'use client'

import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextSubmenu,
} from '@/app/components/ui/context-menu'
import { setDesktopSort, setDesktopView } from '@/app/features/settings'
import { addFolder, openWindow } from '@/app/features/windows'
import type { MenuPosition } from '@/app/hooks/use-context-menu'
import { useDispatch, useSelector } from '@/app/store'
import { nanoid } from '@reduxjs/toolkit'
import { IconDeviceMobile } from '@tabler/icons-react'
import { type ReactNode, useState } from 'react'
import { MenuIcon, type MenuIconName } from './menu-icons'

/** Space the menu and a submenu next to it need on the right. */
const WIDTH_WITH_SUBMENU = 220 + 170 + 14

const toggleFullscreen = () => {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.body.requestFullscreen?.()
}

/** The menu shown by a right-click on the desktop. */
export function DesktopMenu({ position }: { position: MenuPosition }) {
  const dispatch = useDispatch()
  const { sort, view } = useSelector((state) => state.settings.desktop)
  const submenuSide =
    position.x + WIDTH_WITH_SUBMENU <= window.innerWidth ? 'right' : 'left'

  const createFolder = () => {
    dispatch(
      addFolder({
        id: nanoid(),
        name: 'Untitled',
        status: 'close',
        placement: 'desktop',
        type: 'folder',
      })
    )
  }

  return (
    <ContextMenu label="Desktop context menu" position={position}>
      <ContextMenuItem
        icon={<MenuIcon name="folder" />}
        label="New Folder"
        onClick={createFolder}
        shortcut="⇧⌘N"
      />

      <ContextMenuSeparator />

      <ContextMenuItem
        disabled
        icon={<MenuIcon name="info" />}
        label="Get Info"
        shortcut="⌘I"
      />
      <ContextMenuItem
        disabled
        icon={<IconDeviceMobile aria-hidden className="size-4" stroke={1.8} />}
        label="Import From iPhone"
        submenu
      />

      <ContextMenuSeparator />

      <ContextMenuItem
        icon={<MenuIcon name="wallpaper" />}
        label="Change Wallpaper..."
        onClick={() => dispatch(openWindow('settings'))}
      />
      <ContextMenuItem
        icon={<MenuIcon name="fullscreen" />}
        label={
          document.fullscreenElement ? 'Exit Fullscreen' : 'Request Fullscreen'
        }
        onClick={toggleFullscreen}
        shortcut="F11"
      />
      <ItemWithSubmenu icon="sort" label="Sort By">
        <ContextSubmenu label="Sort desktop by" side={submenuSide}>
          <ContextMenuItem
            checked={sort === 'name'}
            label="Name"
            onClick={() => dispatch(setDesktopSort('name'))}
            radio
          />
          <ContextMenuItem
            checked={sort === 'date'}
            label="Date Created"
            onClick={() => dispatch(setDesktopSort('date'))}
            radio
          />
        </ContextSubmenu>
      </ItemWithSubmenu>

      <ContextMenuItem
        disabled
        icon={<MenuIcon name="cleanup" />}
        label="Clean Up"
      />
      <ContextMenuItem
        disabled
        icon={<MenuIcon name="sort" />}
        label="Clean Up By"
        submenu
      />

      <ContextMenuSeparator />

      <ItemWithSubmenu icon="view" label="Show View Options">
        <ContextSubmenu
          align="bottom"
          label="Desktop view options"
          side={submenuSide}
        >
          <ContextMenuItem
            checked={view === 'vertical'}
            label="Vertical"
            onClick={() => dispatch(setDesktopView('vertical'))}
            radio
          />
          <ContextMenuItem
            checked={view === 'horizontal'}
            label="Horizontal"
            onClick={() => dispatch(setDesktopView('horizontal'))}
            radio
          />
        </ContextSubmenu>
      </ItemWithSubmenu>
    </ContextMenu>
  )
}

/** A menu item that shows its children, a submenu, while pointed at. */
function ItemWithSubmenu({
  children,
  icon,
  label,
}: {
  children: ReactNode
  icon: MenuIconName
  label: string
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <ContextMenuItem
        icon={<MenuIcon name={icon} />}
        label={label}
        onClick={() => setIsExpanded(true)}
        submenu
        submenuExpanded={isExpanded}
      />
      {isExpanded && children}
    </div>
  )
}
