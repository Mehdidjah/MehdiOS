import { chromeReducer } from '@/app/features/chrome'
import { projectsReducer } from '@/app/features/projects'
import { settingsReducer } from '@/app/features/settings'
import { terminalReducer } from '@/app/features/terminal'
import { trashReducer } from '@/app/features/trash'
import { windowsReducer } from '@/app/features/windows'
import { configureStore } from '@reduxjs/toolkit'
import {
  useDispatch as useReduxDispatch,
  useSelector as useReduxSelector,
} from 'react-redux'

export const store = configureStore({
  reducer: {
    chrome: chromeReducer,
    projects: projectsReducer,
    settings: settingsReducer,
    terminal: terminalReducer,
    trash: trashReducer,
    windows: windowsReducer,
  },
})

type RootState = ReturnType<typeof store.getState>

export const useDispatch = useReduxDispatch.withTypes<typeof store.dispatch>()
export const useSelector = useReduxSelector.withTypes<RootState>()
