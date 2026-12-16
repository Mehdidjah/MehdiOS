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

export const togglePlayback = () => {
  const player = getMusicPlayer()

  if (player.paused) playMusic()
  else player.pause()
}
