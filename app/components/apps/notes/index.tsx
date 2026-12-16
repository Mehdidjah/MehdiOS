'use client'

import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { useCopy } from '@/app/hooks/use-copy'
import { useStoredState } from '@/app/hooks/use-stored-state'
import {
  IconChecklist,
  IconLayoutSidebarLeftExpand,
  IconLock,
  IconNotes,
  IconPaperclip,
  IconPencil,
  IconPlus,
  IconShare,
  IconTable,
  IconTrash,
} from '@tabler/icons-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { allNotes } from './folders'
import { createNote, getPreview, getTitle, restoreNotes } from './note'
import { NoteEditor, type NoteEditorHandle } from './note-editor'
import { NoteList } from './note-list'
import { Sidebar } from './sidebar'

const toolbarButtonClass =
  'flex size-8 items-center justify-center rounded-full border border-black/5 bg-white/40 text-zinc-500 shadow-xs backdrop-blur-md transition hover:bg-white/70 hover:text-zinc-800 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white'

const formatButtonClass =
  'rounded-md text-zinc-500 hover:bg-black/5 dark:text-zinc-400 dark:hover:bg-white/5'

const formatTools = [
  { label: 'Checklist', icon: IconChecklist },
  { label: 'Table', icon: IconTable },
  { label: 'Attachment', icon: IconPaperclip },
  { label: 'Lock Note', icon: IconLock },
]

/** Plain text notes, kept in the visitor's browser. */
export function Notes() {
  const [notes, setNotes] = useStoredState('iNotes', restoreNotes)
  const [selectedId, setSelectedId] = useState('')
  const [folder, setFolder] = useState(allNotes)
  const [searchTerm, setSearchTerm] = useState('')
  const [isSidebarVisible, setIsSidebarVisible] = useState(true)
  const editorRef = useRef<NoteEditorHandle>(null)
  const { copy, isCopied } = useCopy()

  const search = searchTerm.trim().toLowerCase()
  const visibleNotes = notes
    .filter(
      (note) =>
        folder.matches(note) &&
        `${getTitle(note)} ${getPreview(note)}`.toLowerCase().includes(search)
    )
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
  const activeNote =
    visibleNotes.find(({ id }) => id === selectedId) ?? visibleNotes[0]

  const addNote = () => {
    const note = createNote()

    // Renders at once, so there is an editor to put the cursor in.
    flushSync(() => {
      setNotes([note, ...notes])
      setSelectedId(note.id)
      setFolder(allNotes)
      setSearchTerm('')
    })
    editorRef.current?.focus()
  }

  const updateNote = (id: string, content: string) => {
    const updatedAt = new Date().toISOString()

    setSelectedId(id)
    setNotes(
      notes.map((note) =>
        note.id === id ? { ...note, content, updatedAt } : note
      )
    )
  }

  const deleteNote = (id: string) =>
    setNotes(notes.filter((note) => note.id !== id))

  return (
    <div className="flex h-full w-full overflow-hidden bg-white text-zinc-900 select-none dark:bg-[#1e1e1e] dark:text-white">
      {isSidebarVisible && (
        <Sidebar
          activeFolder={folder}
          notes={notes}
          onHide={() => setIsSidebarVisible(false)}
          onSelectFolder={setFolder}
        />
      )}

      <NoteList
        activeNote={activeNote}
        notes={visibleNotes}
        onCreate={addNote}
        onSearch={setSearchTerm}
        onSelect={({ id }) => setSelectedId(id)}
        searchTerm={searchTerm}
      />

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white dark:bg-[#1e1e1e]">
        <WindowDragArea
          as="header"
          className="flex h-[60px] shrink-0 items-center justify-between gap-3 border-b border-black/8 px-4 md:px-5 dark:border-white/8"
          isHandle={!isSidebarVisible}
        >
          <div className="flex min-w-0 items-center gap-2">
            {!isSidebarVisible && (
              <>
                <WindowControls />
                <button
                  aria-label="Show Notes sidebar"
                  className={toolbarButtonClass}
                  onClick={() => setIsSidebarVisible(true)}
                  type="button"
                >
                  <IconLayoutSidebarLeftExpand
                    className="size-4"
                    stroke={1.7}
                  />
                </button>
              </>
            )}
            <button
              aria-label="New Note"
              className={toolbarButtonClass}
              onClick={addNote}
              type="button"
            >
              <IconPlus className="size-4" stroke={1.8} />
            </button>
          </div>

          <div className="hidden items-center gap-0.5 rounded-full border border-black/5 bg-black/3 px-2 py-1 md:flex dark:border-white/5 dark:bg-white/4">
            <button
              aria-label="Text formatting"
              className={`px-2 py-1 text-xs font-semibold ${formatButtonClass}`}
              type="button"
            >
              Aa
            </button>
            {formatTools.map(({ icon: Icon, label }) => (
              <button
                aria-label={label}
                className={`p-1.5 ${formatButtonClass}`}
                key={label}
                type="button"
              >
                <Icon className="size-3.5" stroke={1.7} />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {isCopied && (
              <span className="hidden rounded-full bg-amber-500/12 px-2 py-1 text-[10px] font-medium text-amber-600 sm:block dark:text-amber-400">
                Copied
              </span>
            )}
            <button
              aria-label="Edit Note"
              className={toolbarButtonClass}
              onClick={() => editorRef.current?.focus()}
              type="button"
            >
              <IconPencil className="size-3.5" stroke={1.7} />
            </button>
            <button
              aria-label="Share Note"
              className={toolbarButtonClass}
              onClick={() => copy(activeNote?.content ?? '')}
              type="button"
            >
              <IconShare className="size-3.5" stroke={1.7} />
            </button>
            {activeNote && (
              <button
                aria-label="Delete Note"
                className="flex size-8 items-center justify-center rounded-full border border-red-500/10 bg-red-500/5 text-red-500 transition hover:bg-red-500/10 dark:border-red-500/20 dark:bg-red-500/10 dark:hover:bg-red-500/20"
                onClick={() => deleteNote(activeNote.id)}
                type="button"
              >
                <IconTrash className="size-3.5" stroke={1.7} />
              </button>
            )}
          </div>
        </WindowDragArea>

        {activeNote ? (
          <NoteEditor
            key={activeNote.id}
            note={activeNote}
            onChange={(content) => updateNote(activeNote.id, content)}
            ref={editorRef}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center text-zinc-400 dark:text-zinc-500">
            <IconNotes className="size-12 opacity-40" stroke={1.4} />
            <p className="mt-3 text-[14px] font-medium">No Note Selected</p>
            <button
              className="mt-3 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-600"
              onClick={addNote}
              type="button"
            >
              Create Note
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
