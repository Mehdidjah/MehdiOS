'use client'

import { EmptyState } from '@/app/components/ui/empty-state'
import { ScrollView } from '@/app/components/ui/scroll-view'
import { WindowLayout } from '@/app/components/window/window-layout'
import {
  SidebarRow,
  SidebarSection,
  WindowSidebar,
} from '@/app/components/window/window-sidebar'
import { ToolbarSearch } from '@/app/components/window/window-search'
import { useCopy } from '@/app/hooks/use-copy'
import {
  IconCheck,
  IconCopy,
  IconEdit,
  IconNotes,
  IconTrash,
} from '@tabler/icons-react'
import { Button, ToolbarTitle } from 'glisse'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { allNotes, folderSections } from './folders'
import { NoteEditor, type NoteEditorHandle } from './note-editor'
import { NoteList } from './note-list'
import { findNotes, useNotes } from './use-notes'

/** Plain text notes, kept in the visitor's browser. */
export function Notes() {
  const { addNote, deleteNote, notes, updateNote } = useNotes()
  const [selectedId, setSelectedId] = useState('')
  const [folder, setFolder] = useState(allNotes)
  const [searchTerm, setSearchTerm] = useState('')
  const editorRef = useRef<NoteEditorHandle>(null)
  const { copy, isCopied } = useCopy()

  const visibleNotes = findNotes(notes, folder, searchTerm)
  const activeNote =
    visibleNotes.find(({ id }) => id === selectedId) ?? visibleNotes[0]

  const startNote = () => {
    // Renders at once, so there is an editor to put the cursor in.
    flushSync(() => {
      setSelectedId(addNote().id)
      setFolder(allNotes)
      setSearchTerm('')
    })
    editorRef.current?.focus()
  }

  return (
    <WindowLayout
      accent="amber"
      sidebar={
        <WindowSidebar label="Notes folders">
          {folderSections.map(({ folders, name: title }) => (
            <SidebarSection key={title} title={title}>
              {folders.map((option) => (
                <SidebarRow
                  count={notes.filter(option.matches).length}
                  icon={<option.icon aria-hidden stroke={1.8} />}
                  isActive={option === folder}
                  key={option.name}
                  label={option.name}
                  onSelect={() => setFolder(option)}
                />
              ))}
            </SidebarSection>
          ))}
        </WindowSidebar>
      }
      toolbar={[
        <ToolbarTitle
          key="title"
          subtitle={`${visibleNotes.length} ${visibleNotes.length === 1 ? 'note' : 'notes'}`}
          title={folder.name}
        />,
        'spacer',
        [
          {
            icon: <IconEdit aria-hidden stroke={1.8} />,
            label: 'New Note',
            onSelect: startNote,
          },
        ],
        [
          {
            disabled: !activeNote?.content.trim(),
            icon: isCopied ? (
              <IconCheck aria-hidden stroke={2.2} />
            ) : (
              <IconCopy aria-hidden stroke={1.8} />
            ),
            label: isCopied ? 'Note Copied' : 'Copy Note',
            onSelect: () => copy(activeNote?.content ?? ''),
          },
          {
            disabled: !activeNote,
            icon: <IconTrash aria-hidden stroke={1.8} />,
            label: 'Delete Note',
            onSelect: () => {
              if (activeNote) deleteNote(activeNote.id)
            },
          },
        ],
        <ToolbarSearch
          key="search"
          label="Search notes"
          onChange={setSearchTerm}
          query={searchTerm}
        />,
      ]}
    >
      {activeNote ? (
        <div className="divide-separator flex min-h-0 flex-1 divide-x">
          <NoteList
            activeNote={activeNote}
            notes={visibleNotes}
            onSelect={({ id }) => setSelectedId(id)}
          />
          <ScrollView className="px-8 pb-8">
            <NoteEditor
              key={activeNote.id}
              note={activeNote}
              onChange={(content) => {
                setSelectedId(activeNote.id)
                updateNote(activeNote.id, content)
              }}
              ref={editorRef}
            />
          </ScrollView>
        </div>
      ) : (
        <ScrollView>
          <EmptyState
            icon={<IconNotes />}
            title={searchTerm ? `No Results for “${searchTerm}”` : 'No Notes'}
          >
            <Button onClick={startNote} variant="filled">
              New Note
            </Button>
          </EmptyState>
        </ScrollView>
      )}
    </WindowLayout>
  )
}
