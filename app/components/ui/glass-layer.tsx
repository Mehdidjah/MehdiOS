'use client'

import { Glass, type GlassProps } from 'glisse'

/**
 * The glass of a panel, laid behind its content. Glass cannot look through
 * other glass, so menus and tooltips that open from a panel have to sit next to
 * its glass, not inside it. The panel has to be positioned and rounded.
 */
export function GlassLayer({ className = '', ...props }: GlassProps) {
  return (
    <Glass
      aria-hidden
      className={`pointer-events-none absolute! inset-0 rounded-[inherit] ${className}`}
      {...props}
    />
  )
}
