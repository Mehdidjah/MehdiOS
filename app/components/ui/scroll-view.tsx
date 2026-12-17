'use client'

import { type ReactNode, type Ref, useState } from 'react'

/**
 * Content that scrolls up behind the bar that lies over it, and softens on its
 * way there. The bar is as high as `--bar`, and the content fades into the
 * color of the background, or into `--veil-color`.
 */
export function ScrollView({
  children,
  className = '',
  onScroll,
  ref,
}: {
  children: ReactNode
  /** For the box that scrolls. */
  className?: string
  onScroll?: (scrollTop: number) => void
  ref?: Ref<HTMLDivElement>
}) {
  const [isScrolled, setIsScrolled] = useState(false)

  return (
    <div className="relative min-h-0 min-w-0 flex-1">
      <div
        className={`phone:scrollbar-none h-full scroll-pt-(--bar) overflow-y-auto overscroll-contain pt-(--bar) ${className}`}
        onScroll={({ currentTarget: { scrollTop } }) => {
          setIsScrolled(scrollTop > 2)
          onScroll?.(scrollTop)
        }}
        ref={ref}
      >
        {children}
      </div>
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--bar)+16px)] bg-linear-to-b from-[var(--veil-color,var(--background))] from-50% to-transparent mask-linear-[to_bottom,#000_60%,transparent] backdrop-blur-[6px] transition-opacity duration-200 ${
          isScrolled ? '' : 'opacity-0'
        }`}
      />
    </div>
  )
}
