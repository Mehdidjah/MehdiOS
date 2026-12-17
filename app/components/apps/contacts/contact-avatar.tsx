import { author } from '@/app/data/author'
import Image from 'next/image'
import type { Contact } from './contact'

/** The author's photo, or the initials of a contact the visitor added. */
export function ContactAvatar({
  className,
  contact: { firstName, isPrimary, lastName },
  sizes,
}: {
  /** Sets its size, and that of the initials. */
  className: string
  contact: Contact
  /** How wide the photo is. */
  sizes: string
}) {
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#d8ebff] to-[#9cc5f3] font-semibold text-[#174b7d] ${className}`}
    >
      {isPrimary ? (
        <Image
          alt=""
          className="object-cover"
          draggable={false}
          fill
          sizes={sizes}
          src={author.photo}
        />
      ) : (
        `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
      )}
    </span>
  )
}
