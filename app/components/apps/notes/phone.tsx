'use client'

import { EmptyState } from '@/app/components/ui/empty-state'
import { List, Row, RowValue } from '@/app/components/ui/list'
import { NavStack } from '@/app/components/phone/ui/nav-stack'
import { Screen } from '@/app/components/phone/ui/screen'
import { useCopy } from '@/app/hooks/use-copy'
import {
  IconCheck,
  IconChevronRight,
  IconEdit,
  IconNotes,
  IconShare2,
  IconTrash,
} from '@tabler/icons-react'
import { Button, SearchField } from 'glisse'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { allNotes, folderSections, type NoteFolder } from './folders'
import {
  formatShortDate,
  getPreview,
  getTitle,
  type Note,
  splitContent,
} from './note'
import { NoteEditor, type NoteEditorHandle } from './note-editor'
import { findNotes, useNotes } from './use-notes'

/** Folders, the notes in one, and the note that is open in it. */
export function PhoneNotes() {
  const { addNote, deleteNote, notes, updateNote } = useNotes()
  const [folder, setFolder] = useState<NoteFolder | null>(allNotes)
  const [openId, setOpenId] = useState<string | null>(null)
  const editorRef = useRef<NoteEditorHandle>(null)
  const openNote = notes.find(({ id }) => id === openId)

  const startNote = () => {
    // Renders at once. A phone only opens its keyboard during the press.
    flushSync(() => {
      setFolder(folder ?? allNotes)
      setOpenId(addNote().id)
    })
    editorRef.current?.focus()
  }

  const closeNote = () => {
    // An empty note isn't worth keeping, as in iOS.
    if (openNote && !openNote.content.trim()) deleteNote(openNote.id)
    setOpenId(null)
  }

  return (
    <div className="absolute inset-0" data-accent="amber">
      <NavStack
        onBack={openNote ? closeNote : () => setFolder(null)}
        pages={[
          {
            key: 'folders',
            content: (
              <FolderList
                notes={notes}
                onCreate={startNote}
                onSelect={setFolder}
              />
            ),
          },
          ...(folder
            ? [
                {
                  key: 'notes',
                  content: (
                    <NoteList
                      folder={folder}
                      notes={notes}
                      onCreate={startNote}
                      onSelect={({ id }) => setOpenId(id)}
                    />
                  ),
                },
              ]
            : []),
          ...(openNote
            ? [
                {
                  key: `note-${openNote.id}`,
                  content: (
                    <Screen
                      actions={
                        <NoteActions
                          note={openNote}
                          onDelete={() => {
                            deleteNote(openNote.id)
                            setOpenId(null)
                          }}
                        />
                      }
                      className="bg-background min-h-full"
                      title=""
                    >
                      <NoteEditor
                        note={openNote}
                        onChange={(content) => updateNote(openNote.id, content)}
                        ref={editorRef}
                      />
                    </Screen>
                  ),
                },
              ]
            : []),
        ]}
      />
    </div>
  )
}

function NewNoteButton({ onPress }: { onPress: () => void }) {
  return (
    <Button
      aria-label="New Note"
      icon={<IconEdit aria-hidden stroke={1.8} />}
      onClick={onPress}
    />
  )
}

function FolderList({
  notes,
  onCreate,
  onSelect,
}: {
  notes: Note[]
  onCreate: () => void
  onSelect: (folder: NoteFolder) => void
}) {
  return (
    <Screen
      actions={<NewNoteButton onPress={onCreate} />}
      titlePlace="large"
      title="Folders"
    >
      {folderSections.map(({ folders, name }) => (
        <List header={name} key={name}>
          {folders.map((folder) => (
            <Row
              key={folder.name}
              label={folder.name}
              leading={
                <folder.icon
                  aria-hidden
                  className="text-tint size-6"
                  stroke={1.8}
                />
              }
              onPress={() => onSelect(folder)}
              trailing={
                <>
                  <RowValue>{notes.filter(folder.matches).length}</RowValue>
                  <IconChevronRight
                    aria-hidden
                    className="text-tertiary size-[18px]"
                    stroke={2.4}
                  />
                </>
              }
            />
          ))}
        </List>
      ))}
    </Screen>
  )
}

/** The first line of the text, or of the title while there is no text. */
const getSnippet = (note: Note) =>
  splitContent(note.content).body.trim()
    ? getPreview(note)
    : 'No additional text'

function NoteList({
  folder,
  notes,
  onCreate,
  onSelect,
}: {
  folder: NoteFolder
  notes: Note[]
  onCreate: () => void
  onSelect: (note: Note) => void
}) {
  const [query, setQuery] = useState('')
  const visibleNotes = findNotes(notes, folder, query)

  return (
    <Screen
      actions={<NewNoteButton onPress={onCreate} />}
      titlePlace="large"
      title={folder.name}
    >
      <SearchField
        aria-label="Search notes"
        className="mb-5 w-full! max-w-none!"
        onValueChange={setQuery}
        placeholder="Search"
        value={query}
      />
      {visibleNotes.length > 0 ? (
        <List>
          {visibleNotes.map((note) => (
            <Row
              detail={`${formatShortDate(note)}  ${getSnippet(note)}`}
              key={note.id}
              label={getTitle(note)}
              labelClass="font-semibold"
              onPress={() => onSelect(note)}
            />
          ))}
        </List>
      ) : (
        <EmptyState
          icon={<IconNotes stroke={1.4} />}
          title={query ? `No Results for “${query}”` : 'No Notes'}
        />
      )}
    </Screen>
  )
}

function NoteActions({ note, onDelete }: { note: Note; onDelete: () => void }) {
  const { copy, isCopied } = useCopy()

  const share = async () => {
    if (!note.content.trim()) return

    if (navigator.share) {
      // Closing the share sheet again is no error.
      await navigator.share({ text: note.content }).catch(() => {})
    } else {
      await copy(note.content)
    }
  }

  return (
    <>
      <Button
        aria-label={isCopied ? 'Note copied' : 'Share Note'}
        icon={
          isCopied ? (
            <IconCheck aria-hidden stroke={2} />
          ) : (
            <IconShare2 aria-hidden stroke={1.8} />
          )
        }
        onClick={share}
      />
      <Button
        aria-label="Delete Note"
        icon={<IconTrash aria-hidden stroke={1.8} />}
        onClick={onDelete}
        tint="var(--lg-destructive)"
      />
    </>
  )
}
