import { TextArea } from '@/app/components/ui/text-area'
import { IconTrash, IconX } from '@tabler/icons-react'
import { Button, Glass, Input, type InputProps } from 'glisse'
import { type FormEvent, type Ref, useEffect, useRef } from 'react'
import type { Contact, ContactDetails } from './contact'

const labelClass = 'px-3 text-[11px] font-semibold text-(--lg-muted)'

function ContactField({
  label,
  ...props
}: InputProps & {
  label: string
  name: keyof ContactDetails
  ref?: Ref<HTMLInputElement>
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className={labelClass}>{label}</span>
      <Input size="md" type="text" {...props} />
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
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <Glass
        className="flex max-h-full w-[380px] rounded-[26px] text-(--lg-foreground)"
        variant="regular"
      >
        <form
          aria-label={title}
          className="flex min-h-0 w-full flex-col gap-4 p-5"
          onSubmit={saveContact}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold">{title}</h2>
            <Button
              aria-label="Close contact editor"
              icon={<IconX aria-hidden stroke={1.8} />}
              onClick={onClose}
              size="sm"
            />
          </div>

          <div className="-mx-1 flex min-h-0 flex-1 scrollbar-none flex-col gap-3.5 overflow-y-auto px-1 py-0.5">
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
              <TextArea
                className="h-20 [&>textarea]:h-full"
                defaultValue={contact?.notes}
                name="notes"
                placeholder="Notes about this contact..."
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            {contact && (
              <Button
                destructive
                icon={<IconTrash aria-hidden stroke={1.8} />}
                onClick={onDelete}
                size="md"
              >
                Delete
              </Button>
            )}
            <div className="ml-auto flex items-center gap-2">
              <Button onClick={onClose} size="md">
                Cancel
              </Button>
              <Button size="md" type="submit" variant="filled">
                Save
              </Button>
            </div>
          </div>
        </form>
      </Glass>
    </div>
  )
}
