'use client'

import { useClickOutside } from '@/app/hooks/use-click-outside'
import dynamic from 'next/dynamic'
import { Fragment, useRef, useState } from 'react'
import { FaApple } from 'react-icons/fa'

const LiquidGlass = dynamic(() => import('liquid-glass-react'), { ssr: false })

/** Menu items, grouped by the lines between them. */
const itemGroups = [
  ['About This Mac'],
  ['System Settings...', 'App Store...'],
  ['Recent Items'],
  ['Force Quit...', 'Sleep', 'Restart...', 'Shut Down...'],
  ['Lock Screen'],
]

const MENU_WIDTH = 224
const MENU_HEIGHT = 376

export function AppleMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useClickOutside(() => setIsOpen(false), menuRef)

  return (
    <div className="relative flex h-full items-center" ref={menuRef}>
      <button
        aria-label="Apple menu"
        className="mac-tahoe-panel-button flex h-[22px] items-center rounded-full px-2.5 text-white/90"
        data-state={isOpen ? 'active' : undefined}
        onClick={() => setIsOpen(!isOpen)}
        type="button"
      >
        <FaApple className="text-[1rem]" />
      </button>
      {isOpen && (
        <div
          className="absolute top-[calc(100%+0.35rem)] left-0 z-1000"
          style={{ width: MENU_WIDTH, height: MENU_HEIGHT }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <LiquidGlass
              aberrationIntensity={1.5}
              blurAmount={0.2}
              cornerRadius={18}
              displacementScale={42}
              elasticity={0}
              mode="prominent"
              overLight
              padding="0px"
              saturation={155}
              style={{ position: 'absolute', top: '50%', left: '50%' }}
            >
              <div style={{ width: MENU_WIDTH, height: MENU_HEIGHT }} />
            </LiquidGlass>
          </div>
          <div className="mac-tahoe-menu-overlay h-full overflow-hidden rounded-2xl p-2 text-white">
            {itemGroups.map((labels, index) => (
              <Fragment key={labels[0]}>
                {index > 0 && (
                  <div className="px-4">
                    <span className="my-1 block h-px w-full bg-(--mac-tahoe-menu-separator)" />
                  </div>
                )}
                {labels.map((label) => (
                  <button
                    className="mac-tahoe-menu-item block w-full rounded-xl px-3 py-2 text-start text-sm font-medium text-white/92"
                    key={label}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
