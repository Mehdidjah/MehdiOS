import { setMusicPlaying } from '@/app/features/settings'
import { useDispatch, useSelector } from '@/app/store'
import { getMusicPlayer } from '@/app/utils/music-player'
import { useEffect } from 'react'

/** Keeps the store and the music player in step. Use it once per page. */
export function useMusicSync() {
  const dispatch = useDispatch()
  const volume = useSelector((state) => state.settings.volume)

  useEffect(() => {
    const player = getMusicPlayer()
    const sync = () => dispatch(setMusicPlaying(!player.paused))

    player.addEventListener('play', sync)
    player.addEventListener('pause', sync)

    return () => {
      player.removeEventListener('play', sync)
      player.removeEventListener('pause', sync)
    }
  }, [dispatch])

  useEffect(() => {
    getMusicPlayer().volume = volume / 100
  }, [volume])
}
