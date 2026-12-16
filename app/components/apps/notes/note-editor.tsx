import { type Ref, useImperativeHandle, useRef } from 'react'
import { formatLongDate, joinContent, type Note, splitContent } from './note'

export interface NoteEditorHandle {
  focus: () => void
}

/** The title and body of one note. Give it the note's id as its key. */
export function NoteEditor({
  note,
  onChange,
  ref,
}: {
  note: Note
  onChange: (content: string) => void
  ref: Ref<NoteEditorHandle>
}) {
  const titleRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const { body, title } = splitContent(note.content)

  useImperativeHandle(ref, () => ({
    /** Puts the cursor at the end of the body, or in a title still missing. */
    focus: () => {
      const field = titleRef.current?.value.trim()
        ? bodyRef.current
        : titleRef.current

      field?.focus()
      field?.setSelectionRange(field.value.length, field.value.length)
    },
  }))

  return (
    <div className="phone:overflow-visible phone:p-0 min-h-0 flex-1 scrollbar-none overflow-y-auto px-6 py-6 sm:px-8">
      <div className="mx-auto flex min-h-full w-full max-w-xl flex-col">
        <p className="phone:text-[13px] phone:text-(--ios-secondary) mb-4 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
          {formatLongDate(note)}
        </p>
        <input
          aria-label="Note title"
          className="phone:text-[28px] phone:placeholder:text-(--ios-secondary)! mb-4 w-full bg-transparent text-[22px] leading-tight font-bold text-zinc-800 outline-hidden placeholder:text-zinc-300 dark:text-white dark:placeholder:text-zinc-700"
          onChange={(event) => onChange(joinContent(event.target.value, body))}
          placeholder="New Note"
          ref={titleRef}
          type="text"
          value={title}
        />
        <textarea
          aria-label="Note text"
          className="phone:field-sizing-content phone:text-[17px] phone:placeholder:text-(--ios-secondary)! min-h-[300px] flex-1 resize-none bg-transparent text-[14px] leading-relaxed text-zinc-700 outline-hidden placeholder:text-zinc-300 dark:text-zinc-200 dark:placeholder:text-zinc-700"
          onChange={(event) => onChange(joinContent(title, event.target.value))}
          placeholder="Start writing..."
          ref={bodyRef}
          value={body}
        />
      </div>
    </div>
  )
}
