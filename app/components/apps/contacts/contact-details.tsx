import { List, Row } from '@/app/components/ui/list'
import { author } from '@/app/data/author'
import { openWindow } from '@/app/features/windows'
import { useDispatch } from '@/app/store'
import { IconMessageCircleFilled } from '@tabler/icons-react'
import { type Contact, getFullName } from './contact'
import { ContactAvatar } from './contact-avatar'
import { getContactLinks, getLinkProps } from './contact-links'

const actionClass =
  'phone:h-[62px] phone:gap-1 phone:rounded-[20px] phone:text-[12px] phone:[&_svg]:size-6 flex h-[50px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[14px] bg-cell text-caption font-medium transition-[background-color] duration-150 hover:bg-pressed focus-visible:outline-2 focus-visible:outline-tint active:bg-pressed [&_svg]:size-5 [&_svg]:text-tint'

/** Who a contact is, and every way to reach them. */
export function ContactDetails({ contact }: { contact: Contact }) {
  const dispatch = useDispatch()
  const links = getContactLinks(contact)

  return (
    <>
      <div className="flex flex-col items-center pb-5 text-center">
        <ContactAvatar
          className="phone:size-32 phone:text-[44px] size-28 text-[38px]"
          contact={contact}
          sizes="128px"
        />
        <h1 className="phone:pt-4 phone:text-[30px] text-large-title pt-3 font-bold text-balance select-text">
          {getFullName(contact)}
        </h1>
        {contact.isPrimary && (
          <p className="text-body text-secondary">{author.role}</p>
        )}
      </div>

      <div className="phone:mb-7 phone:gap-2.5 mb-5 grid auto-cols-fr grid-flow-col gap-2">
        {contact.isPrimary && (
          <button
            className={actionClass}
            onClick={() => dispatch(openWindow('messages'))}
            type="button"
          >
            <IconMessageCircleFilled aria-hidden />
            Message
          </button>
        )}
        {links.map(({ href, icon: Icon, title }) => (
          <a
            className={actionClass}
            draggable={false}
            key={title}
            {...getLinkProps(href)}
          >
            <Icon aria-hidden stroke={1.8} />
            {title}
          </a>
        ))}
      </div>

      {links.length > 0 && (
        <List>
          {links.map(({ href, text, title }) => (
            <Row detail={text} href={href} key={title} label={title} />
          ))}
        </List>
      )}

      {contact.notes && (
        <List header="Notes">
          <p className="phone:px-4 phone:py-3.5 text-body px-3.5 py-3 leading-relaxed text-pretty select-text">
            {contact.notes}
          </p>
        </List>
      )}
    </>
  )
}
