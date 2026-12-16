import { Glass } from 'glisse'
import Image from 'next/image'
import type { ReactNode } from 'react'

/** The size comes from `useDockMagnification`, which sets `--dock-item-size`. */
const itemClass =
  'dock-button group relative flex size-(--dock-item-size) shrink-0 flex-col items-center justify-center rounded-[20px] [--dock-item-size:57.6px]'

const defaultImageClass = 'object-contain p-[4px] sm:p-[5px]'

/** Padding that evens out icon files drawn with different margins. */
const imageClasses: Record<string, string> = {
  finder: 'object-contain p-[5px] sm:p-[6px]',
  settings: 'object-contain p-[5px] sm:p-[6px]',
  music: 'object-cover',
  'typing-master': 'object-cover p-[6px]',
}

function ItemContent({
  children,
  name,
}: {
  children: ReactNode
  name: string
}) {
  return (
    <>
      <span className="relative z-10 flex size-full items-center justify-center">
        {children}
      </span>
      <Glass
        className="absolute! -top-10 left-1/2 hidden -translate-x-1/2 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap text-white group-hover:block"
        variant="regular"
      >
        {name}
      </Glass>
    </>
  )
}

export function DockIcon({
  id,
  isOpen,
  name,
  onClick,
  src,
}: {
  id: string
  isOpen: boolean
  name: string
  onClick: () => void
  src: string
}) {
  return (
    <button className={itemClass} onClick={onClick} type="button">
      <ItemContent name={name}>
        <Image
          alt={name}
          className={imageClasses[id] ?? defaultImageClass}
          draggable={false}
          fill
          loading="eager"
          sizes="57.6px"
          src={src}
        />
      </ItemContent>
      {isOpen && (
        <span className="absolute -bottom-[4px] left-1/2 z-10 size-[4px] -translate-x-1/2 rounded-full bg-white/85" />
      )}
    </button>
  )
}

export function DockLink({
  children,
  href,
  name,
}: {
  children: ReactNode
  href: string
  name: string
}) {
  return (
    <a
      className={itemClass}
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      <ItemContent name={name}>{children}</ItemContent>
    </a>
  )
}
