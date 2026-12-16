/** The only song. */
export const track = {
  album: 'Starboy',
  artist: 'The Weeknd',
  duration: '3:50',
  title: 'Starboy',
}

let musicPlayer: HTMLAudioElement | undefined

/** The audio element shared by Music and Control Center. Browser only. */
export const getMusicPlayer = () => {
  if (!musicPlayer) {
    musicPlayer = new Audio()
    musicPlayer.loop = true
    // Nothing is downloaded until Music opens or the song is played.
    musicPlayer.preload = 'none'
    musicPlayer.src = '/assets/music/starboy.mp3'
  }

  return musicPlayer
}

export const playMusic = () => {
  const player = getMusicPlayer()

  player.play().catch((error: unknown) => {
    console.error('Failed to play audio:', error)
    player.pause()
  })
}

/** What both skip buttons do, since there is only one song. */
export const restartTrack = () => {
  getMusicPlayer().currentTime = 0
  playMusic()
}

export const togglePlayback = () => {
  const player = getMusicPlayer()

  if (player.paused) playMusic()
  else player.pause()
}

/** Whether pages may change the volume. On an iPhone only its buttons can. */
export const canSetVolume = () => {
  const probe = new Audio()
  probe.volume = 0.5
  return probe.volume === 0.5
}

/** Minutes and seconds, for example "3:05". */
export const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const rest = String(Math.floor(seconds % 60)).padStart(2, '0')
  return `${minutes}:${rest}`
}
