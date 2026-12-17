import type { ReactNode } from 'react'

/** What a list or a window shows while there is nothing in it. */
export function EmptyState({
  children,
  icon,
  text,
  title,
}: {
  /** A button that does something about it. */
  children?: ReactNode
  icon: ReactNode
  text?: string
  title: string
}) {
  return (
    <div className="phone:min-h-0 phone:pt-[18cqh] text-secondary flex min-h-full flex-col items-center justify-center px-6 pb-(--bar) text-center text-balance">
      <span
        aria-hidden
        className="phone:[&_svg]:size-14 [&_svg]:size-11 [&_svg]:stroke-[1.4]"
      >
        {icon}
      </span>
      <p className="text-title text-label pt-3 font-bold">{title}</p>
      {text && <p className="text-body pt-1">{text}</p>}
      {children && <div className="pt-4">{children}</div>}
    </div>
  )
}
