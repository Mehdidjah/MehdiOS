import authorPoster from '@/public/assets/images/author2.webp'
import goku from '@/public/assets/images/goku.webp'
import {
  IconBrandGithub,
  IconBrandLeetcode,
  IconBrandLinkedin,
  IconChevronRight,
  IconMail,
  IconMessageCircleFilled,
  type TablerIcon,
} from '@tabler/icons-react'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { type Contact, getFullName, getGreetingLink } from './contact'
import { ContactAvatar } from './contact-avatar'

const newTabProps = { rel: 'noopener noreferrer', target: '_blank' }

const getLinkProps = (href: string) =>
  href.startsWith('mailto:') ? { href } : { href, ...newTabProps }

const actionClass =
  'flex size-10 items-center justify-center rounded-full border border-black/10 bg-black/10 text-slate-800 shadow-md backdrop-blur-md transition hover:bg-black/15 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007aff] dark:border-white/20 dark:bg-white/15 dark:text-white dark:hover:bg-white/25'

const panelClass =
  'w-full rounded-2xl border border-black/5 bg-black/5 text-slate-800 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-white'

/** A round button under the name, disabled when the contact has no link. */
function ContactAction({
  children,
  href,
  label,
}: {
  children: ReactNode
  href: string
  label: string
}) {
  if (!href) {
    return (
      <button
        aria-label={`${label} unavailable`}
        className={`${actionClass} cursor-not-allowed opacity-40`}
        disabled
        title={`${label} unavailable`}
        type="button"
      >
        {children}
      </button>
    )
  }

  return (
    <a
      aria-label={label}
      className={actionClass}
      title={label}
      {...getLinkProps(href)}
    >
      {children}
    </a>
  )
}

function DetailRow({
  action,
  children,
  label,
}: {
  action?: ReactNode
  children: ReactNode
  label: string
}) {
  return (
    <div className="flex items-center justify-between border-black/5 not-first:border-t not-first:pt-2 dark:border-white/5">
      <div className="flex min-w-0 flex-col">
        <span className="text-[10px] font-semibold tracking-wider text-slate-800/60 uppercase dark:text-white/60">
          {label}
        </span>
        {children}
      </div>
      {action}
    </div>
  )
}

interface ContactLink {
  label: string
  text: string
  href: string
  icon: TablerIcon
  title: string
  description: string
}

const getContactLinks = (contact: Contact): ContactLink[] => {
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

export function ContactCard({ contact }: { contact: Contact }) {
  const mailLink = getGreetingLink(contact)

  return (
    <article className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[16px] bg-gradient-to-br from-[#dff1ff] via-[#c7e1fb] to-[#9dc5ed] p-6 text-slate-800 shadow-xl dark:from-[#303d4f] dark:via-[#263243] dark:to-[#1d2939] dark:text-white">
      {contact.isPrimary && (
        <>
          <Image
            alt=""
            className="object-cover opacity-[0.13] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-screen"
            fill
            sizes="395px"
            src={goku}
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/10" />
        </>
      )}

      <div className="z-10 flex shrink-0 flex-col items-center pt-6">
        <span className="mb-4 rounded-full bg-black/5 p-1.5 shadow-2xl backdrop-blur-md dark:bg-white/20">
          <ContactAvatar className="text-3xl" contact={contact} size={112} />
        </span>
        <h1 className="mb-4 text-center text-[32px] font-bold tracking-wide drop-shadow-sm select-text">
          {getFullName(contact)}
        </h1>
        <div className="mb-2 flex items-center justify-center gap-4">
          <ContactAction href={mailLink} label="Message">
            <IconMessageCircleFilled aria-hidden size={16} />
          </ContactAction>
          <ContactAction href={contact.linkedin} label="LinkedIn">
            <IconBrandLinkedin aria-hidden size={16} stroke={1.8} />
          </ContactAction>
          <ContactAction href={contact.github} label="GitHub">
            <IconBrandGithub aria-hidden size={16} stroke={1.8} />
          </ContactAction>
          <ContactAction href={mailLink} label="Email">
            <IconMail aria-hidden size={16} stroke={1.8} />
          </ContactAction>
        </div>
      </div>

      <div className="z-10 mt-4 flex flex-1 scrollbar-none flex-col gap-3 overflow-y-auto pr-1 select-text">
        <div
          className={`flex items-center justify-between px-4 py-2.5 ${panelClass}`}
        >
          <div className="flex items-center gap-3">
            <ContactAvatar
              className="border border-black/10 bg-clip-padding text-[8px] dark:border-white/30"
              contact={contact}
              photo={authorPoster}
              size={24}
            />
            <span className="text-[12px] font-semibold">
              Contact Photo &amp; Poster
            </span>
          </div>
          <IconChevronRight aria-hidden className="opacity-70" size={14} />
        </div>

        <div className={`flex flex-col gap-3.5 p-4 text-[12px] ${panelClass}`}>
          {getContactLinks(contact).map(
            ({ description, href, icon: Icon, label, text, title }) => (
              <DetailRow
                action={
                  <a
                    aria-label={description}
                    className="ml-3 flex size-8 shrink-0 items-center justify-center rounded-full border border-black/10 bg-black/5 shadow-sm transition hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-[#007aff] dark:border-white/20 dark:bg-white/10 dark:hover:bg-white/20"
                    title={title}
                    {...getLinkProps(href)}
                  >
                    <Icon aria-hidden size={13} stroke={1.8} />
                  </a>
                }
                key={title}
                label={label}
              >
                <span className="mt-0.5 truncate font-medium">{text}</span>
              </DetailRow>
            )
          )}

          {contact.notes && (
            <DetailRow label="Notes">
              <span className="mt-0.5 leading-relaxed text-slate-800/90 dark:text-white/90">
                {contact.notes}
              </span>
            </DetailRow>
          )}
        </div>
      </div>
    </article>
  )
}
