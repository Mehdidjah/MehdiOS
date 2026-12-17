'use client'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from 'glisse'
import type { ReactNode } from 'react'
import { WindowDragArea } from './window-drag-area'
import { SidebarSearch, type WindowSearch } from './window-search'

/** The glass panel beside the content of a window. It holds sections of rows. */
export function WindowSidebar({
  children,
  label,
  search,
}: {
  children: ReactNode
  label: string
  /** A search field that stays above the rows. */
  search?: WindowSearch
}) {
  return (
    <Sidebar aria-label={label}>
      <WindowDragArea className="h-11 shrink-0">
        <SidebarTrigger />
      </WindowDragArea>
      {search && (
        <SidebarHeader className="pt-0!">
          <SidebarSearch {...search} />
        </SidebarHeader>
      )}
      <SidebarContent className="pt-0!">{children}</SidebarContent>
    </Sidebar>
  )
}

export function SidebarSection({
  children,
  title,
}: {
  children: ReactNode
  title?: string
}) {
  return (
    <SidebarGroup>
      {title && <SidebarGroupLabel>{title}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>{children}</SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

/** A place to go to, or a link out of the app when it has an `href`. */
export function SidebarRow({
  count,
  detail,
  href,
  icon,
  isActive,
  label,
  onSelect,
}: {
  /** How many things there are in that place. */
  count?: number
  /** A second line, which makes the row taller. */
  detail?: string
  href?: string
  icon?: ReactNode
  isActive?: boolean
  label: ReactNode
  onSelect?: () => void
}) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        onClick={onSelect}
        render={
          href ? (
            <a
              draggable={false}
              href={href}
              rel="noopener noreferrer"
              target="_blank"
            />
          ) : undefined
        }
        size={detail ? 'lg' : 'default'}
      >
        {icon}
        <span>
          {label}
          {detail && (
            <span className="text-caption text-secondary block truncate pt-0.5 font-normal">
              {detail}
            </span>
          )}
        </span>
      </SidebarMenuButton>
      {count !== undefined && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
    </SidebarMenuItem>
  )
}

/** Takes the place of the rows when a search finds none. */
export function SidebarMessage({ children }: { children: ReactNode }) {
  return <p className="text-secondary px-2 pt-6 text-center">{children}</p>
}
