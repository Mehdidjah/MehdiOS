import type { ContactDetails } from './contact'

interface ContactFieldOptions {
  label: string
  name: 'email' | 'linkedin' | 'github' | 'leetcode'
  placeholder: string
  type: 'email' | 'text' | 'url'
}

/** The fields of the form between the name and the notes. */
export const contactFields: ContactFieldOptions[] = [
  {
    label: 'Email',
    name: 'email',
    placeholder: 'name@example.com',
    type: 'email',
  },
  {
    label: 'LinkedIn',
    name: 'linkedin',
    placeholder: 'https://linkedin.com/in/...',
    type: 'url',
  },
  {
    label: 'GitHub',
    name: 'github',
    placeholder: 'https://github.com/...',
    type: 'url',
  },
  {
    label: 'LeetCode',
    name: 'leetcode',
    placeholder: 'https://leetcode.com/...',
    type: 'text',
  },
]

/** What was typed in the form. Null while the name is not complete. */
export const readContactForm = (
  form: HTMLFormElement
): ContactDetails | null => {
  const data = new FormData(form)
  const getValue = (name: keyof ContactDetails) => String(data.get(name))
  const firstName = getValue('firstName').trim()
  const lastName = getValue('lastName').trim()
  if (!firstName || !lastName) return null

  return {
    firstName,
    lastName,
    email: getValue('email'),
    linkedin: getValue('linkedin'),
    github: getValue('github'),
    leetcode: getValue('leetcode'),
    notes: getValue('notes'),
  }
}
