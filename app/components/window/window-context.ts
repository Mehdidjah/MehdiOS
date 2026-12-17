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
  /** Missing on windows of only one size. */
  toggleFullscreen?: () => void
  tile: (area: TileArea) => void
  /** Ref for an element the window can be dragged by. */
  addDragHandle: (element: HTMLElement | null) => (() => void) | undefined
}

export const WindowContext = createContext<WindowContextValue | null>(null)

/** The window around the calling component. */
export function useWindow() {
  const value = useContext(WindowContext)
  if (!value) throw new Error('useWindow must be used inside an AppWindow')
  return value
}
