import type { ReactNode } from 'react'

/** A title above an app that takes care of its own scrolling. */
export function TitledScreen({
  children,
  title,
}: {
  children: ReactNode
  title: string
}) {
  return (
    <div className="absolute inset-0 flex flex-col pt-(--ios-top) pr-[env(safe-area-inset-right)] pb-(--ios-bottom) pl-[env(safe-area-inset-left)]">
      <h1 className="flex h-11 shrink-0 items-center justify-center text-[17px] font-semibold">
        {title}
      </h1>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}
