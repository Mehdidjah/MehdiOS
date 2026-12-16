import { author } from '@/app/data/author'
import Image from 'next/image'

export function Avatar({
  className = '',
  size,
}: {
  className?: string
  size: number
}) {
  return (
    <span
      className={`relative shrink-0 overflow-hidden rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        alt={author.name}
        className="object-cover"
        fill
        sizes={`${size}px`}
        src={author.photo}
      />
    </span>
  )
}
