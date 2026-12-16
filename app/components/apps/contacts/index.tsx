'use client'

import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { useStoredState } from '@/app/hooks/use-stored-state'
import { nanoid } from '@reduxjs/toolkit'
import {
  IconLayoutSidebarLeftExpand,
  IconPlus,
  IconSearch,
} from '@tabler/icons-react'
import { useState } from 'react'
import {
  authorContact,
  type Contact,
  type ContactDetails,
  getFullName,
} from './contact'
import { ContactCard } from './contact-card'
import { ContactForm } from './contact-form'
import { Sidebar, sidebarToggleClass } from './sidebar'

/** Always lists the author as written in the code, not as saved. */
const restoreContacts = (saved: unknown) => {
  const contacts = Array.isArray(saved) ? (saved as Contact[]) : []
  return [
    authorContact,
    ...contacts.filter(({ id }) => id !== authorContact.id),
  ]
}

/** The author's contact details, next to the ones the visitor adds. */
export function Contacts() {
  const [contacts, setContacts] = useStoredState(
    'mehdios_contacts_v1',
    restoreContacts
  )
  const [selectedId, setSelectedId] = useState(authorContact.id)
  const [query, setQuery] = useState('')
  const [isSidebarVisible, setIsSidebarVisible] = useState(true)
  const [openForm, setOpenForm] = useState<'add' | 'edit' | null>(null)

  const selectedContact =
    contacts.find(({ id }) => id === selectedId) ?? authorContact
  const search = query.trim().toLowerCase()
  const visibleContacts = contacts.filter((contact) =>
    `${getFullName(contact)} ${contact.email} ${contact.notes}`
      .toLowerCase()
      .includes(search)
  )
  const editLabel = selectedContact.isPrimary
    ? 'Portfolio contact is read-only'
    : `Edit ${getFullName(selectedContact)}`

  const closeForm = () => setOpenForm(null)

  const addContact = (details: ContactDetails) => {
    const contact = { ...details, id: nanoid() }
    setContacts([...contacts, contact])
    setSelectedId(contact.id)
    closeForm()
  }

  const updateContact = (details: ContactDetails) => {
    setContacts(
      contacts.map((contact) =>
        contact === selectedContact ? { ...contact, ...details } : contact
      )
    )
    closeForm()
  }

  const deleteContact = () => {
    setContacts(contacts.filter((contact) => contact !== selectedContact))
    closeForm()
  }

  return (
    <div className="relative flex h-full w-full overflow-hidden rounded-[inherit] bg-white text-[13px] text-gray-800 select-none dark:bg-[#1e1e1e] dark:text-white">
      {isSidebarVisible && (
        <Sidebar
          contacts={visibleContacts}
          onHide={() => setIsSidebarVisible(false)}
          onSelect={({ id }) => setSelectedId(id)}
          selectedContact={selectedContact}
        />
      )}

      <main className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <WindowDragArea
          as="header"
          className="flex h-12 shrink-0 items-center justify-between border-b border-black/[0.08] bg-[#f6f6f6] px-6 select-none dark:border-white/10 dark:bg-[#1e1e1e]"
          isHandle={!isSidebarVisible}
        >
          {!isSidebarVisible && (
            <div className="flex items-center gap-4">
              <WindowControls />
              <button
                aria-label="Show Contacts sidebar"
                className={sidebarToggleClass}
                onClick={() => setIsSidebarVisible(true)}
                title="Show Sidebar"
                type="button"
              >
                <IconLayoutSidebarLeftExpand
                  aria-hidden
                  size={15}
                  stroke={1.7}
                />
              </button>
            </div>
          )}

          <div className="relative ml-auto flex items-center gap-2">
            <button
              aria-label={editLabel}
              className="rounded-full border border-black/[0.08] bg-white px-3.5 py-1 text-[11px] font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-[#007aff] disabled:cursor-not-allowed dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              disabled={selectedContact.isPrimary}
              onClick={() => setOpenForm('edit')}
              title={editLabel}
              type="button"
            >
              Edit
            </button>
            <button
              aria-label="Add Contact"
              className="flex size-7 items-center justify-center rounded-full border border-black/[0.08] bg-white text-gray-700 shadow-sm transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-[#007aff] dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              onClick={() => setOpenForm('add')}
              title="Add Contact"
              type="button"
            >
              <IconPlus aria-hidden size={14} stroke={1.8} />
            </button>
            <label className="flex w-[220px] items-center rounded-full border border-transparent bg-[#e5e5e7] px-3 py-1 text-gray-600 transition focus-within:ring-1 focus-within:ring-blue-500/30 dark:border-white/5 dark:bg-white/[0.08] dark:text-gray-300 dark:focus-within:ring-blue-500/50">
              <IconSearch
                aria-hidden
                className="mr-1.5 shrink-0 text-gray-400"
                size={13}
              />
              <input
                aria-label="Search contacts"
                className="w-full bg-transparent text-[11px] text-inherit outline-none placeholder:text-gray-500"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                type="search"
                value={query}
              />
            </label>
          </div>
        </WindowDragArea>

        <div className="relative flex flex-1 flex-col overflow-hidden p-3">
          <ContactCard contact={selectedContact} />
        </div>
      </main>

      {openForm && (
        <ContactForm
          contact={openForm === 'edit' ? selectedContact : undefined}
          onClose={closeForm}
          onDelete={deleteContact}
          onSave={openForm === 'edit' ? updateContact : addContact}
        />
      )}
    </div>
  )
}
