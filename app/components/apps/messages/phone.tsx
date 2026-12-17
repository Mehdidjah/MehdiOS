'use client'

import { List, Row } from '@/app/components/ui/list'
import { NavStack } from '@/app/components/phone/ui/nav-stack'
import { Screen } from '@/app/components/phone/ui/screen'
import { author } from '@/app/data/author'
import { IconArrowUp, IconEdit } from '@tabler/icons-react'
import { Button } from 'glisse'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from './avatar'
import { Conversation } from './conversation'
import { useDraft } from './use-draft'
import { welcomeMessages } from './welcome'

type Draft = ReturnType<typeof useDraft>

/** One conversation, with the author. It is sent as an email. */
export function PhoneMessages() {
  const draft = useDraft()
  const [isOpen, setIsOpen] = useState(false)
  const open = () => setIsOpen(true)

  return (
    <NavStack
      onBack={() => setIsOpen(false)}
      pages={[
        {
          key: 'conversations',
          content: (
            <Screen
              actions={
                <Button
                  aria-label="New Message"
                  icon={<IconEdit aria-hidden stroke={1.8} />}
                  onClick={() => {
                    draft.clear()
                    open()
                  }}
                />
              }
              titlePlace="large"
              title="Messages"
            >
              <List>
                <Row
                  detail={
                    draft.body.trim() || draft.subject.trim()
                      ? `Draft: ${draft.preview}`
                      : welcomeMessages[0]
                  }
                  label={author.name}
                  labelClass="font-semibold"
                  leading={<Avatar className="block" size={48} />}
                  onPress={open}
                />
              </List>
            </Screen>
          ),
        },
        ...(isOpen
          ? [
              {
                key: 'conversation',
                content: <ConversationPage draft={draft} />,
              },
            ]
          : []),
      ]}
    />
  )
}

function ConversationPage({ draft }: { draft: Draft }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // The draft stays in sight above the form while it grows.
  useEffect(() => {
    const scroller = scrollRef.current
    if (scroller && draft.body) scroller.scrollTop = scroller.scrollHeight
  }, [draft.body])

  return (
    <Screen
      footer={<MessageForm draft={draft} />}
      scrollRef={scrollRef}
      title={author.name}
      titlePlace="content"
    >
      <Conversation body={draft.body} />
    </Screen>
  )
}

const fieldClass =
  'w-full bg-transparent outline-none placeholder:text-secondary'

/** A subject over the message, as iOS has it when subjects are shown. */
function MessageForm({ draft }: { draft: Draft }) {
  return (
    <form
      className="relative pt-2 pr-[calc(--spacing(4)+env(safe-area-inset-right))] pb-(--ios-bottom) pl-[calc(--spacing(4)+env(safe-area-inset-left))]"
      onSubmit={draft.send}
    >
      <div className="border-separator bg-cell rounded-[24px] border pl-4">
        <input
          aria-label="Email subject"
          autoComplete="off"
          className={`h-11 pr-4 font-semibold ${fieldClass}`}
          disabled={draft.isSending}
          enterKeyHint="next"
          onChange={(event) => draft.setSubject(event.target.value)}
          placeholder="Subject"
          required
          type="text"
          value={draft.subject}
        />
        <div className="border-separator flex items-end gap-2 border-t">
          <textarea
            aria-label="Email message body"
            className={`field-sizing-content max-h-[24cqh] min-h-11 resize-none py-2.5 leading-6 ${fieldClass}`}
            disabled={draft.isSending}
            onChange={(event) => draft.setBody(event.target.value)}
            placeholder="Message"
            required
            rows={1}
            value={draft.body}
          />
          <Button
            aria-label="Send email"
            className="-m-px"
            disabled={!draft.canSend}
            icon={<IconArrowUp aria-hidden stroke={2.4} />}
            loading={draft.isSending}
            type="submit"
            variant="filled"
          />
        </div>
      </div>
    </form>
  )
}
