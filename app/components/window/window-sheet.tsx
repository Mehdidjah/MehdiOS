import { GlassLayer } from '@/app/components/ui/glass-layer'
import { IconX } from '@tabler/icons-react'
import { Button } from 'glisse'
import { type ReactNode, useEffect, useId, useRef } from 'react'

/**
 * A glass panel over a window, for something that has to be finished first. Put
 * it next to the `WindowLayout`. The window can still be moved and closed.
 */
export function WindowSheet({
  children,
  onClose,
  title,
}: {
  children: ReactNode
  onClose: () => void
  title: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useEffect(() => {
    ref.current
      ?.querySelector<HTMLElement>('input, textarea')
      ?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/25 p-4 pt-(--bar)">
      <div
        aria-labelledby={titleId}
        className="relative flex max-h-full w-[400px] flex-col rounded-[26px] text-(--lg-foreground)"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose()
        }}
        ref={ref}
        role="dialog"
      >
        <GlassLayer variant="regular" />
        <div className="relative flex shrink-0 items-center justify-between p-3 pl-5">
          <h2 className="text-headline font-bold" id={titleId}>
            {title}
          </h2>
          <Button
            aria-label={`Close ${title}`}
            icon={<IconX aria-hidden stroke={2} />}
            onClick={onClose}
            size="sm"
          />
        </div>
        <div className="relative min-h-0 scrollbar-none overflow-y-auto overscroll-contain px-4 pb-4">
          {children}
        </div>
      </div>
    </div>
  )
}
