import { IconDots, IconNotes, IconSearch } from '@tabler/icons-react'
import {
  formatShortDate,
  getDaysAgo,
  getPreview,
  getTitle,
  type Note,
} from './note'

const groupLabels = ['Today', 'Previous 7 Days', 'Previous 30 Days', 'Earlier']

const getGroupLabel = (note: Note) => {
  const daysAgo = getDaysAgo(note)

  if (daysAgo === 0) return 'Today'
  if (daysAgo <= 7) return 'Previous 7 Days'
  return daysAgo <= 30 ? 'Previous 30 Days' : 'Earlier'
}

function NoteButton({
  isActive,
  note,
  onClick,
}: {
  isActive: boolean
  note: Note
  onClick: () => void
}) {
  const title = getTitle(note)

  return (
    <button
      aria-label={`Open ${title}`}
      className={`w-full rounded-xl border p-2 text-left transition ${
        isActive
          ? 'border-amber-500/25 bg-amber-500/20 shadow-sm'
          : 'border-transparent hover:bg-black/4 dark:hover:bg-white/5'
      }`}
      onClick={onClick}
      type="button"
    >
      <p className="truncate text-[12px] font-semibold text-zinc-800 dark:text-white">
        {title}
      </p>
      <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-400 dark:text-zinc-500">
        <span className="shrink-0 font-semibold">{formatShortDate(note)}</span>
        <span className="truncate">{getPreview(note)}</span>
      </div>
    </button>
  )
}

export function NoteList({
  activeNote,
  notes,
  onCreate,
  onSearch,
  onSelect,
  searchTerm,
}: {
  activeNote?: Note
  notes: Note[]
  onCreate: () => void
  onSearch: (searchTerm: string) => void
  onSelect: (note: Note) => void
  searchTerm: string
}) {
  const groups = groupLabels
    .map((label) => ({
      label,
      notes: notes.filter((note) => getGroupLabel(note) === label),
    }))
    .filter((group) => group.notes.length > 0)

  return (
    <section className="flex h-full w-[190px] shrink-0 flex-col border-r border-black/8 bg-white md:w-56 dark:border-white/8 dark:bg-[#1e1e1e]">
      <header className="mt-2 flex h-[60px] shrink-0 items-center justify-between border-b border-black/5 px-4 dark:border-white/5">
        <div className="min-w-0">
          <h2 className="truncate text-[14px] font-semibold text-zinc-800 dark:text-white">
            Notes
          </h2>
          <p className="mt-1 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'}
          </p>
        </div>
        <IconDots aria-hidden className="size-4 text-zinc-400" stroke={1.7} />
      </header>

      <label className="mx-2 mt-2 flex shrink-0 items-center gap-1.5 rounded-full bg-black/4 px-3 py-1.5 dark:bg-white/6">
        <IconSearch
          aria-hidden
          className="size-3.5 text-zinc-400"
          stroke={1.8}
        />
        <input
          aria-label="Search notes"
          className="min-w-0 flex-1 bg-transparent text-[12px] text-zinc-800 outline-hidden placeholder:text-zinc-400 dark:text-white dark:placeholder:text-zinc-500"
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search"
          type="search"
          value={searchTerm}
        />
      </label>

      <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-2 py-3">
        {groups.map((group) => (
          <section className="mb-4 last:mb-0" key={group.label}>
            <h3 className="mb-1 px-2 text-[10px] font-semibold text-zinc-400 uppercase dark:text-zinc-500">
              {group.label}
            </h3>
            <div className="space-y-1">
              {group.notes.map((note) => (
                <NoteButton
                  isActive={note === activeNote}
                  key={note.id}
                  note={note}
                  onClick={() => onSelect(note)}
                />
              ))}
            </div>
          </section>
        ))}

        {notes.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <IconNotes
              className="size-8 text-zinc-300 dark:text-zinc-700"
              stroke={1.5}
            />
            <p className="mt-2 text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
              No notes found
            </p>
            <button
              className="mt-3 rounded-full bg-amber-500 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-amber-600"
              onClick={onCreate}
              type="button"
            >
              Create Note
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
