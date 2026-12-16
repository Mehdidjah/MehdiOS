import { track } from '@/app/utils/music-player'

const searchText = `${track.title} ${track.artist} ${track.album}`.toLowerCase()

/** Whether the only song matches what is searched for. */
export const isTrackFound = (query: string) =>
  searchText.includes(query.trim().toLowerCase())
