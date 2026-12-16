import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { folders, type Folder } from './folders'

interface WindowsState {
  /** Every app and folder, whether or not its window is open. */
  items: Folder[]
  /** Stacking order of the windows, by folder id. */
  zIndexes: Record<string, number>
  topZIndex: number
  /** The app named in the menu bar. */
  activeId: string | null
  /** The window drawn as focused. Clicking the desktop clears it. */
  focusedId: string | null
}

const initialState: WindowsState = {
  items: folders,
  zIndexes: {},
  topZIndex: 1024,
  activeId: null,
  focusedId: null,
}

const findItem = (state: WindowsState, id: string) =>
  state.items.find((item) => item.id === id)

const bringToFront = (state: WindowsState, id: string) => {
  if (state.activeId !== id || state.zIndexes[id] !== state.topZIndex) {
    state.topZIndex += 1
    state.zIndexes[id] = state.topZIndex
  }
  state.activeId = id
  state.focusedId = id
}

const open = (state: WindowsState, id: string) => {
  const item = findItem(state, id)
  if (!item) return

  item.status = 'open'
  bringToFront(state, id)
}

const toUniqueName = (
  state: WindowsState,
  name: string,
  toCandidate: (index: number) => string
) => {
  let uniqueName = name
  let index = 1

  while (state.items.some((item) => item.name === uniqueName)) {
    uniqueName = toCandidate(index++)
  }

  return uniqueName
}

const windowsSlice = createSlice({
  name: 'windows',
  initialState,
  reducers: {
    /** Opens a window, or restores it when minimized, in front of the others. */
    openWindow: (state, action: PayloadAction<string>) => {
      open(state, action.payload)
    },
    focusWindow: (state, action: PayloadAction<string>) => {
      bringToFront(state, action.payload)
    },
    blurWindows: (state) => {
      state.focusedId = null
    },
    minimizeWindow: (state, action: PayloadAction<string>) => {
      const item = findItem(state, action.payload)
      if (item) item.status = 'minimize'
    },
    closeWindow: (state, action: PayloadAction<string>) => {
      const item = findItem(state, action.payload)
      if (item) item.status = 'close'
      if (state.activeId === action.payload) state.activeId = null
      if (state.focusedId === action.payload) state.focusedId = null
    },
    addFolder: (state, action: PayloadAction<Folder>) => {
      const { name } = action.payload
      state.items.push({
        ...action.payload,
        name: toUniqueName(state, name, (index) => `${name}-${index}`),
      })
    },
    copyFolder: (state, action: PayloadAction<Folder>) => {
      const { name } = action.payload
      state.items.push({
        ...action.payload,
        name: toUniqueName(
          state,
          `${name}-copy1`,
          (index) => `${name}-copy${index}`
        ),
      })
    },
    /** Removes a folder from the desktop. The trash slice keeps it. */
    moveToTrash: (state, action: PayloadAction<Folder>) => {
      // Duplicated folders share an id, so the name tells them apart.
      state.items = state.items.filter(
        (item) => item.name !== action.payload.name
      )
    },
    /** Returns a folder from the Trash to the desktop and opens it. */
    putBack: (state, action: PayloadAction<Folder>) => {
      const { id, name } = action.payload
      state.items.push({
        ...action.payload,
        name: toUniqueName(state, name, (index) => `${name}-${index}`),
        status: 'close',
      })
      open(state, id)
    },
    renameFolder: (
      state,
      action: PayloadAction<{ name: string; newName: string }>
    ) => {
      const { name, newName } = action.payload
      if (state.items.some((item) => item.name === newName)) return

      const item = state.items.find((folder) => folder.name === name)
      if (item) item.name = newName
    },
  },
  selectors: {
    selectItems: (state) => state.items,
    selectWindow: (state, id: string) => findItem(state, id),
    selectActiveWindow: (state) =>
      state.items.find((item) => item.id === state.activeId),
  },
})

export const {
  openWindow,
  focusWindow,
  blurWindows,
  minimizeWindow,
  closeWindow,
  addFolder,
  copyFolder,
  moveToTrash,
  putBack,
  renameFolder,
} = windowsSlice.actions

export const { selectItems, selectWindow, selectActiveWindow } =
  windowsSlice.selectors

export const windowsReducer = windowsSlice.reducer
