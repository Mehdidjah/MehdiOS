import Image from 'next/image'
import type { ReactNode } from 'react'

/** One section of Settings: a large icon with a heading, then its groups. */
export function SettingsPanel({
  children,
  description,
  iconSrc,
  title,
}: {
  children: ReactNode
  description: string
  iconSrc: string
  title: string
}) {
  return (
    <section
      aria-label={title}
      className="mx-auto w-full max-w-[580px] px-5 pt-7 pb-10 sm:px-7"
    >
      <header className="mb-7 text-center">
        <Image
          alt=""
          className="mx-auto mb-3.5 size-[72px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.22)]"
          height={72}
          src={iconSrc}
          width={72}
        />
        <h2 className="text-[28px] font-bold tracking-[-0.02em] text-zinc-900 dark:text-white/92">
          {title}
        </h2>
        <p className="mx-auto mt-2 max-w-[420px] text-[13.5px] leading-5 text-zinc-500 dark:text-white/52">
          {description}
        </p>
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

/** A labelled box around related settings. */
export function SettingsGroup({
  children,
  className = '',
  label,
}: {
  children: ReactNode
  className?: string
  label: string
}) {
  return (
    <section className="space-y-1">
      <h3 className="px-3 text-[10.5px] font-semibold tracking-[0.04em] text-black/35 uppercase dark:text-white/32">
        {label}
      </h3>
      <div
        className={`overflow-hidden rounded-lg border border-black/7 bg-white/75 dark:border-white/7 dark:bg-white/[0.055] ${className}`}
      >
        {children}
      </div>
    </section>
  )
}

/** A setting with its value, or with any control, on the right. */
export function SettingsRow({
  children,
  description,
  label,
}: {
  children: ReactNode
  description?: string
  label: string
}) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-3 border-b border-black/7 px-3.5 py-2.5 last:border-b-0 dark:border-white/7">
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] text-zinc-900 dark:text-white/92">
          {label}
        </p>
        {description && (
          <p className="mt-0.5 text-[11px] leading-[1.35] text-zinc-500 dark:text-white/52">
            {description}
          </p>
        )}
      </div>
      {typeof children === 'string' ? (
        <span className="max-w-[45%] truncate text-right text-[12px] text-zinc-500 dark:text-white/52">
          {children}
        </span>
      ) : (
        children
      )}
    </div>
  )
}
