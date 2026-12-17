'use client'

import { ScrollView } from '@/app/components/ui/scroll-view'
import { TextArea } from '@/app/components/ui/text-area'
import { WindowLayout } from '@/app/components/window/window-layout'
import {
  SidebarMessage,
  SidebarRow,
  SidebarSection,
  WindowSidebar,
} from '@/app/components/window/window-sidebar'
import { author } from '@/app/data/author'
import {
  IconArrowUp,
  IconBrandGithub,
  IconBrandLinkedin,
  IconEdit,
} from '@tabler/icons-react'
import { Button, Input } from 'glisse'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Avatar } from './avatar'
import { Conversation } from './conversation'
import { useDraft } from './use-draft'

const searchableText = `${author.name} ${author.email} portfolio`.toLowerCase()

const submitOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
  if (event.key !== 'Enter' || event.shiftKey) return

  event.preventDefault()
  event.currentTarget.form?.requestSubmit()
}

/** Writes an email to the author, opened in the visitor's mail app. */
export function Messages() {
  const subjectRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const draft = useDraft()
  const { body, canSend, isSending, send, setBody, setSubject, subject } = draft

  const focusSubject = () => subjectRef.current?.focus({ preventScroll: true })

  useEffect(focusSubject, [])

  // The draft stays in sight above the form while it grows.
  useEffect(() => {
    const scroller = scrollRef.current
    if (scroller && body) scroller.scrollTop = scroller.scrollHeight
  }, [body])

  return (
    <WindowLayout
      sidebar={
        <WindowSidebar
          label="Conversations"
          search={{ label: 'Search conversations', onChange: setQuery, query }}
        >
          {searchableText.includes(query.trim().toLowerCase()) ? (
            <SidebarSection>
              <SidebarRow
                detail={draft.preview}
                icon={<Avatar size={34} />}
                isActive
                label={author.name}
                onSelect={focusSubject}
              />
            </SidebarSection>
          ) : (
            <SidebarMessage>No conversations found</SidebarMessage>
          )}
          <SidebarSection title="Elsewhere">
            <SidebarRow
              href={author.linkedin}
              icon={<IconBrandLinkedin aria-hidden stroke={1.8} />}
              label="LinkedIn"
            />
            <SidebarRow
              href={author.github}
              icon={<IconBrandGithub aria-hidden stroke={1.8} />}
              label="GitHub"
            />
          </SidebarSection>
        </WindowSidebar>
      }
      toolbar={[
        'spacer',
        [
          {
            icon: <IconEdit aria-hidden stroke={1.8} />,
            label: 'New Message',
            onSelect: () => {
              draft.clear()
              focusSubject()
            },
          },
        ],
      ]}
    >
      <ScrollView className="px-5 pb-[116px]" ref={scrollRef}>
        <Conversation body={body} />
      </ScrollView>

      {/* It floats over the conversation, which softens behind it. */}
      <div className="from-background pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-60% to-transparent px-3 pt-8 pb-3">
        <form
          className="pointer-events-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2"
          onSubmit={send}
        >
          <Input
            aria-label="Email subject"
            className="col-span-2 w-full! max-w-none!"
            disabled={isSending}
            onValueChange={setSubject}
            placeholder="Subject"
            ref={subjectRef}
            required
            type="text"
            value={subject}
          />
          <TextArea
            aria-label="Email message body"
            className="min-h-9"
            disabled={isSending}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={submitOnEnter}
            placeholder="Message"
            required
            rows={1}
            value={body}
          />
          <Button
            aria-label="Send email"
            disabled={!canSend}
            icon={<IconArrowUp aria-hidden stroke={2.4} />}
            loading={isSending}
            title={isSending ? 'Opening mail app' : 'Send email'}
            type="submit"
            variant="filled"
          />
        </form>
      </div>
    </WindowLayout>
  )
}
