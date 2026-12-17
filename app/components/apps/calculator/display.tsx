import { useEffect, useRef } from 'react'

/** What was calculated, over the number that is being typed. */
export function Display({
  expression,
  history,
}: {
  expression: string
  history: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const isLong = expression.length > 7

  // Long numbers scroll, and keep the digit typed last in sight.
  useEffect(() => {
    const display = ref.current
    if (display) display.scrollLeft = display.scrollWidth
  }, [expression])

  return (
    <div className="text-right select-text">
      <p className="phone:h-8 text-headline text-secondary h-5 truncate tabular-nums">
        {history}
      </p>
      <div
        aria-label="Result"
        className={`phone:font-light scrollbar-none overflow-x-auto leading-[1.15] whitespace-nowrap tabular-nums ${
          isLong
            ? 'phone:text-[48px] text-[28px]'
            : 'phone:text-[80px] text-[40px]'
        }`}
        ref={ref}
        role="status"
      >
        {expression || 0}
      </div>
    </div>
  )
}
