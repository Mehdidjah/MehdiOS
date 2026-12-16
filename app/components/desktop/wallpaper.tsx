'use client'

import { useWallpaper } from '@/app/hooks/use-wallpaper'
import Image from 'next/image'

export function Wallpaper() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-50">
      <Image
        alt=""
        className="object-cover object-center"
        fill
        preload
        sizes="100vw"
        src={useWallpaper()}
      />
    </div>
  )
}
