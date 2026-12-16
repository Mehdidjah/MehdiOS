'use client'

import { List, Row } from '@/app/components/phone/ui/list'
import { NavStack } from '@/app/components/phone/ui/nav-stack'
import { Screen } from '@/app/components/phone/ui/screen'
import { author } from '@/app/data/author'
import { IconArrowUp, IconEdit } from '@tabler/icons-react'
import { Button } from 'glisse'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from './avatar'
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
          ? [{ key: 'conversation', content: <Conversation draft={draft} /> }]
          : []),
      ]}
    />
  )
}

function Conversation({ draft }: { draft: Draft }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const hasBody = draft.body.trim() !== ''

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
      <div className="flex flex-col items-center pb-6 text-center">
        <Avatar size={72} />
        <p className="pt-2 text-[20px] font-semibold">{author.name}</p>
        <p className="text-[15px] text-(--ios-secondary)">{author.role}</p>
      </div>
      <div
        aria-label={`Conversation with ${author.name}`}
        className="space-y-1.5 text-[17px] leading-[22px] select-text"
        role="log"
      >
        {welcomeMessages.map((message) => (
          <p
            className="w-fit max-w-[78%] rounded-[20px] bg-[#e4e4e9] px-3.5 py-2 text-black dark:bg-[#2c2c2f] dark:text-white"
            key={message}
          >
            {message}
          </p>
        ))}
        {hasBody && (
          <div className="flex flex-col items-end pt-2">
            <p className="max-w-[78%] rounded-[20px] bg-[#0070e8] px-3.5 py-2 wrap-anywhere whitespace-pre-wrap text-white">
              {draft.body}
            </p>
            <p className="pt-1 pr-1 text-[13px] text-(--ios-secondary)">
              Draft
            </p>
          </div>
        )}
      </div>
    </Screen>
  )
}

const fieldClass =
  'w-full bg-transparent outline-none placeholder:text-(--ios-secondary)'

/** A subject over the message, as iOS has it when subjects are shown. */
function MessageForm({ draft }: { draft: Draft }) {
  return (
    <form
      className="relative pt-2 pr-[calc(--spacing(4)+env(safe-area-inset-right))] pb-(--ios-bottom) pl-[calc(--spacing(4)+env(safe-area-inset-left))]"
      onSubmit={draft.send}
    >
      <div className="rounded-[24px] border border-(--ios-separator) bg-(--ios-cell) pl-4">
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
        <div className="flex items-end gap-2 border-t border-(--ios-separator)">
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
