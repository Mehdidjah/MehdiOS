import { createContext, useContext } from 'react'
import type { TileArea } from './window-motion'

interface WindowContextValue {
  /** Id of the folder the window belongs to. */
  id: string
  appName: string
  isFocused: boolean
  isFullscreen: boolean
  close: () => void
  minimize: () => void
  /** Missing on windows that cannot fill the screen. */
  toggleFullscreen?: () => void
  tile: (area: TileArea) => void
  /** Ref for the element the window is dragged by. */
  setDragHandle: (element: HTMLElement | null) => void
}

export const WindowContext = createContext<WindowContextValue | null>(null)

/** The window around the calling component. */
export function useWindow() {
  const value = useContext(WindowContext)
  if (!value) throw new Error('useWindow must be used inside an AppWindow')
  return value
}
