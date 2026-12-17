import { getReadableUrl } from '@/app/utils/urls'
import {
  IconBrandGithub,
  IconBrandLeetcode,
  IconBrandLinkedin,
  IconMailFilled,
  type TablerIcon,
} from '@tabler/icons-react'
import { type Contact, getGreetingLink } from './contact'

const newTabProps = { rel: 'noopener noreferrer', target: '_blank' }

export const getLinkProps = (href: string) =>
  href.startsWith('mailto:') ? { href } : { href, ...newTabProps }

interface ContactLink {
  title: string
  text: string
  href: string
  icon: TablerIcon
}

/** Every way to reach a contact that has been filled in. */
export const getContactLinks = (contact: Contact): ContactLink[] =>
  [
    {
      title: 'Mail',
      text: contact.email,
      href: getGreetingLink(contact),
      icon: IconMailFilled,
    },
    {
      title: 'LinkedIn',
      text: getReadableUrl(contact.linkedin),
      href: contact.linkedin,
      icon: IconBrandLinkedin,
    },
    {
      title: 'GitHub',
      text: getReadableUrl(contact.github),
      href: contact.github,
      icon: IconBrandGithub,
    },
    {
      title: 'LeetCode',
      text: getReadableUrl(contact.leetcode),
      href: contact.leetcode,
      icon: IconBrandLeetcode,
    },
  ].filter(({ href }) => href)
