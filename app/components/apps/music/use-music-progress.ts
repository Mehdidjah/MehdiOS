import { getMusicPlayer } from '@/app/utils/music-player'
import { useEffect, useState } from 'react'

/** In seconds. The duration is 0 until it is known. */
export interface MusicProgress {
  currentTime: number
  duration: number
}

/** How far the song is. */
export function useMusicProgress(): MusicProgress {
  const [progress, setProgress] = useState({ currentTime: 0, duration: 0 })

  useEffect(() => {
    const player = getMusicPlayer()
    const sync = () =>
      setProgress({
        currentTime: player.currentTime,
        duration: player.duration || 0,
      })

    player.addEventListener('timeupdate', sync)
    player.addEventListener('seeking', sync)
    player.addEventListener('loadedmetadata', sync)

    if (player.readyState === HTMLMediaElement.HAVE_NOTHING) {
      player.preload = 'metadata'
    } else {
      // Announces the progress of a song that is already loaded.
      player.dispatchEvent(new Event('timeupdate'))
    }

    return () => {
      player.removeEventListener('timeupdate', sync)
      player.removeEventListener('seeking', sync)
      player.removeEventListener('loadedmetadata', sync)
    }
  }, [])

  return progress
}
