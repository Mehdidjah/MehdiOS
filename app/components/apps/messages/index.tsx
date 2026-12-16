'use client'

import { TextArea } from '@/app/components/ui/text-area'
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
import { Button, Input } from 'glisse'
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
          <Button
            aria-label="New Message"
            icon={<IconEdit aria-hidden stroke={1.8} />}
            onClick={composeMessage}
            size="md"
            title="New Message"
          />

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

          <Button
            aria-label="FaceTime video call unavailable"
            disabled
            icon={<IconVideo aria-hidden stroke={1.8} />}
            size="md"
            title="FaceTime unavailable"
          />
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
          <Input
            aria-label="Email subject"
            className="mb-2 max-w-none!"
            disabled={isSubmitting}
            icon={<IconMail aria-hidden />}
            onValueChange={setSubject}
            placeholder="Subject: what would you like to discuss?"
            ref={subjectRef}
            required
            size="md"
            type="text"
            value={subject}
          />

          <div className="flex items-end gap-2">
            <Button
              aria-label="Add attachment"
              icon={<IconCirclePlus aria-hidden stroke={1.8} />}
              size="md"
              title="Add attachment"
            />
            <TextArea
              aria-label="Email message body"
              className="min-h-8 flex-1"
              disabled={isSubmitting}
              onChange={(event) => setBody(event.target.value)}
              onKeyDown={submitOnEnter}
              placeholder="iMessage"
              required
              rows={1}
              trailing={
                <IconMicrophone
                  aria-hidden
                  className="ml-2 shrink-0 text-(--lg-placeholder)"
                  size={15}
                  stroke={1.8}
                />
              }
              value={body}
            />
            <Button
              aria-label="Choose emoji"
              icon={<IconMoodSmile aria-hidden stroke={1.8} />}
              size="md"
              title="Choose emoji"
            />
            <Button
              aria-label="Send email"
              disabled={!trimmedSubject || !trimmedBody}
              icon={<IconSend2 aria-hidden stroke={2.2} />}
              loading={isSubmitting}
              size="md"
              title={isSubmitting ? 'Opening mail app' : 'Send email'}
              type="submit"
              variant="filled"
            />
          </div>
        </form>
      </main>
    </div>
  )
}
