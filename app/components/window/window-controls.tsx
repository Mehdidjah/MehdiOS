'use client'

import type { MouseEvent } from 'react'
import { TileMenu } from './tile-menu'
import { useWindow } from './window-context'

const controls = {
  close: {
    buttonClass: 'bg-[#ff5f57] hover:bg-[#ff4136]',
    iconClass: 'text-[#820005]',
    paths: ['M1 1L9 9M9 1L1 9'],
    strokeWidth: 2,
  },
  minimize: {
    buttonClass: 'bg-[#febc2e] hover:bg-[#ff9500]',
    iconClass: 'text-[#9a6400]',
    paths: ['M1 5H9'],
    strokeWidth: 2,
  },
  zoom: {
    buttonClass: 'bg-[#28c840] hover:bg-[#1aab29]',
    iconClass: 'text-[#006500]',
    paths: ['M1 1L4 4M1 1V3.5M1 1H3.5', 'M9 9L6 6M9 9V6.5M9 9H6.5'],
    strokeWidth: 1.2,
  },
}

function ControlButton({
  control,
  label,
  onClick,
}: {
  control: keyof typeof controls
  label: string
  onClick?: () => void
}) {
  const { isFocused } = useWindow()
  const { buttonClass, iconClass, paths, strokeWidth } = controls[control]

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    onClick?.()
  }

  return (
    <button
      aria-disabled={!onClick || undefined}
      aria-label={label}
      // Easier to hit than it looks, and gray while another window is in use.
      className={`cursor-custom-pointer! focus-visible:outline-tint relative flex size-3 shrink-0 items-center justify-center rounded-full inset-ring inset-ring-black/10 transition-[background-color] duration-150 before:absolute before:-inset-x-1 before:-inset-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 ${buttonClass} ${
        isFocused
          ? ''
          : 'not-group-hover:bg-[#b4b4b8]! dark:not-group-hover:bg-[#5a5a5f]!'
      }`}
      onClick={handleClick}
      onDoubleClick={(event) => event.stopPropagation()}
      title={label}
      type="button"
    >
      <svg
        aria-hidden
        className={`pointer-events-none size-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-has-focus-visible:opacity-100 ${iconClass}`}
        viewBox="0 0 10 10"
      >
        {paths.map((path) => (
          <path
            d={path}
            fill="none"
            key={path}
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth={strokeWidth}
          />
        ))}
      </svg>
    </button>
  )
}

/** The red, yellow and green buttons of the surrounding window. */
export function WindowControls() {
  const { appName, close, isFullscreen, minimize, toggleFullscreen } =
    useWindow()

  return (
    <div
      aria-label={`${appName} window controls`}
      className="group flex shrink-0 items-center gap-2"
      role="group"
    >
      <ControlButton
        control="close"
        label={`Close ${appName}`}
        onClick={close}
      />
      <ControlButton
        control="minimize"
        label={`Minimize ${appName}`}
        onClick={minimize}
      />
      <div className="group/zoom relative flex size-3 shrink-0">
        <ControlButton
          control="zoom"
          label={`${isFullscreen ? 'Restore' : 'Maximize'} ${appName}`}
          onClick={toggleFullscreen}
        />
        {toggleFullscreen && <TileMenu />}
      </div>
    </div>
  )
}
