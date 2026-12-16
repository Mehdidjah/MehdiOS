'use client'

import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { IconLayoutSidebarLeftExpand, IconPlus } from '@tabler/icons-react'
import { Button, SearchField } from 'glisse'
import { useState } from 'react'
import { authorContact, type ContactDetails, getFullName } from './contact'
import { ContactCard } from './contact-card'
import { ContactForm } from './contact-form'
import { Sidebar } from './sidebar'
import { searchContacts, useContacts } from './use-contacts'

/** The author's contact details, next to the ones the visitor adds. */
export function Contacts() {
  const { addContact, contacts, deleteContact, updateContact } = useContacts()
  const [selectedId, setSelectedId] = useState(authorContact.id)
  const [query, setQuery] = useState('')
  const [isSidebarVisible, setIsSidebarVisible] = useState(true)
  const [openForm, setOpenForm] = useState<'add' | 'edit' | null>(null)

  const selectedContact =
    contacts.find(({ id }) => id === selectedId) ?? authorContact
  const visibleContacts = searchContacts(contacts, query)
  const editLabel = selectedContact.isPrimary
    ? 'Portfolio contact is read-only'
    : `Edit ${getFullName(selectedContact)}`

  const closeForm = () => setOpenForm(null)

  const saveContact = (details: ContactDetails) => {
    if (openForm === 'edit') updateContact(selectedContact.id, details)
    else setSelectedId(addContact(details).id)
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
              <Button
                aria-label="Show Contacts sidebar"
                icon={<IconLayoutSidebarLeftExpand aria-hidden stroke={1.7} />}
                onClick={() => setIsSidebarVisible(true)}
                size="sm"
                title="Show Sidebar"
              />
            </div>
          )}

          <div className="relative ml-auto flex items-center gap-2">
            <Button
              aria-label={editLabel}
              disabled={selectedContact.isPrimary}
              onClick={() => setOpenForm('edit')}
              size="sm"
              title={editLabel}
            >
              Edit
            </Button>
            <Button
              aria-label="Add Contact"
              icon={<IconPlus aria-hidden stroke={1.8} />}
              onClick={() => setOpenForm('add')}
              size="sm"
              title="Add Contact"
            />
            <SearchField
              aria-label="Search contacts"
              className="w-[220px]!"
              onValueChange={setQuery}
              size="sm"
              value={query}
            />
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
          onDelete={() => {
            deleteContact(selectedContact.id)
            closeForm()
          }}
          onSave={saveContact}
        />
      )}
    </div>
  )
}
