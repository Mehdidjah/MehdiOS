import {
  IconFolder,
  IconHash,
  IconNotes,
  type TablerIcon,
} from '@tabler/icons-react'
import { getDaysAgo, type Note } from './note'

const CODE_SNIPPET_PATTERN =
  /(?:function|const |let |class |return |import |export |=>|\{\s*$)/i
const IDEA_PATTERN = /(?:idea|plan|todo|build|improve|brainstorm|draft)/i
const LONG_NOTE_LENGTH = 180

export interface NoteFolder {
  name: string
  icon: TablerIcon
  matches: (note: Note) => boolean
}

export const allNotes: NoteFolder = {
  name: 'All Notes',
  icon: IconNotes,
  matches: () => true,
}

export const folderSections: { name: string; folders: NoteFolder[] }[] = [
  { name: 'iCloud', folders: [allNotes] },
  {
    name: 'Folders',
    folders: [
      {
        name: 'Today',
        icon: IconFolder,
        matches: (note) => getDaysAgo(note) === 0,
      },
      {
        name: 'Recently Edited',
        icon: IconFolder,
        matches: (note) => getDaysAgo(note) <= 7,
      },
      {
        name: 'Long Notes',
        icon: IconFolder,
        matches: ({ content }) => content.trim().length >= LONG_NOTE_LENGTH,
      },
    ],
  },
  {
    name: 'Tags',
    folders: [
      {
        name: 'Code Snippets',
        icon: IconHash,
        matches: ({ content }) => CODE_SNIPPET_PATTERN.test(content),
      },
      {
        name: 'Ideas',
        icon: IconHash,
        matches: ({ content }) => IDEA_PATTERN.test(content),
      },
    ],
  },
]
