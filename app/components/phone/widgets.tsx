'use client'

import { author } from '@/app/data/author'
import { projects } from '@/app/data/projects'
import { showProject } from '@/app/features/projects'
import { useNow } from '@/app/hooks/use-now'
import { useDispatch } from '@/app/store'
import Image, { type StaticImageData } from 'next/image'

const MINUTE_MS = 60_000

/** A picture with two lines of text, above the name of its app. */
function Widget({
  app,
  detail,
  image,
  onOpen,
  title,
}: {
  app: string
  detail: string
  image: StaticImageData
  onOpen: () => void
  title: string
}) {
  return (
    <button
      aria-label={`${title}, ${detail}. Open ${app}`}
      className="group flex min-w-0 flex-col items-center gap-1.5 outline-none"
      onClick={onOpen}
      type="button"
    >
      <span className="relative block aspect-square max-h-[24cqh] min-h-[112px] w-full overflow-hidden rounded-[24px] bg-neutral-800 shadow-[0_8px_24px_rgb(0_0_0/0.25)] outline-offset-3 transition-[filter] duration-150 group-focus-visible:outline-2 group-focus-visible:outline-white group-active:brightness-75 landscape:max-h-[44cqh]">
        <Image
          alt=""
          className="object-cover"
          draggable={false}
          fill
          key={image.src}
          sizes="200px"
          src={image}
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent to-70%" />
        <span className="absolute inset-x-3.5 bottom-3 text-left">
          <span className="block truncate text-[15px] leading-5 font-semibold">
            {title}
          </span>
          <span className="block truncate text-[12px] leading-4 text-white/80">
            {detail}
          </span>
        </span>
      </span>
      <span className="text-[12px] leading-4 font-medium [text-shadow:0_1px_3px_rgb(0_0_0/0.55)]">
        {app}
      </span>
    </button>
  )
}

export function ProfileWidget({ onOpen }: { onOpen: () => void }) {
  return (
    <Widget
      app="Contacts"
      detail={author.role}
      image={author.photo}
      onOpen={onOpen}
      title={author.name}
    />
  )
}

/** Shows another project every minute, and opens the one it shows. */
export function ProjectWidget({ onOpen }: { onOpen: () => void }) {
  const dispatch = useDispatch()
  const minute = Math.floor((useNow()?.getTime() ?? 0) / MINUTE_MS)
  const { id, thumbnail, title } = projects[minute % projects.length]

  return (
    <Widget
      app="Projects"
      detail="Recent work"
      image={thumbnail}
      onOpen={() => {
        dispatch(showProject(id))
        onOpen()
      }}
      title={title}
    />
  )
}
