import { IconChevronRight } from '@tabler/icons-react'
import type { ReactNode } from 'react'

/** Rows in a rounded box, with small print above and below it. */
export function List({
  children,
  footer,
  header,
}: {
  children: ReactNode
  footer?: string
  header?: string
}) {
  return (
    <section aria-label={header} className="mb-7">
      {header && (
        <h2 className="px-4 pb-2 text-[17px] leading-[22px] font-semibold text-(--ios-secondary)">
          {header}
        </h2>
      )}
      <div className="overflow-hidden rounded-[26px] bg-(--ios-cell)">
        {children}
      </div>
      {footer && (
        <p className="px-4 pt-2 text-[13px] leading-[18px] text-(--ios-secondary)">
          {footer}
        </p>
      )}
    </section>
  )
}

interface RowProps {
  /** Smaller text under the label. */
  detail?: ReactNode
  /** A link that opens in a new tab, or in the mail app. */
  href?: string
  isCurrent?: boolean
  label: ReactNode
  labelClass?: string
  leading?: ReactNode
  onPress?: () => void
  /** Replaces the arrow of a row that can be pressed. */
  trailing?: ReactNode
}

/**
 * One line of a list. With `onPress` or `href` the whole line can be pressed.
 */
export function Row({
  detail,
  href,
  isCurrent,
  label,
  labelClass = '',
  leading,
  onPress,
  trailing,
}: RowProps) {
  const isPressable = Boolean(onPress ?? href)
  const className = `group flex w-full items-center gap-3 pl-4 text-left outline-none transition-[background-color] duration-150 ${
    isPressable
      ? 'active:bg-(--ios-pressed) focus-visible:bg-(--ios-pressed) active:duration-0'
      : ''
  }`
  const content = (
    <>
      {leading && <span className="shrink-0">{leading}</span>}
      <span className="flex min-h-[52px] min-w-0 flex-1 items-center gap-2 border-b border-(--ios-separator) py-2 pr-4 group-last:border-transparent">
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[17px] ${labelClass}`}>
            {label}
          </span>
          {detail && (
            <span className="block truncate text-[15px] leading-5 text-(--ios-secondary)">
              {detail}
            </span>
          )}
        </span>
        {trailing ??
          (isPressable && (
            <IconChevronRight
              aria-hidden
              className="size-[18px] shrink-0 text-(--ios-tertiary)"
              stroke={2.4}
            />
          ))}
      </span>
    </>
  )

  if (href) {
    const isWebLink = href.startsWith('http')

    return (
      <a
        className={className}
        draggable={false}
        href={href}
        rel={isWebLink ? 'noopener noreferrer' : undefined}
        target={isWebLink ? '_blank' : undefined}
      >
        {content}
      </a>
    )
  }
  if (!onPress) return <div className={className}>{content}</div>

  return (
    <button
      aria-current={isCurrent}
      className={className}
      onClick={onPress}
      type="button"
    >
      {content}
    </button>
  )
}

/** The value of a setting, at the end of its row. */
export function RowValue({ children }: { children: ReactNode }) {
  return (
    <span className="max-w-[60%] truncate text-[17px] text-(--ios-secondary)">
      {children}
    </span>
  )
}
