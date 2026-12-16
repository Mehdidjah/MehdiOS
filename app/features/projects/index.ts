import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

const initialState: { openId: number | null } = { openId: null }

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    /** Opens a project in the Projects app of the phone. Null closes it. */
    showProject: (state, action: PayloadAction<number | null>) => {
      state.openId = action.payload
    },
  },
})

export const { showProject } = projectsSlice.actions
export const projectsReducer = projectsSlice.reducer
