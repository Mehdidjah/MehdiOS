'use client'

import { author } from '@/app/data/author'
import { getMailLink } from '@/app/utils/urls'
import {
  IconChevronDown,
  IconCirclePlus,
  IconEdit,
  IconMail,
  IconMicrophone,
  IconMoodSmile,
  IconSend2,
  IconVideo,
} from '@tabler/icons-react'
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Avatar } from './avatar'
import { Sidebar } from './sidebar'

/** How long the form stays locked while the mail app opens. */
const MAIL_APP_DELAY_MS = 500

const welcomeMessages = [
  'Hi, I’m Mehdi, a front-end developer from Algeria.',
  'Have a project or an idea in mind? Write your subject and message below.',
]

const composerButtonClass =
  'mb-1 flex size-7 items-center justify-center rounded-full text-gray-600 transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#007aff] dark:text-gray-300 dark:hover:bg-white/5'

const submitOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
  if (event.key !== 'Enter' || event.shiftKey) return

  event.preventDefault()
  event.currentTarget.form?.requestSubmit()
}

/** Writes an email to the author, opened in the visitor's mail app. */
export function Messages() {
  const subjectRef = useRef<HTMLInputElement>(null)
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const trimmedSubject = subject.trim()
  const trimmedBody = body.trim()

  const focusSubject = () => subjectRef.current?.focus({ preventScroll: true })

  const clearDraft = () => {
    setSubject('')
    setBody('')
  }

  const composeMessage = () => {
    clearDraft()
    focusSubject()
  }

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!trimmedSubject || !trimmedBody) return

    setIsSubmitting(true)
    window.location.assign(
      getMailLink(author.email, trimmedSubject, trimmedBody)
    )
    window.setTimeout(() => {
      clearDraft()
      setIsSubmitting(false)
    }, MAIL_APP_DELAY_MS)
  }

  useEffect(() => {
    subjectRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="flex h-full w-full overflow-hidden rounded-[inherit] bg-white text-[13px] text-gray-800 select-none dark:bg-[#1e1e1e] dark:text-white">
      <Sidebar
        onCompose={composeMessage}
        onSelect={focusSubject}
        preview={trimmedBody || trimmedSubject || 'Start a conversation'}
      />

      <main className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#e5e5e5] bg-white px-6 select-none dark:border-white/10 dark:bg-[#1e1e1e]">
          <button
            aria-label="New Message"
            className="flex size-9 items-center justify-center rounded-full border border-black/5 bg-black/[0.04] text-gray-700 transition hover:bg-black/[0.08] focus-visible:outline-2 focus-visible:outline-[#007aff] dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-300 dark:hover:bg-white/[0.08]"
            onClick={composeMessage}
            title="New Message"
            type="button"
          >
            <IconEdit aria-hidden size={16} stroke={1.8} />
          </button>

          <div className="flex flex-col items-center py-1">
            <Avatar
              className="border border-black/5 bg-[#d9efff] shadow-sm dark:border-white/10"
              size={34}
            />
            <span className="mt-1 flex items-center gap-0.5 rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-medium text-gray-700 dark:bg-white/[0.05] dark:text-gray-300">
              {author.name}
              <IconChevronDown
                aria-hidden
                className="text-gray-400 dark:text-gray-500"
                size={10}
              />
            </span>
          </div>

          <button
            aria-label="FaceTime video call unavailable"
            className="flex size-9 cursor-not-allowed items-center justify-center rounded-full border border-black/5 bg-black/[0.04] text-gray-400 opacity-65 dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-500"
            disabled
            title="FaceTime unavailable"
            type="button"
          >
            <IconVideo aria-hidden size={16} stroke={1.8} />
          </button>
        </header>

        <div
          aria-label={`Conversation with ${author.name}`}
          className="flex-1 scrollbar-none space-y-4 overflow-y-auto px-6 py-4 select-text"
          role="log"
        >
          <div className="mb-1 flex justify-center">
            <span className="rounded-full bg-black/[0.04] px-2.5 py-1 text-[10px] font-medium text-gray-400 dark:bg-white/[0.05]">
              Portfolio contact
            </span>
          </div>

          {welcomeMessages.map((message) => (
            <div className="flex items-start" key={message}>
              <p className="max-w-[72%] rounded-2xl rounded-bl-xs bg-[#e9e9eb] px-3.5 py-2 text-[12.3px] leading-relaxed text-black dark:bg-[#3a3a3c] dark:text-white">
                {message}
              </p>
            </div>
          ))}

          {trimmedBody && (
            <div className="flex flex-col items-end">
              <p className="max-w-[72%] rounded-2xl rounded-br-xs bg-[#007aff] px-3.5 py-2 text-[12.3px] leading-relaxed whitespace-pre-wrap text-white">
                {body}
              </p>
              <span className="mt-1 mr-1 text-[9px] text-gray-400">Draft</span>
            </div>
          )}
        </div>

        <form
          className="shrink-0 border-t border-[#e5e5e5] bg-white px-4 py-2.5 dark:border-white/10 dark:bg-[#1e1e1e]"
          onSubmit={sendMessage}
        >
          <label className="mb-2 flex items-center gap-2 border-b border-black/[0.06] pb-2 dark:border-white/[0.08]">
            <IconMail
              aria-hidden
              className="shrink-0 text-gray-400"
              size={14}
            />
            <span className="text-[11px] font-medium text-gray-400">
              Subject
            </span>
            <input
              aria-label="Email subject"
              className="min-w-0 flex-1 bg-transparent text-[12px] text-gray-800 outline-none placeholder:text-gray-400 dark:text-white"
              disabled={isSubmitting}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="What would you like to discuss?"
              ref={subjectRef}
              required
              type="text"
              value={subject}
            />
          </label>

          <div className="flex items-end gap-2.5">
            <button
              aria-label="Add attachment"
              className={composerButtonClass}
              title="Add attachment"
              type="button"
            >
              <IconCirclePlus aria-hidden size={17} stroke={1.8} />
            </button>

            <label className="flex min-h-9 flex-1 items-center rounded-[18px] border border-[#dcdcdc] bg-[#fcfcfc] px-3.5 py-1.5 focus-within:border-blue-400 focus-within:bg-white focus-within:ring-1 focus-within:ring-blue-400 dark:border-white/15 dark:bg-[#1e1e1e] dark:focus-within:border-blue-500 dark:focus-within:ring-blue-500">
              <textarea
                aria-label="Email message body"
                className="max-h-24 min-h-[18px] w-full resize-none bg-transparent text-[12.3px] leading-[18px] text-inherit outline-none placeholder:text-gray-400"
                disabled={isSubmitting}
                onChange={(event) => setBody(event.target.value)}
                onKeyDown={submitOnEnter}
                placeholder="iMessage"
                required
                rows={1}
                value={body}
              />
              <IconMicrophone
                aria-hidden
                className="ml-2 shrink-0 text-gray-400"
                size={15}
                stroke={1.8}
              />
            </label>

            <button
              aria-label="Choose emoji"
              className={composerButtonClass}
              title="Choose emoji"
              type="button"
            >
              <IconMoodSmile aria-hidden size={17} stroke={1.8} />
            </button>
            <button
              aria-label="Send email"
              className="mb-1 flex size-7 items-center justify-center rounded-full bg-[#007aff] text-white shadow-sm transition hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007aff] disabled:cursor-not-allowed disabled:bg-gray-400 disabled:opacity-55"
              disabled={!trimmedSubject || !trimmedBody || isSubmitting}
              title={isSubmitting ? 'Opening mail app' : 'Send email'}
              type="submit"
            >
              <IconSend2 aria-hidden size={14} stroke={2.2} />
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
