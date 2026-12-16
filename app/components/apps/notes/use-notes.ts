import { useStoredState } from '@/app/hooks/use-stored-state'
import type { NoteFolder } from './folders'
import {
  createNote,
  getPreview,
  getTitle,
  type Note,
  restoreNotes,
} from './note'

/** The notes kept in the visitor's browser. */
export function useNotes() {
  const [notes, setNotes] = useStoredState('iNotes', restoreNotes)

  return {
    notes,
    addNote: () => {
      const note = createNote()
      setNotes([note, ...notes])
      return note
    },
    updateNote: (id: string, content: string) => {
      const updatedAt = new Date().toISOString()

      setNotes(
        notes.map((note) =>
          note.id === id ? { ...note, content, updatedAt } : note
        )
      )
    },
    deleteNote: (id: string) =>
      setNotes(notes.filter((note) => note.id !== id)),
  }
}

/** The notes of a folder that match a search, last edited first. */
export const findNotes = (notes: Note[], folder: NoteFolder, query: string) => {
  const search = query.trim().toLowerCase()

  return notes
    .filter(
      (note) =>
        folder.matches(note) &&
        `${getTitle(note)} ${getPreview(note)}`.toLowerCase().includes(search)
    )
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
}
