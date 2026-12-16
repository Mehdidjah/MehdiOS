'use client'

import { GlassLayer } from '@/app/components/ui/glass-layer'
import { useClickOutside } from '@/app/hooks/use-click-outside'
import { Fragment, useRef, useState } from 'react'
import { FaApple } from 'react-icons/fa'

/** Menu items, grouped by the lines between them. */
const itemGroups = [
  ['About This Mac'],
  ['System Settings...', 'App Store...'],
  ['Recent Items'],
  ['Force Quit...', 'Sleep', 'Restart...', 'Shut Down...'],
  ['Lock Screen'],
]

export function AppleMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useClickOutside(() => setIsOpen(false), menuRef)

  return (
    <div className="relative flex h-full items-center" ref={menuRef}>
      <button
        aria-label="Apple menu"
        className="top-bar-button flex h-[22px] items-center rounded-full px-2.5 text-white/90"
        data-state={isOpen ? 'active' : undefined}
        onClick={() => setIsOpen(!isOpen)}
        type="button"
      >
        <FaApple className="text-[1rem]" />
      </button>
      {isOpen && (
        <div className="animate-menu-in *:animate-fade-in absolute top-[calc(100%+0.35rem)] left-0 z-1000 w-56 origin-top-left rounded-[20px]">
          <GlassLayer variant="regular" />
          <div className="relative p-1.5 text-(--lg-foreground)">
            {itemGroups.map((labels, index) => (
              <Fragment key={labels[0]}>
                {index > 0 && (
                  <span className="mx-3 my-1 block h-px bg-(--lg-separator)" />
                )}
                {labels.map((label) => (
                  <button
                    className="block h-8 w-full rounded-[14px] px-3 text-start text-sm font-medium transition-colors hover:bg-(--lg-highlight) focus-visible:bg-(--lg-highlight) focus-visible:outline-none active:bg-(--lg-selection)"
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
