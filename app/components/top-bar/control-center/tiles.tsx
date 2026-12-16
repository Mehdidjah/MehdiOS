'use client'

import { type PointerEvent, type ReactNode, useRef } from 'react'

// The glass of every tile is drawn by LiquidGlassStudio, behind the panel.
// `glass-tile` in globals.css only adds a hairline highlight.

export const tileTitleClass =
  'text-[14px] font-semibold tracking-[-0.2px] text-white/90'
export const tileSubtitleClass =
  'truncate text-[12px] tracking-[-0.08px] text-white/35'

/** A wide tile that switches a setting on and off. */
export function ToggleTile({
  activeClass = 'bg-white text-[#007aff]',
  icon,
  isActive,
  onClick,
  subtitle,
  title,
}: {
  /** Colors of the icon while the setting is on. */
  activeClass?: string
  icon: ReactNode
  isActive: boolean
  onClick: () => void
  subtitle: string
  title: string
}) {
  return (
    <button
      aria-pressed={isActive}
      className="glass-tile col-span-2 col-start-1 flex items-center gap-2 rounded-full px-[18px] text-left"
      data-liquid-glass
      onClick={onClick}
      type="button"
    >
      <span
        className={`flex size-10 items-center justify-center rounded-full ${
          isActive
            ? activeClass
            : 'bg-[rgba(255,255,255,0.01)] text-white/85 [box-shadow:inset_1px_1px_4px_0_rgba(0,0,0,0.14),inset_-1px_-1px_6px_0_rgba(255,255,255,0.16)]'
        }`}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className={`block ${tileTitleClass}`}>{title}</span>
        <span className={`block ${tileSubtitleClass}`}>{subtitle}</span>
      </span>
    </button>
  )
}

/** A round tile with only an icon. */
export function RoundButton({
  children,
  isActive = false,
  label,
  onClick,
}: {
  children: ReactNode
  isActive?: boolean
  label: string
  onClick?: () => void
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={onClick && isActive}
      className={`glass-tile flex items-center justify-center rounded-full text-white/85 transition hover:bg-white/[0.06] ${
        isActive ? 'bg-white/[0.08] brightness-110' : ''
      }`}
      data-liquid-glass
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}

/** A full-width tile with a slider from 0 to 100. */
export function SliderTile({
  label,
  leading,
  onChange,
  trailing,
  value,
}: {
  label: string
  leading: ReactNode
  onChange: (value: number) => void
  trailing: ReactNode
  value: number
}) {
  return (
    <div
      className="glass-tile col-span-4 rounded-[28px] px-[20px] py-[14px]"
      data-liquid-glass
    >
      <p className={tileTitleClass}>{label}</p>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-white/75">{leading}</span>
        <SliderTrack onChange={onChange} value={value} />
        <span className="text-white/55">{trailing}</span>
      </div>
    </div>
  )
}

function SliderTrack({
  onChange,
  value,
}: {
  onChange: (value: number) => void
  value: number
}) {
  const trackRef = useRef<HTMLDivElement>(null)

  const updateValue = (event: PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current?.getBoundingClientRect()
    if (!track) return

    const percentage = ((event.clientX - track.left) / track.width) * 100
    onChange(Math.round(Math.max(0, Math.min(100, percentage))))
  }

  return (
    <div
      className="relative h-[10px] flex-1 cursor-pointer overflow-hidden rounded-full bg-[rgba(255,255,255,0.06)]"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        updateValue(event)
      }}
      onPointerMove={(event) => {
        if (event.buttons === 1) updateValue(event)
      }}
      ref={trackRef}
    >
      <div
        className="absolute top-0 left-[-1px] h-[10px] rounded-full bg-white transition-[width] duration-75"
        style={{ width: `calc(${value}% + 1px)` }}
      />
    </div>
  )
}
