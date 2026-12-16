'use client'

import type { MenuPosition } from '@/app/hooks/use-context-menu'
import { type ReactNode, useLayoutEffect, useRef } from 'react'
import { GlassLayer } from './glass-layer'

const SCREEN_MARGIN = 10

/** A menu at the pointer, kept inside the screen. */
export function ContextMenu({
  children,
  label,
  position,
}: {
  children: ReactNode
  label: string
  position: MenuPosition
}) {
  const menuRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const menu = menuRef.current
    if (!menu) return

    const fitOnScreen = (start: number, menuSize: number, screenSize: number) =>
      Math.max(
        SCREEN_MARGIN,
        Math.min(start, screenSize - menuSize - SCREEN_MARGIN)
      )

    menu.style.left = `${fitOnScreen(position.x, menu.offsetWidth, window.innerWidth)}px`
    menu.style.top = `${fitOnScreen(position.y, menu.offsetHeight, window.innerHeight)}px`
  }, [position.x, position.y])

  return (
    <div
      aria-label={label}
      className="animate-menu-in *:animate-fade-in fixed z-[9999] min-w-[220px] rounded-[20px] text-(--lg-foreground)"
      onContextMenu={(event) => {
        event.preventDefault()
        event.stopPropagation()
      }}
      onMouseDown={(event) => event.stopPropagation()}
      ref={menuRef}
      role="menu"
    >
      <GlassLayer variant="regular" />
      <div className="relative p-1.5">{children}</div>
    </div>
  )
}

export function ContextSubmenu({
  align = 'top',
  children,
  label,
  side,
}: {
  align?: 'bottom' | 'top'
  children: ReactNode
  label: string
  side: 'left' | 'right'
}) {
  return (
    <div
      aria-label={label}
      className={`animate-submenu-in *:animate-fade-in absolute z-10 min-w-[170px] rounded-[20px] ${
        align === 'top' ? '-top-1.5' : '-bottom-1.5'
      } ${
        side === 'right'
          ? 'left-full ml-1 [--submenu-offset:-5px]'
          : 'right-full mr-1 [--submenu-offset:5px]'
      }`}
      role="menu"
    >
      <GlassLayer variant="regular" />
      <div className="relative p-1.5">{children}</div>
    </div>
  )
}

export function ContextMenuItem({
  checked = false,
  disabled = false,
  icon,
  label,
  onClick,
  radio = false,
  shortcut,
  submenu = false,
  submenuExpanded = false,
}: {
  checked?: boolean
  disabled?: boolean
  icon?: ReactNode
  label: string
  onClick?: () => void
  radio?: boolean
  shortcut?: string
  submenu?: boolean
  submenuExpanded?: boolean
}) {
  return (
    <button
      aria-checked={radio ? checked : undefined}
      aria-disabled={disabled || undefined}
      aria-expanded={submenu ? submenuExpanded : undefined}
      aria-haspopup={submenu ? 'menu' : undefined}
      className="group flex h-8 w-full items-center gap-3 rounded-[14px] px-3 text-sm transition-colors hover:bg-[#007aff] hover:text-white focus-visible:bg-[#007aff] focus-visible:text-white focus-visible:outline-none disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-inherit"
      disabled={disabled}
      onClick={onClick}
      role={radio ? 'menuitemradio' : 'menuitem'}
      type="button"
    >
      {icon && (
        <span className="flex size-4 shrink-0 items-center justify-center text-(--lg-muted) transition-colors group-hover:text-white group-focus-visible:text-white group-disabled:text-inherit">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate text-left">{label}</span>
      {checked && (
        <svg
          aria-hidden
          className="size-3.5 shrink-0"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path
            d="m3.5 8 3 3 6-7"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      )}
      {shortcut && !checked && (
        <span className="shrink-0 text-xs text-(--lg-muted) transition-colors group-hover:text-white/80 group-focus-visible:text-white/80 group-disabled:text-inherit">
          {shortcut}
        </span>
      )}
      {submenu && (
        <span className="shrink-0 text-[10px] text-(--lg-muted) transition-colors group-hover:text-white/80 group-focus-visible:text-white/80 group-disabled:text-inherit">
          ▶
        </span>
      )}
    </button>
  )
}

export function ContextMenuSeparator() {
  return <div aria-hidden className="mx-3 my-1 h-px bg-(--lg-separator)" />
}
