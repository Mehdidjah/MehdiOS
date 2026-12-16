import { iconSrc } from '@/app/utils/icons'
import { IconBrandGithub, IconBrandLinkedin } from '@tabler/icons-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

interface Artwork {
  src?: string
  /** Enlarges pictures that don't reach the edges of the icon. */
  imageClass?: string
  backgroundClass?: string
  glyph?: ReactNode
}

const artworks: Record<string, Artwork> = {
  messages: { src: iconSrc.messages },
  contact: { src: iconSrc.contacts },
  inotes: { src: iconSrc.notes },
  music: { src: iconSrc.music, imageClass: 'scale-[1.27]' },
  chrome: { src: iconSrc.safari },
  calculator: { src: iconSrc.calculator },
  projects: {
    src: iconSrc.folder,
    imageClass: 'scale-[0.8]',
    backgroundClass: 'bg-gradient-to-b from-white to-[#e3e8f0]',
  },
  'typing-master': {
    src: iconSrc.typingMaster,
    imageClass: 'scale-[1.3]',
    backgroundClass: 'bg-[#f26100]',
  },
  terminal: { src: iconSrc.terminal },
  settings: { src: iconSrc.settings },
  github: {
    backgroundClass: 'bg-gradient-to-b from-[#3a3f47] to-[#16191d]',
    glyph: <IconBrandGithub className="size-[62%] text-white" stroke={1.5} />,
  },
  linkedin: {
    backgroundClass: 'bg-gradient-to-b from-[#1b7fd6] to-[#0a5cad]',
    glyph: <IconBrandLinkedin className="size-[64%] text-white" stroke={1.6} />,
  },
}

const folder: Artwork = artworks.projects

/** The rounded picture of an app. It fills its container, which is square. */
export function AppIcon({ id }: { id: string }) {
  const {
    backgroundClass = '',
    glyph,
    imageClass = '',
    src,
  } = artworks[id] ?? folder

  return (
    <span
      aria-hidden
      className={`relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[23%] ${backgroundClass}`}
    >
      {src ? (
        <Image
          alt=""
          className={imageClass}
          draggable={false}
          fill
          sizes="64px"
          src={src}
        />
      ) : (
        glyph
      )}
    </span>
  )
}
