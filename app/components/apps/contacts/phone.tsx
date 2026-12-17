'use client'

import { EmptyState } from '@/app/components/ui/empty-state'
import { List, Row } from '@/app/components/ui/list'
import { NavStack } from '@/app/components/phone/ui/nav-stack'
import { Screen } from '@/app/components/phone/ui/screen'
import { author } from '@/app/data/author'
import { IconPlus, IconSearch } from '@tabler/icons-react'
import { Button, SearchField, Sheet } from 'glisse'
import { useState } from 'react'
import { authorContact, type Contact, getFullName } from './contact'
import { ContactAvatar } from './contact-avatar'
import { ContactDetails } from './contact-details'
import { ContactForm } from './contact-form'
import { groupByLetter, searchContacts, useContacts } from './use-contacts'

export function PhoneContacts() {
  const { addContact, contacts, deleteContact, updateContact } = useContacts()
  const [openId, setOpenId] = useState<string | null>(null)
  const [form, setForm] = useState<'add' | 'edit' | null>(null)
  const openContact = contacts.find(({ id }) => id === openId)

  return (
    <>
      <NavStack
        onBack={() => setOpenId(null)}
        pages={[
          {
            key: 'contacts',
            content: (
              <ContactList
                contacts={contacts}
                onAdd={() => setForm('add')}
                onSelect={({ id }) => setOpenId(id)}
              />
            ),
          },
          ...(openContact
            ? [
                {
                  key: `contact-${openContact.id}`,
                  content: (
                    <ContactPage
                      contact={openContact}
                      onEdit={() => setForm('edit')}
                    />
                  ),
                },
              ]
            : []),
        ]}
      />
      <Sheet
        fullWidth
        onOpenChange={(isOpen) => {
          if (!isOpen) setForm(null)
        }}
        open={form !== null}
        title={form === 'edit' ? 'Edit Contact' : 'New Contact'}
      >
        <div className="px-1 pb-[env(safe-area-inset-bottom)]">
          <ContactForm
            contact={form === 'edit' ? openContact : undefined}
            onClose={() => setForm(null)}
            onDelete={() => {
              if (openContact) deleteContact(openContact.id)
              setOpenId(null)
              setForm(null)
            }}
            onSave={(details) => {
              if (form === 'edit' && openContact) {
                updateContact(openContact.id, details)
              } else {
                setOpenId(addContact(details).id)
              }
              setForm(null)
            }}
          />
        </div>
      </Sheet>
    </>
  )
}

function ContactList({
  contacts,
  onAdd,
  onSelect,
}: {
  contacts: Contact[]
  onAdd: () => void
  onSelect: (contact: Contact) => void
}) {
  const [query, setQuery] = useState('')
  const groups = groupByLetter(searchContacts(contacts, query))

  return (
    <Screen
      actions={
        <Button
          aria-label="Add Contact"
          icon={<IconPlus aria-hidden stroke={2} />}
          onClick={onAdd}
        />
      }
      titlePlace="large"
      title="Contacts"
    >
      <SearchField
        aria-label="Search contacts"
        className="mb-5 w-full! max-w-none!"
        onValueChange={setQuery}
        placeholder="Search"
        value={query}
      />
      {!query && (
        <List>
          <Row
            detail={`${author.role} · My Card`}
            label={author.name}
            labelClass="text-headline font-semibold"
            leading={
              <ContactAvatar
                className="size-15"
                contact={authorContact}
                sizes="60px"
              />
            }
            onPress={() => onSelect(authorContact)}
          />
        </List>
      )}
      {groups.map(({ contacts: group, letter }) => (
        <List header={letter} key={letter}>
          {group.map((contact) => (
            <Row
              key={contact.id}
              label={
                <>
                  {contact.firstName} <strong>{contact.lastName}</strong>
                </>
              }
              leading={
                <ContactAvatar
                  className="size-9 text-[14px]"
                  contact={contact}
                  sizes="36px"
                />
              }
              onPress={() => onSelect(contact)}
            />
          ))}
        </List>
      ))}
      {groups.length === 0 && (
        <EmptyState
          icon={<IconSearch stroke={1.6} />}
          text="Check the spelling or try a new search."
          title={`No Results for “${query}”`}
        />
      )}
    </Screen>
  )
}

function ContactPage({
  contact,
  onEdit,
}: {
  contact: Contact
  onEdit: () => void
}) {
  return (
    <Screen
      actions={!contact.isPrimary && <Button onClick={onEdit}>Edit</Button>}
      title={getFullName(contact)}
      titlePlace="content"
    >
      <ContactDetails contact={contact} />
    </Screen>
  )
}
