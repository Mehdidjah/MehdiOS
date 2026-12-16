'use client'

import { Glass } from 'glisse'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'

/** Glisse has no text area, so this one borrows the glass of its `Input`. */
const fieldGlass = {
  '--lg-glass': 'var(--lg-field-glass)',
  '--lg-saturate': 'var(--lg-field-saturate)',
  '--lg-gain': 'var(--lg-field-gain)',
  '--lg-rim-shine': 'var(--lg-field-shine)',
  '--lg-rim-lit': 'along',
} as CSSProperties

export function TextArea({
  className = '',
  trailing,
  ...props
}: ComponentProps<'textarea'> & { trailing?: ReactNode }) {
  return (
    <Glass
      className={`flex items-center rounded-2xl px-3.5 py-1.5 text-(--lg-foreground) has-focus-visible:outline-2 has-focus-visible:outline-(--lg-ring) ${className}`}
      style={fieldGlass}
    >
      <textarea
        className="w-full resize-none bg-transparent text-[13px] leading-[18px] text-inherit outline-none placeholder:text-(--lg-placeholder)"
        {...props}
      />
      {trailing}
    </Glass>
  )
}
