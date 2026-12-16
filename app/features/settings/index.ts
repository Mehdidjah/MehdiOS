import macosTahoe from '@/public/assets/background/macos-tahoe.jpg'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { StaticImageData } from 'next/image'

export interface Wallpaper {
  dark: StaticImageData
  light: StaticImageData
}

interface SettingsState {
  wallpaper: Wallpaper
  /** From 0 to 100. */
  brightness: number
  /** From 0 to 100. */
  volume: number
  isMusicPlaying: boolean
  desktop: {
    view: 'vertical' | 'horizontal'
    sort: 'date' | 'name'
  }
}

const initialState: SettingsState = {
  wallpaper: { dark: macosTahoe, light: macosTahoe },
  brightness: 100,
  volume: 50,
  isMusicPlaying: false,
  desktop: { view: 'vertical', sort: 'date' },
}

const toPercentage = (value: number) => Math.max(0, Math.min(100, value))

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setWallpaper: (state, action: PayloadAction<Wallpaper>) => {
      state.wallpaper = action.payload
    },
    setBrightness: (state, action: PayloadAction<number>) => {
      state.brightness = toPercentage(action.payload)
    },
    setVolume: (state, action: PayloadAction<number>) => {
      state.volume = toPercentage(action.payload)
    },
    setMusicPlaying: (state, action: PayloadAction<boolean>) => {
      state.isMusicPlaying = action.payload
    },
    setDesktopView: (
      state,
      action: PayloadAction<SettingsState['desktop']['view']>
    ) => {
      state.desktop.view = action.payload
    },
    setDesktopSort: (
      state,
      action: PayloadAction<SettingsState['desktop']['sort']>
    ) => {
      state.desktop.sort = action.payload
    },
  },
})

export const {
  setWallpaper,
  setBrightness,
  setVolume,
  setMusicPlaying,
  setDesktopView,
  setDesktopSort,
} = settingsSlice.actions

export const settingsReducer = settingsSlice.reducer
