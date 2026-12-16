import { author } from '@/app/data/author'
import Image, { type StaticImageData } from 'next/image'
import { type Contact, getFullName } from './contact'

/** The author's photo, or the initials of a contact the visitor added. */
export function ContactAvatar({
  className,
  contact,
  photo = author.photo,
  size,
}: {
  className: string
  contact: Contact
  photo?: StaticImageData
  size: number
}) {
  const { firstName, isPrimary, lastName } = contact
  const style = { width: size, height: size }

  if (isPrimary) {
    return (
      <span
        className={`relative block shrink-0 overflow-hidden rounded-full bg-[#d9efff] ${className}`}
        style={style}
      >
        <Image
          alt={getFullName(contact)}
          className="object-cover"
          fill
          sizes={`${size}px`}
          src={photo}
        />
      </span>
    )
  }

  return (
    <span
      aria-label={getFullName(contact)}
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d8ebff] to-[#9cc5f3] font-semibold text-[#174b7d] ${className}`}
      role="img"
      style={style}
    >
      {`${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()}
    </span>
  )
}
