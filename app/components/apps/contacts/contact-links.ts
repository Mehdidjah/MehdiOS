import {
  IconBrandGithub,
  IconBrandLeetcode,
  IconBrandLinkedin,
  IconMail,
  type TablerIcon,
} from '@tabler/icons-react'
import { type Contact, getFullName, getGreetingLink } from './contact'

const newTabProps = { rel: 'noopener noreferrer', target: '_blank' }

export const getLinkProps = (href: string) =>
  href.startsWith('mailto:') ? { href } : { href, ...newTabProps }

interface ContactLink {
  label: string
  text: string
  href: string
  icon: TablerIcon
  title: string
  description: string
}

/** Every way to reach a contact that has been filled in. */
export const getContactLinks = (contact: Contact): ContactLink[] => {
  const name = getFullName(contact)

  return [
    {
      label: 'home',
      text: contact.email,
      href: getGreetingLink(contact),
      icon: IconMail,
      title: 'Mail',
      description: `Email ${name}`,
    },
    {
      label: 'work',
      text: 'LinkedIn',
      href: contact.linkedin,
      icon: IconBrandLinkedin,
      title: 'LinkedIn',
      description: `Open ${name} on LinkedIn`,
    },
    {
      label: 'work',
      text: 'GitHub',
      href: contact.github,
      icon: IconBrandGithub,
      title: 'GitHub',
      description: `Open ${name} on GitHub`,
    },
    {
      label: 'profile',
      text: 'LeetCode',
      href: contact.leetcode,
      icon: IconBrandLeetcode,
      title: 'LeetCode',
      description: 'Open LeetCode profile',
    },
  ].filter(({ href }) => href)
}
