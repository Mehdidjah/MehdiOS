import { author } from '@/app/data/author'
import { getMailLink } from '@/app/utils/urls'
import { type FormEvent, useState } from 'react'

/** How long the form stays locked while the mail app opens. */
const MAIL_APP_DELAY_MS = 500

/** The message being written. It is sent with the visitor's mail app. */
export function useDraft() {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [isSending, setIsSending] = useState(false)
  const trimmedSubject = subject.trim()
  const trimmedBody = body.trim()
  const canSend = Boolean(trimmedSubject && trimmedBody)

  const clear = () => {
    setSubject('')
    setBody('')
  }

  const send = (event: FormEvent) => {
    event.preventDefault()
    if (!canSend) return

    setIsSending(true)
    window.location.assign(
      getMailLink(author.email, trimmedSubject, trimmedBody)
    )
    window.setTimeout(() => {
      clear()
      setIsSending(false)
    }, MAIL_APP_DELAY_MS)
  }

  return {
    body,
    canSend,
    clear,
    isSending,
    /** The line below the name in the list of conversations. */
    preview: trimmedBody || trimmedSubject || 'Start a conversation',
    send,
    setBody,
    setSubject,
    subject,
  }
}
