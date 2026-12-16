import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { author } from '@/app/data/author'
import {
  IconBrandGithub,
  IconBrandLinkedin,
  IconEdit,
  IconSearch,
} from '@tabler/icons-react'
import { useState } from 'react'
import { Avatar } from './avatar'

const searchableText = `${author.name} ${author.email} portfolio`.toLowerCase()

const pinnedContacts = [
  {
    label: author.firstName,
    picture: <Avatar size={72} />,
  },
  {
    label: 'LinkedIn',
    picture: (
      <IconBrandLinkedin
        aria-hidden
        className="text-[#0a66c2] dark:text-[#5ab0ff]"
        size={38}
        stroke={1.65}
      />
    ),
  },
  {
    label: 'GitHub',
    picture: (
      <IconBrandGithub
        aria-hidden
        className="text-[#24292f] dark:text-white"
        size={38}
        stroke={1.65}
      />
    ),
  },
]

export function Sidebar({
  onCompose,
  onSelect,
  preview,
}: {
  onCompose: () => void
  onSelect: () => void
  preview: string
}) {
  const [query, setQuery] = useState('')
  const isConversationVisible = searchableText.includes(
    query.trim().toLowerCase()
  )

  return (
    <aside className="flex w-[290px] shrink-0 flex-col overflow-hidden border-r border-[#e5e5e5] bg-[#f6f6f6] dark:border-white/10 dark:bg-[#1e1e1e]">
      <WindowDragArea className="flex h-11 shrink-0 items-center justify-between px-4">
        <WindowControls />
        <button
          aria-label="New Message"
          className="flex size-7 items-center justify-center rounded-full text-gray-700 transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#007aff] dark:text-gray-300 dark:hover:bg-white/5"
          onClick={onCompose}
          title="New Message"
          type="button"
        >
          <IconEdit aria-hidden size={15} stroke={1.8} />
        </button>
      </WindowDragArea>

      <div className="shrink-0 px-3.5 pb-3">
        <label className="flex items-center rounded-full border border-transparent bg-[#e3e3e5] px-3 py-1.5 text-gray-600 transition focus-within:border-blue-500/30 focus-within:bg-white dark:border-white/5 dark:bg-[#2a2a2a] dark:text-gray-300 dark:focus-within:border-blue-500/50">
          <IconSearch
            aria-hidden
            className="mr-2 shrink-0 text-gray-400"
            size={14}
          />
          <input
            aria-label="Search conversations"
            className="w-full bg-transparent text-[13px] text-inherit outline-none placeholder:text-gray-500"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            type="search"
            value={query}
          />
        </label>
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-x-3 gap-y-4 border-b border-black/[0.04] px-4 pb-4 dark:border-white/[0.04]">
        {pinnedContacts.map(({ label, picture }) => (
          <button
            aria-label={`Message ${label}`}
            className="group flex min-w-0 flex-col items-center text-center"
            key={label}
            onClick={onSelect}
            type="button"
          >
            <span className="flex size-[72px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#d9efff] to-[#a6c9f5] shadow-md transition group-hover:scale-105 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[#007aff] dark:from-[#25364b] dark:to-[#172235]">
              {picture}
            </span>
            <span className="mt-1.5 w-full truncate text-[11px] font-medium text-gray-600 dark:text-gray-300">
              {label}
            </span>
          </button>
        ))}
      </div>

      <div className="flex-1 scrollbar-none overflow-y-auto">
        {isConversationVisible ? (
          <button
            aria-current="true"
            className="flex w-full items-center gap-3 border-b border-blue-600 bg-[#007aff] px-4 py-3.5 text-left text-white"
            onClick={onSelect}
            type="button"
          >
            <Avatar className="bg-[#d9efff] shadow-sm" size={44} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-[13px] font-semibold">
                  {author.name}
                </span>
                <span className="shrink-0 text-[10px] text-white/80">Now</span>
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-white/90">
                {preview}
              </span>
            </span>
          </button>
        ) : (
          <p className="mt-10 px-4 text-center text-xs text-gray-400">
            No conversations found
          </p>
        )}
      </div>
    </aside>
  )
}
