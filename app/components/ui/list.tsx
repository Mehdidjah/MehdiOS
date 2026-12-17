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
    <section aria-label={header} className="phone:mb-7 mb-5">
      {header && (
        <h2 className="phone:px-4 phone:pb-2 text-body text-secondary px-3.5 pb-1.5 font-semibold">
          {header}
        </h2>
      )}
      <div className="phone:rounded-[26px] bg-cell overflow-hidden rounded-[14px]">
        {children}
      </div>
      {footer && (
        <p className="phone:px-4 phone:pt-2 text-caption text-secondary px-3.5 pt-1.5 text-pretty">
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
  const className = `phone:gap-3 phone:pl-4 group flex w-full items-center gap-2.5 pl-3.5 text-left outline-none transition-[background-color] duration-150 ${
    isPressable
      ? 'active:bg-pressed focus-visible:bg-pressed active:duration-0'
      : ''
  }`
  const content = (
    <>
      {leading && <span className="shrink-0 py-2">{leading}</span>}
      <span className="phone:min-h-[52px] phone:gap-2 phone:pr-4 border-separator flex min-h-10 min-w-0 flex-1 items-center gap-3 border-b py-2 pr-3.5 group-last:border-transparent">
        <span className="min-w-0 flex-1">
          <span className={`text-body block truncate ${labelClass}`}>
            {label}
          </span>
          {detail && (
            <span className="text-subhead text-secondary block truncate">
              {detail}
            </span>
          )}
        </span>
        {trailing ??
          (isPressable && (
            <IconChevronRight
              aria-hidden
              className="phone:size-[18px] text-tertiary size-3.5 shrink-0"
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
    <span className="text-body text-secondary max-w-[60%] truncate">
      {children}
    </span>
  )
}
