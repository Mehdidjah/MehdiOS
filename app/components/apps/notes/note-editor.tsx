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
    <div className="mx-auto flex min-h-full w-full max-w-xl flex-col">
      <p className="text-caption text-secondary pb-4 text-center">
        {formatLongDate(note)}
      </p>
      <input
        aria-label="Note title"
        className="phone:text-[28px] text-title placeholder:text-secondary w-full bg-transparent pb-3 font-bold outline-hidden"
        onChange={(event) => onChange(joinContent(event.target.value, body))}
        placeholder="New Note"
        ref={titleRef}
        type="text"
        value={title}
      />
      <textarea
        aria-label="Note text"
        className="text-body placeholder:text-secondary field-sizing-content min-h-[200px] flex-1 resize-none bg-transparent leading-relaxed outline-hidden"
        onChange={(event) => onChange(joinContent(title, event.target.value))}
        placeholder="Start writing…"
        ref={bodyRef}
        value={body}
      />
    </div>
  )
}
