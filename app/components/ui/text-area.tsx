'use client'

import { Glass } from 'glisse'
import type { ComponentProps } from 'react'

/**
 * Glisse has no text area, so this one borrows the glass of its `Input`. It
 * grows with the text.
 */
export function TextArea({
  className = '',
  ...props
}: ComponentProps<'textarea'>) {
  return (
    <Glass
      className={`lg-input h-auto! max-w-none! rounded-[18px]! py-2! has-focus-visible:outline-2 has-focus-visible:outline-(--lg-ring) ${className}`}
    >
      <textarea
        className="text-body field-sizing-content max-h-32 w-full resize-none bg-transparent text-inherit outline-none placeholder:text-(--lg-placeholder)"
        {...props}
      />
    </Glass>
  )
}
