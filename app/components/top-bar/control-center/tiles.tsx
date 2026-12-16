'use client'

import { Button, Glass, Slider } from 'glisse'
import type { CSSProperties, ReactNode } from 'react'

export const tileTitleClass =
  'text-[14px] font-semibold tracking-[-0.2px] text-white/90'
export const tileSubtitleClass =
  'truncate text-[12px] tracking-[-0.08px] text-white/60'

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
    <Glass className="col-span-2 col-start-1 rounded-full" interactive>
      <button
        aria-pressed={isActive}
        className="flex size-full items-center gap-2 rounded-full px-[18px] text-left focus-visible:outline-2 focus-visible:outline-(--lg-ring)"
        onClick={onClick}
        type="button"
      >
        <span
          className={`flex size-10 items-center justify-center rounded-full ${
            isActive ? activeClass : 'bg-(--lg-within) text-white/85'
          }`}
        >
          {icon}
        </span>
        <span className="min-w-0">
          <span className={`block ${tileTitleClass}`}>{title}</span>
          <span className={`block ${tileSubtitleClass}`}>{subtitle}</span>
        </span>
      </button>
    </Glass>
  )
}

/** The size of a grid cell, which Glisse has no name for. */
const tileSize = { '--lg-control-size': '74px' } as CSSProperties

/** A round tile with only an icon. */
export function RoundButton({
  icon,
  isActive = false,
  label,
  onClick,
}: {
  icon: ReactNode
  isActive?: boolean
  label: string
  onClick?: () => void
}) {
  return (
    <Button
      aria-label={label}
      aria-pressed={onClick && isActive}
      icon={icon}
      onClick={onClick}
      style={tileSize}
      variant={isActive ? 'filled' : 'glass'}
    />
  )
}

const whiteFill = { '--lg-fill': '#fff' } as CSSProperties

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
    <Glass className="col-span-4 rounded-[28px] px-[20px] pt-[12px]">
      <p className={`leading-5 ${tileTitleClass}`}>{label}</p>
      <div className="flex items-center gap-2.5">
        <span className="text-white/75">{leading}</span>
        <Slider
          aria-label={label}
          onValueChange={onChange}
          style={whiteFill}
          value={value}
        />
        <span className="text-white/75">{trailing}</span>
      </div>
    </Glass>
  )
}
