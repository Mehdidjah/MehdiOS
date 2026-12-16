'use client'

import type { MenuPosition } from '@/app/hooks/use-context-menu'
import { type ReactNode, useLayoutEffect, useRef } from 'react'

const SCREEN_MARGIN = 10

const menuSurfaceClass =
  'border-black/[0.08] bg-[rgba(245,245,247,0.72)] text-gray-900 shadow-[0_10px_30px_rgba(0,0,0,0.06),inset_0_0_0_1px_rgba(255,255,255,0.6)] ring-1 ring-inset ring-white/60 backdrop-blur-[24px] backdrop-saturate-150 dark:border-white/10 dark:bg-[rgba(18,18,18,0.75)] dark:text-white dark:shadow-[0_10px_40px_rgba(0,0,0,0.45),inset_0_0_0_1px_rgba(255,255,255,0.08)] dark:ring-white/[0.08]'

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
      className={`animate-menu-in fixed z-[9999] min-w-[220px] rounded-xl border px-1 py-1.5 ${menuSurfaceClass}`}
      onContextMenu={(event) => {
        event.preventDefault()
        event.stopPropagation()
      }}
      onMouseDown={(event) => event.stopPropagation()}
      ref={menuRef}
      role="menu"
    >
      {children}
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
      className={`animate-submenu-in absolute z-10 min-w-[170px] rounded-xl border px-1 py-1 ${menuSurfaceClass} ${
        align === 'top' ? 'top-0' : 'bottom-0'
      } ${
        side === 'right'
          ? 'left-full ml-1 [--submenu-offset:-5px]'
          : 'right-full mr-1 [--submenu-offset:5px]'
      }`}
      role="menu"
    >
      {children}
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
      className="group flex h-8 w-full items-center gap-3 rounded-lg px-3 text-sm text-gray-900 transition-colors hover:bg-[#007aff] hover:text-white focus-visible:bg-[#007aff] focus-visible:text-white focus-visible:outline-none disabled:cursor-default disabled:text-gray-400 disabled:hover:bg-transparent disabled:hover:text-gray-400 dark:text-white/90 dark:disabled:text-white/30 dark:disabled:hover:text-white/30"
      disabled={disabled}
      onClick={onClick}
      role={radio ? 'menuitemradio' : 'menuitem'}
      type="button"
    >
      {icon && (
        <span className="flex size-4 shrink-0 items-center justify-center text-gray-500 transition-colors group-hover:text-white group-focus-visible:text-white group-disabled:text-gray-300 dark:text-white/60 dark:group-disabled:text-white/25">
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
        <span className="shrink-0 text-xs text-gray-500 transition-colors group-hover:text-white/80 group-focus-visible:text-white/80 dark:text-white/45">
          {shortcut}
        </span>
      )}
      {submenu && (
        <span className="shrink-0 text-[10px] text-gray-400 transition-colors group-hover:text-white/80 group-focus-visible:text-white/80 dark:text-white/45">
          ▶
        </span>
      )}
    </button>
  )
}

export function ContextMenuSeparator() {
  return (
    <div aria-hidden className="mx-2 my-1 h-px bg-black/5 dark:bg-white/10" />
  )
}
