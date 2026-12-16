import { IconTrash, IconX } from '@tabler/icons-react'
import { type ComponentProps, type FormEvent, useEffect, useRef } from 'react'
import type { Contact, ContactDetails } from './contact'

const labelClass = 'text-[10px] font-bold text-gray-400 uppercase'

const fieldClass =
  'w-full rounded-lg border border-black/10 bg-gray-50 px-3 py-2 text-[12px] text-gray-800 outline-none focus:border-blue-500 dark:border-white/10 dark:bg-[#1e1e1e] dark:text-white'

function ContactField({
  label,
  ...props
}: ComponentProps<'input'> & { label: string; name: keyof ContactDetails }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className={labelClass}>{label}</span>
      <input className={fieldClass} type="text" {...props} />
    </label>
  )
}

/** Covers the window to edit `contact`, or to add one when there is none. */
export function ContactForm({
  contact,
  onClose,
  onDelete,
  onSave,
}: {
  contact?: Contact
  onClose: () => void
  onDelete: () => void
  onSave: (details: ContactDetails) => void
}) {
  const firstFieldRef = useRef<HTMLInputElement>(null)
  const title = contact ? 'Edit Contact' : 'New Contact'

  useEffect(() => {
    firstFieldRef.current?.focus({ preventScroll: true })
  }, [])

  const saveContact = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const data = new FormData(event.currentTarget)
    const getValue = (name: keyof ContactDetails) => String(data.get(name))
    const firstName = getValue('firstName').trim()
    const lastName = getValue('lastName').trim()
    if (!firstName || !lastName) return

    onSave({
      firstName,
      lastName,
      email: getValue('email'),
      linkedin: getValue('linkedin'),
      github: getValue('github'),
      leetcode: getValue('leetcode'),
      notes: getValue('notes'),
    })
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
      <form
        aria-label={title}
        className="flex max-h-[calc(100%-32px)] w-[380px] flex-col gap-4 rounded-2xl border border-black/10 bg-white p-5 text-gray-800 shadow-2xl dark:border-white/10 dark:bg-[#2a2a2a] dark:text-white"
        onSubmit={saveContact}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-extrabold">{title}</h2>
          <button
            aria-label="Close contact editor"
            className="rounded-full p-1.5 text-gray-500 transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#007aff] dark:text-gray-400 dark:hover:bg-white/10"
            onClick={onClose}
            type="button"
          >
            <IconX aria-hidden size={15} stroke={1.8} />
          </button>
        </div>

        <div className="flex max-h-[390px] flex-1 scrollbar-none flex-col gap-3.5 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-3">
            <ContactField
              defaultValue={contact?.firstName}
              label="First Name"
              name="firstName"
              placeholder="First"
              ref={firstFieldRef}
              required
            />
            <ContactField
              defaultValue={contact?.lastName}
              label="Last Name"
              name="lastName"
              placeholder="Last"
              required
            />
          </div>
          <ContactField
            defaultValue={contact?.email}
            label="Email"
            name="email"
            placeholder="name@example.com"
            type="email"
          />
          <ContactField
            defaultValue={contact?.linkedin}
            label="LinkedIn"
            name="linkedin"
            placeholder="https://linkedin.com/in/..."
            type="url"
          />
          <ContactField
            defaultValue={contact?.github}
            label="GitHub"
            name="github"
            placeholder="https://github.com/..."
            type="url"
          />
          <ContactField
            defaultValue={contact?.leetcode}
            label="LeetCode"
            name="leetcode"
            placeholder="https://leetcode.com/..."
          />
          <label className="flex flex-col gap-1">
            <span className={labelClass}>Notes</span>
            <textarea
              className={`h-20 resize-none ${fieldClass}`}
              defaultValue={contact?.notes}
              name="notes"
              placeholder="Notes about this contact..."
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-black/5 pt-3 dark:border-white/5">
          {contact && (
            <button
              className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold text-red-500 transition hover:bg-red-500/10 focus-visible:outline-2 focus-visible:outline-red-500"
              onClick={onDelete}
              type="button"
            >
              <IconTrash aria-hidden size={14} stroke={1.8} />
              Delete
            </button>
          )}
          <div className="ml-auto flex items-center gap-3">
            <button
              className="rounded-lg px-4 py-2 text-[12px] font-semibold text-gray-600 transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#007aff] dark:text-gray-300 dark:hover:bg-white/5"
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="rounded-lg bg-blue-500 px-4 py-2 text-[12px] font-bold text-white shadow-sm transition hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007aff]"
              type="submit"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
