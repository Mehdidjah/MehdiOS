'use client'

import { ScrollView } from '@/app/components/ui/scroll-view'
import { WindowLayout } from '@/app/components/window/window-layout'
import { WindowSheet } from '@/app/components/window/window-sheet'
import {
  SidebarMessage,
  SidebarRow,
  SidebarSection,
  WindowSidebar,
} from '@/app/components/window/window-sidebar'
import poster from '@/public/assets/images/goku.webp'
import { IconPencil, IconPlus } from '@tabler/icons-react'
import { type ToolbarItem } from 'glisse'
import Image from 'next/image'
import { useState } from 'react'
import { authorContact, type Contact, type ContactDetails } from './contact'
import { ContactAvatar } from './contact-avatar'
import { ContactDetails as Details } from './contact-details'
import { ContactForm } from './contact-form'
import { groupByLetter, searchContacts, useContacts } from './use-contacts'

/** The author's contact details, next to the ones the visitor adds. */
export function Contacts() {
  const { addContact, contacts, deleteContact, updateContact } = useContacts()
  const [selectedId, setSelectedId] = useState(authorContact.id)
  const [query, setQuery] = useState('')
  const [openForm, setOpenForm] = useState<'add' | 'edit' | null>(null)

  const selectedContact =
    contacts.find(({ id }) => id === selectedId) ?? authorContact
  const groups = groupByLetter(searchContacts(contacts, query))

  const closeForm = () => setOpenForm(null)

  const saveContact = (details: ContactDetails) => {
    if (openForm === 'edit') updateContact(selectedContact.id, details)
    else setSelectedId(addContact(details).id)
    closeForm()
  }

  const actions: ToolbarItem[] = [
    {
      icon: <IconPlus aria-hidden stroke={2} />,
      label: 'Add Contact',
      onSelect: () => setOpenForm('add'),
    },
  ]
  // The author's own contact can't be edited.
  if (!selectedContact.isPrimary) {
    actions.unshift({
      icon: <IconPencil aria-hidden stroke={1.8} />,
      label: 'Edit Contact',
      onSelect: () => setOpenForm('edit'),
    })
  }

  return (
    <>
      <WindowLayout
        backdrop={<Poster contact={selectedContact} />}
        sidebar={
          <WindowSidebar
            label="Contacts"
            search={{ label: 'Search contacts', onChange: setQuery, query }}
          >
            {groups.map(({ contacts: group, letter }) => (
              <SidebarSection key={letter} title={letter}>
                {group.map((contact) => (
                  <SidebarRow
                    icon={
                      <ContactAvatar
                        className="size-[22px] text-[9px]"
                        contact={contact}
                        sizes="22px"
                      />
                    }
                    isActive={contact === selectedContact}
                    key={contact.id}
                    label={
                      <>
                        {contact.firstName} <strong>{contact.lastName}</strong>
                      </>
                    }
                    onSelect={() => setSelectedId(contact.id)}
                  />
                ))}
              </SidebarSection>
            ))}
            {groups.length === 0 && (
              <SidebarMessage>No contacts found</SidebarMessage>
            )}
          </WindowSidebar>
        }
        toolbar={['spacer', actions]}
      >
        {/* Its lists let the poster through. */}
        <div className="flex min-h-0 flex-1 [--background:#d9edff] [--cell:rgb(255_255_255/0.6)] [--pressed:rgb(255_255_255/0.85)] [--secondary:#424d5c] dark:[--background:#2c3849] dark:[--cell:rgb(255_255_255/0.09)] dark:[--pressed:rgb(255_255_255/0.16)] dark:[--secondary:#c6cfda] dark:[--tint:#7dbcff]">
          <ScrollView className="px-6 pb-6" key={selectedContact.id}>
            <div className="mx-auto max-w-[440px]">
              <Details contact={selectedContact} />
            </div>
          </ScrollView>
        </div>
      </WindowLayout>

      {openForm && (
        <WindowSheet
          onClose={closeForm}
          title={openForm === 'edit' ? 'Edit Contact' : 'New Contact'}
        >
          <ContactForm
            contact={openForm === 'edit' ? selectedContact : undefined}
            onClose={closeForm}
            onDelete={() => {
              deleteContact(selectedContact.id)
              closeForm()
            }}
            onSave={saveContact}
          />
        </WindowSheet>
      )}
    </>
  )
}

/** What fills the window behind a contact. */
function Poster({ contact }: { contact: Contact }) {
  return (
    <div className="relative size-full bg-linear-to-br from-[#dff1ff] via-[#c7e1fb] to-[#9dc5ed] dark:from-[#303d4f] dark:via-[#263243] dark:to-[#1d2939]">
      {contact.isPrimary && (
        <Image
          alt=""
          className="object-cover opacity-[0.13] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-screen"
          draggable={false}
          fill
          sizes="840px"
          src={poster}
        />
      )}
    </div>
  )
}
