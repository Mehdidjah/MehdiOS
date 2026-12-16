import { author } from '@/app/data/author'
import { getMailLink } from '@/app/utils/urls'

export interface ContactDetails {
  firstName: string
  lastName: string
  email: string
  linkedin: string
  github: string
  leetcode: string
  notes: string
}

export interface Contact extends ContactDetails {
  id: string
  /** The author's own contact, which can't be edited. */
  isPrimary?: boolean
}

const ABOUT_ME =
  "Hey there! I'm Mehdi, a skilled front-end developer from Algeria who genuinely loves building beautiful and interactive web experiences. I have a strong passion for coding, problem-solving, and creating smooth, high-performance interfaces. I enjoy mastering modern web technologies like React and Next.js and bringing projects to life with motion design. Currently, I'm collaborating with Thinkercare Group, where I get to combine my creativity and technical skills every day."

const PERSONAL_NOTE =
  'Beyond coding, I enjoy traveling, trying different foods, swimming, hiking in nature, and occasionally diving into a good book.'

export const authorContact: Contact = {
  id: 'mehdi',
  isPrimary: true,
  firstName: author.firstName,
  lastName: author.lastName,
  email: author.email,
  linkedin: author.linkedin,
  github: `${author.github}?tab=repositories`,
  leetcode: '#',
  notes: `${ABOUT_ME} ${PERSONAL_NOTE}`,
}

export const getFullName = ({ firstName, lastName }: Contact) =>
  `${firstName} ${lastName}`.trim()

/** The letter a contact is listed under. */
export const getLetter = ({ firstName, lastName }: Contact) =>
  (lastName || firstName || '#').charAt(0).toUpperCase()

export const getGreetingLink = ({ email, firstName }: Contact) =>
  email && getMailLink(email, `Hello ${firstName}`, `Hi ${firstName},`)
