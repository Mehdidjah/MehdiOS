import { ScrollView } from '@/app/components/ui/scroll-view'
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

/** The notes of a folder, grouped by when they were last edited. */
export function NoteList({
  activeNote,
  notes,
  onSelect,
}: {
  activeNote: Note
  notes: Note[]
  onSelect: (note: Note) => void
}) {
  const groups = groupLabels
    .map((label) => ({
      label,
      notes: notes.filter((note) => getGroupLabel(note) === label),
    }))
    .filter((group) => group.notes.length > 0)

  return (
    <div className="flex w-[clamp(190px,30%,260px)] shrink-0">
      <ScrollView className="px-2 pb-3">
        {groups.map((group) => (
          <section className="pb-4" key={group.label}>
            <h2 className="text-caption text-secondary px-2.5 pb-1 font-semibold">
              {group.label}
            </h2>
            {group.notes.map((note) => (
              <button
                aria-current={note === activeNote}
                className="hover:bg-cell focus-visible:outline-tint block w-full rounded-[10px] px-2.5 py-2 text-left outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 aria-[current=true]:bg-(--lg-selection)"
                key={note.id}
                onClick={() => onSelect(note)}
                type="button"
              >
                <span className="block truncate font-semibold">
                  {getTitle(note)}
                </span>
                <span className="text-caption text-secondary flex gap-1.5">
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatShortDate(note)}
                  </span>
                  <span className="truncate">{getPreview(note)}</span>
                </span>
              </button>
            ))}
          </section>
        ))}
      </ScrollView>
    </div>
  )
}
