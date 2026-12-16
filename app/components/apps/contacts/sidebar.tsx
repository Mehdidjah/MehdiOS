import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { IconLayoutSidebarLeftCollapse } from '@tabler/icons-react'
import { type Contact, getLetter } from './contact'
import { ContactAvatar } from './contact-avatar'

export const sidebarToggleClass =
  'flex size-7 items-center justify-center rounded-full border border-black/[0.05] text-gray-600 transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#007aff] dark:border-white/5 dark:text-gray-400 dark:hover:bg-white/5'

function ContactButton({
  contact,
  isSelected,
  onClick,
}: {
  contact: Contact
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <button
      aria-current={isSelected}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition focus-visible:outline-2 focus-visible:outline-[#007aff] ${
        isSelected
          ? 'bg-[#007aff] text-white shadow-sm'
          : 'text-gray-700 hover:bg-black/[0.03] dark:text-white dark:hover:bg-white/5'
      }`}
      onClick={onClick}
      type="button"
    >
      <ContactAvatar className="text-[11px]" contact={contact} size={32} />
      <span className="truncate text-[13px]">
        {contact.firstName} <strong>{contact.lastName}</strong>
      </span>
    </button>
  )
}

export function Sidebar({
  contacts,
  onHide,
  onSelect,
  selectedContact,
}: {
  contacts: Contact[]
  onHide: () => void
  onSelect: (contact: Contact) => void
  selectedContact: Contact
}) {
  const letters = [...new Set(contacts.map(getLetter))].sort()

  return (
    <aside className="flex w-1/2 shrink-0 flex-col border-r border-black/[0.08] bg-[#f6f6f6] dark:border-white/10 dark:bg-[#1e1e1e]">
      <WindowDragArea className="flex h-12 shrink-0 items-center justify-between px-4">
        <WindowControls />
        <button
          aria-label="Hide Contacts sidebar"
          className={sidebarToggleClass}
          onClick={onHide}
          title="Hide Sidebar"
          type="button"
        >
          <IconLayoutSidebarLeftCollapse aria-hidden size={15} stroke={1.7} />
        </button>
      </WindowDragArea>

      <div className="flex-1 scrollbar-none overflow-y-auto px-2 pb-4">
        {letters.map((letter) => (
          <section className="mb-4" key={letter}>
            <h2 className="px-3 py-1 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
              {letter}
            </h2>
            <div className="mt-0.5 space-y-0.5">
              {contacts
                .filter((contact) => getLetter(contact) === letter)
                .map((contact) => (
                  <ContactButton
                    contact={contact}
                    isSelected={contact === selectedContact}
                    key={contact.id}
                    onClick={() => onSelect(contact)}
                  />
                ))}
            </div>
          </section>
        ))}

        {contacts.length === 0 && (
          <p className="mt-10 text-center text-xs text-gray-400">
            No contacts found
          </p>
        )}
      </div>
    </aside>
  )
}
