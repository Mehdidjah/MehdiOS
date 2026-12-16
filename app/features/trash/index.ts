import { moveToTrash, putBack } from '@/app/features/windows'
import type { Folder } from '@/app/features/windows/folders'
import { createSlice } from '@reduxjs/toolkit'

const initialState: { items: Folder[] } = { items: [] }

const trashSlice = createSlice({
  name: 'trash',
  initialState,
  reducers: {
    emptyTrash: (state) => {
      state.items = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(moveToTrash, (state, action) => {
        state.items.push(action.payload)
      })
      .addCase(putBack, (state, { payload }) => {
        // Duplicated folders share an id, so match on id and name together.
        state.items = state.items.filter(
          ({ id, name }) => id !== payload.id || name !== payload.name
        )
      })
  },
})

export const { emptyTrash } = trashSlice.actions
export const trashReducer = trashSlice.reducer
