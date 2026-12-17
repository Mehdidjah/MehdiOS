import { Button } from 'glisse'
import type { ReactNode } from 'react'
import type { Contact, ContactDetails } from './contact'
import { contactFields, readContactForm } from './contact-fields'

const inputClass =
  'phone:h-[52px] h-9 w-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-secondary'

function FieldGroup({ children }: { children: ReactNode }) {
  return (
    <div className="phone:mb-4 phone:rounded-[22px] *:not-last:border-separator mb-3 overflow-hidden rounded-[14px] bg-(--lg-within) *:not-last:border-b">
      {children}
    </div>
  )
}

function Field({ children, label }: { children: ReactNode; label: string }) {
  return (
    <label
      aria-label={label}
      className="phone:mx-4 text-body mx-3.5 flex items-center"
    >
      {children}
    </label>
  )
}

/** Edits `contact`, or adds one when there is none. It sits on glass. */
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
  return (
    // A new key fills the form in again for another contact.
    <form
      key={contact?.id ?? 'new'}
      onSubmit={(event) => {
        event.preventDefault()
        const details = readContactForm(event.currentTarget)
        if (details) onSave(details)
      }}
    >
      <FieldGroup>
        <Field label="First name">
          <input
            autoComplete="off"
            className={inputClass}
            defaultValue={contact?.firstName}
            name="firstName"
            placeholder="First name"
            required
            type="text"
          />
        </Field>
        <Field label="Last name">
          <input
            autoComplete="off"
            className={inputClass}
            defaultValue={contact?.lastName}
            name="lastName"
            placeholder="Last name"
            required
            type="text"
          />
        </Field>
      </FieldGroup>
      <FieldGroup>
        {contactFields.map(({ label, name, placeholder, type }) => (
          <Field key={name} label={label}>
            <span aria-hidden className="phone:w-[88px] w-[72px] shrink-0">
              {label}
            </span>
            <input
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              className={inputClass}
              defaultValue={contact?.[name]}
              name={name}
              placeholder={placeholder}
              type={type}
            />
          </Field>
        ))}
      </FieldGroup>
      <FieldGroup>
        <Field label="Notes">
          <textarea
            className={`${inputClass} phone:min-h-[76px] phone:py-3.5 field-sizing-content h-auto! min-h-[58px] resize-none py-2.5 leading-normal`}
            defaultValue={contact?.notes}
            name="notes"
            placeholder="Notes"
            rows={2}
          />
        </Field>
      </FieldGroup>
      <div className="phone:gap-3 grid auto-cols-fr grid-flow-col gap-2">
        {contact && (
          <Button destructive onClick={onDelete}>
            Delete
          </Button>
        )}
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="filled">
          Save
        </Button>
      </div>
    </form>
  )
}
