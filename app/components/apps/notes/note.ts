import { nanoid } from '@reduxjs/toolkit'

export interface Note {
  id: string
  /**
   * "title\n\nbody". The first line is always the title, kept verbatim while
   * editing, so typed spaces survive and clearing the title never pulls the
   * first body line up into it.
   */
  content: string
  /** An ISO date, or empty when the saved one can't be read. */
  updatedAt: string
}

const DAY_MS = 24 * 60 * 60 * 1000

const timeFormat = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
})
const shortDateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})
const longDateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export const createNote = (content = ''): Note => ({
  id: nanoid(),
  content,
  updatedAt: new Date().toISOString(),
})

const readDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

export const restoreNotes = (saved: unknown): Note[] =>
  Array.isArray(saved)
    ? saved
        .filter((note) => typeof note?.content === 'string')
        .map((note) => ({ ...note, updatedAt: readDate(note.updatedAt) }))
    : [createNote('This is demo note')]

export const splitContent = (content: string) => {
  const [title, ...rest] = content.split('\n')
  if (rest[0] === '') rest.shift()

  return { title, body: rest.join('\n') }
}

export const joinContent = (title: string, body: string) =>
  body ? `${title}\n\n${body}` : title

export const getTitle = ({ content }: Note) => {
  const { body, title } = splitContent(content)
  return title.trim() || body.trim().slice(0, 48) || 'Untitled Note'
}

export const getPreview = ({ content }: Note) => {
  const { body, title } = splitContent(content)
  const preview = body.trim() || title.trim()

  return preview ? preview.replace(/\s+/g, ' ') : 'No additional text'
}

const getStartOfDay = (date: Date) => new Date(date).setHours(0, 0, 0, 0)

/** Calendar days since the last edit: 0 is today and 1 is yesterday. */
export const getDaysAgo = ({ updatedAt }: Note) =>
  Math.round(
    (getStartOfDay(new Date()) - getStartOfDay(new Date(updatedAt))) / DAY_MS
  )

/** For example "9:41 AM", "Yesterday" or "Jan 9". */
export const formatShortDate = (note: Note) => {
  if (!note.updatedAt) return ''

  const date = new Date(note.updatedAt)
  const daysAgo = getDaysAgo(note)

  if (daysAgo === 0) return timeFormat.format(date)
  return daysAgo === 1 ? 'Yesterday' : shortDateFormat.format(date)
}

/** For example "9 January 2026 at 9:41 AM". */
export const formatLongDate = ({ updatedAt }: Note) => {
  if (!updatedAt) return ''

  const date = new Date(updatedAt)
  return `${longDateFormat.format(date)} at ${timeFormat.format(date)}`
}
