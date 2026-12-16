import { useStoredState } from '@/app/hooks/use-stored-state'
import { nanoid } from '@reduxjs/toolkit'
import {
  authorContact,
  type Contact,
  type ContactDetails,
  getFullName,
  getLetter,
} from './contact'

/** Always lists the author as written in the code, not as saved. */
const restoreContacts = (saved: unknown) => {
  const contacts = Array.isArray(saved) ? (saved as Contact[]) : []
  return [
    authorContact,
    ...contacts.filter(({ id }) => id !== authorContact.id),
  ]
}

/** The author and the contacts kept in the visitor's browser. */
export function useContacts() {
  const [contacts, setContacts] = useStoredState(
    'mehdios_contacts_v1',
    restoreContacts
  )

  return {
    contacts,
    addContact: (details: ContactDetails) => {
      const contact: Contact = { ...details, id: nanoid() }
      setContacts([...contacts, contact])
      return contact
    },
    updateContact: (id: string, details: ContactDetails) =>
      setContacts(
        contacts.map((contact) =>
          contact.id === id ? { ...contact, ...details } : contact
        )
      ),
    deleteContact: (id: string) =>
      setContacts(contacts.filter((contact) => contact.id !== id)),
  }
}

export const searchContacts = (contacts: Contact[], query: string) => {
  const search = query.trim().toLowerCase()

  return contacts.filter((contact) =>
    `${getFullName(contact)} ${contact.email} ${contact.notes}`
      .toLowerCase()
      .includes(search)
  )
}

/** Groups contacts by the letter they are listed under. */
export const groupByLetter = (contacts: Contact[]) =>
  [...new Set(contacts.map(getLetter))].sort().map((letter) => ({
    letter,
    contacts: contacts.filter((contact) => getLetter(contact) === letter),
  }))
