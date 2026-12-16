'use client'

import { EmptyState } from '@/app/components/phone/ui/empty-state'
import { List, Row } from '@/app/components/phone/ui/list'
import { NavStack } from '@/app/components/phone/ui/nav-stack'
import { Screen } from '@/app/components/phone/ui/screen'
import { author } from '@/app/data/author'
import { openWindow } from '@/app/features/windows'
import { useDispatch } from '@/app/store'
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconMailFilled,
  IconMessageCircleFilled,
  IconPlus,
  IconSearch,
} from '@tabler/icons-react'
import { Button, SearchField, Sheet } from 'glisse'
import { type ReactNode, useState } from 'react'
import { authorContact, type Contact, getFullName } from './contact'
import { ContactAvatar } from './contact-avatar'
import { contactFields, readContactForm } from './contact-fields'
import { getContactLinks, getLinkProps } from './contact-links'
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
      <ContactSheet
        contact={form === 'edit' ? openContact : undefined}
        isOpen={form !== null}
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
            labelClass="text-[20px] font-semibold"
            leading={
              <ContactAvatar className="" contact={authorContact} size={60} />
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
                  className="text-[14px]"
                  contact={contact}
                  size={36}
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

const actionClass =
  'flex h-[62px] flex-col items-center justify-center gap-1 rounded-[20px] bg-(--ios-cell) text-[12px] font-medium text-(--ios-tint) transition-[background-color] duration-150 active:bg-(--ios-pressed) focus-visible:outline-2 focus-visible:outline-(--ios-tint)'

function ActionLink({
  children,
  href,
  label,
}: {
  children: ReactNode
  href: string
  label: string
}) {
  return (
    <a className={actionClass} draggable={false} {...getLinkProps(href)}>
      {children}
      {label}
    </a>
  )
}

function ContactPage({
  contact,
  onEdit,
}: {
  contact: Contact
  onEdit: () => void
}) {
  const dispatch = useDispatch()
  // The author has no LeetCode page yet, only a placeholder for its link.
  const links = getContactLinks(contact).filter(({ href }) => href !== '#')
  const findLink = (title: string) =>
    links.find((link) => link.title === title)?.href
  const mail = findLink('Mail')
  const linkedin = findLink('LinkedIn')
  const github = findLink('GitHub')

  return (
    <Screen
      actions={!contact.isPrimary && <Button onClick={onEdit}>Edit</Button>}
      title={getFullName(contact)}
      titlePlace="content"
    >
      <div className="flex flex-col items-center pb-5 text-center">
        <ContactAvatar className="text-[44px]" contact={contact} size={128} />
        <h1 className="pt-4 text-[30px] leading-9 font-bold">
          {getFullName(contact)}
        </h1>
        {contact.isPrimary && (
          <p className="pt-1 text-[17px] text-(--ios-secondary)">
            {author.role}
          </p>
        )}
      </div>

      <div className="mb-7 grid auto-cols-fr grid-flow-col gap-2.5">
        {contact.isPrimary && (
          <button
            className={actionClass}
            onClick={() => dispatch(openWindow('messages'))}
            type="button"
          >
            <IconMessageCircleFilled aria-hidden className="size-6" />
            message
          </button>
        )}
        {mail && (
          <ActionLink href={mail} label="mail">
            <IconMailFilled aria-hidden className="size-6" />
          </ActionLink>
        )}
        {linkedin && (
          <ActionLink href={linkedin} label="LinkedIn">
            <IconBrandLinkedin aria-hidden className="size-6" stroke={1.8} />
          </ActionLink>
        )}
        {github && (
          <ActionLink href={github} label="GitHub">
            <IconBrandGithub aria-hidden className="size-6" stroke={1.8} />
          </ActionLink>
        )}
      </div>

      {links.length > 0 && (
        <List>
          {links.map(({ href, label, text, title }) => (
            <Row detail={label} href={href} key={title} label={text} />
          ))}
        </List>
      )}

      {contact.notes && (
        <List header="Notes">
          <p className="px-4 py-3.5 text-[17px] leading-6 select-text">
            {contact.notes}
          </p>
        </List>
      )}
    </Screen>
  )
}

const inputClass =
  'h-[52px] w-full min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-(--ios-secondary)'

/** Adds a contact, or edits the one it is given. */
function ContactSheet({
  contact,
  isOpen,
  onClose,
  onDelete,
  onSave,
}: {
  contact?: Contact
  isOpen: boolean
  onClose: () => void
  onDelete: () => void
  onSave: (details: NonNullable<ReturnType<typeof readContactForm>>) => void
}) {
  return (
    <Sheet
      fullWidth
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      open={isOpen}
      title={contact ? 'Edit Contact' : 'New Contact'}
    >
      {/* A new key fills the form in again for another contact. */}
      <form
        className="px-1 pb-[env(safe-area-inset-bottom)]"
        key={contact?.id ?? 'new'}
        onSubmit={(event) => {
          event.preventDefault()
          const details = readContactForm(event.currentTarget)
          if (details) onSave(details)
        }}
      >
        <FormList>
          <FormField label="First name">
            <input
              autoComplete="off"
              className={inputClass}
              defaultValue={contact?.firstName}
              name="firstName"
              placeholder="First name"
              required
              type="text"
            />
          </FormField>
          <FormField label="Last name">
            <input
              autoComplete="off"
              className={inputClass}
              defaultValue={contact?.lastName}
              name="lastName"
              placeholder="Last name"
              required
              type="text"
            />
          </FormField>
        </FormList>
        <FormList>
          {contactFields.map(({ label, name, placeholder, type }) => (
            <FormField key={name} label={label}>
              <span aria-hidden className="w-[88px] shrink-0">
                {label}
              </span>
              <input
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
                className={inputClass}
                defaultValue={contact?.[name]}
                name={name}
                placeholder={placeholder}
                type={type}
              />
            </FormField>
          ))}
        </FormList>
        <FormList>
          <FormField label="Notes">
            <textarea
              className={`${inputClass} field-sizing-content h-auto! min-h-[76px] resize-none py-3.5 leading-6`}
              defaultValue={contact?.notes}
              name="notes"
              placeholder="Notes"
              rows={2}
            />
          </FormField>
        </FormList>
        <div className="grid auto-cols-fr grid-flow-col gap-3">
          <Button onClick={onClose}>Cancel</Button>
          {contact && (
            <Button destructive onClick={onDelete}>
              Delete
            </Button>
          )}
          <Button type="submit" variant="filled">
            Save
          </Button>
        </div>
      </form>
    </Sheet>
  )
}

function FormList({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 overflow-hidden rounded-[22px] bg-(--lg-within) *:not-last:border-b *:not-last:border-(--ios-separator)">
      {children}
    </div>
  )
}

function FormField({
  children,
  label,
}: {
  children: ReactNode
  label: string
}) {
  return (
    <label aria-label={label} className="mx-4 flex items-center text-[17px]">
      {children}
    </label>
  )
}
