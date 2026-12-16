import type { ReactNode } from 'react'

/** What a list shows while there is nothing in it. */
export function EmptyState({
  icon,
  text,
  title,
}: {
  icon: ReactNode
  text?: string
  title: string
}) {
  return (
    <div className="flex flex-col items-center px-6 pt-[18cqh] text-center text-(--ios-secondary)">
      <span aria-hidden className="[&_svg]:size-14">
        {icon}
      </span>
      <p className="pt-3 text-[22px] font-bold text-(--ios-label)">{title}</p>
      {text && <p className="pt-1 text-[17px]">{text}</p>}
    </div>
  )
}
