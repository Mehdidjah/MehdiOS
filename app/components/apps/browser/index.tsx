'use client'

import { useWindow } from '@/app/components/window/window-context'
import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import {
  addNewTab,
  focusTab,
  getTabUrl,
  moveInHistory,
  navigate,
  reloadTab,
  removeTab,
  selectFocusedTab,
  showStartPage,
} from '@/app/features/chrome'
import { useCopy } from '@/app/hooks/use-copy'
import { useDispatch, useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import { getSearchQuery, toBrowserUrl } from '@/app/utils/urls'
import {
  IconArrowLeft,
  IconArrowRight,
  IconBookmark,
  IconCheck,
  IconHome,
  IconLayoutSidebarLeftExpand,
  IconLock,
  IconPlus,
  IconReload,
  IconSearch,
  IconShare,
  IconX,
} from '@tabler/icons-react'
import Image from 'next/image'
import { type FormEvent, type ReactNode, useState } from 'react'
import { PageFrame } from './page-frame'
import { SearchResults } from './search-results'
import { StartPage } from './start-page'

/** Safari: tabs, an address field, web search and pages behind the proxy. */
export function Browser() {
  const { close } = useWindow()
  const dispatch = useDispatch()
  const tabs = useSelector((state) => state.chrome.tabs)
  const activeTab = useSelector((state) => selectFocusedTab(state))
  const { copy, isCopied } = useCopy()
  const [isTabBarVisible, setIsTabBarVisible] = useState(true)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [draft, setDraft] = useState({ key: '', address: '' })

  const url = getTabUrl(activeTab)
  const searchQuery = getSearchQuery(url)
  const isPage = Boolean(url) && !searchQuery
  const loadKey = `${activeTab.id}:${activeTab.loadId}`

  // What is being typed counts only until the tab shows something else.
  const draftKey = `${activeTab.id}:${url}`
  const address = draft.key === draftKey ? draft.address : searchQuery || url

  const submitAddress = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextUrl = toBrowserUrl(address)
    if (!nextUrl) return

    dispatch(navigate({ url: nextUrl }))
    setDraft({ key: '', address: '' })
  }

  const share = async () => {
    if (!isPage) return

    if (navigator.share) {
      // A cancelled native share sheet does not need browser feedback.
      await navigator.share({ title: activeTab.title, url }).catch(() => {})
    } else {
      await copy(url)
    }
  }

  return (
    <div
      className={`relative grid h-full bg-[rgba(25,25,28,0.88)] ${
        isTabBarVisible ? 'grid-rows-[44px_32px_1fr]' : 'grid-rows-[44px_1fr]'
      }`}
    >
      <WindowDragArea className="grid grid-cols-[100px_minmax(0,1fr)_100px] items-center border-b border-white/[0.1] bg-[rgba(30,30,35,0.86)] px-3 backdrop-blur-[40px]">
        <div className="flex w-[100px] items-center gap-2">
          <WindowControls />
          <ToolbarButton
            label={isTabBarVisible ? 'Hide tab bar' : 'Show tab bar'}
            onClick={() => setIsTabBarVisible(!isTabBarVisible)}
          >
            <IconLayoutSidebarLeftExpand className="size-4" stroke={1.8} />
          </ToolbarButton>
        </div>

        <div className="flex min-w-0 items-center justify-center gap-2">
          <div className="hidden shrink-0 items-center sm:flex">
            <ToolbarButton
              disabled={activeTab.historyIndex <= 0}
              label="Back"
              onClick={() => dispatch(moveInHistory(-1))}
            >
              <IconArrowLeft className="size-3.5" stroke={2} />
            </ToolbarButton>
            <ToolbarButton
              disabled={activeTab.historyIndex >= activeTab.history.length - 1}
              label="Forward"
              onClick={() => dispatch(moveInHistory(1))}
            >
              <IconArrowRight className="size-3.5" stroke={2} />
            </ToolbarButton>
          </div>
          <form
            className="flex h-[30px] w-full max-w-[500px] min-w-0 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.12] px-2.5 transition focus-within:border-[#0a84ff]/60 focus-within:bg-white/[0.17] focus-within:ring-2 focus-within:ring-[#0a84ff]/20"
            onSubmit={submitAddress}
          >
            {isPage ? (
              <IconLock
                className="size-3.5 shrink-0 text-white/45"
                stroke={2}
              />
            ) : (
              <IconSearch
                className="size-3.5 shrink-0 text-white/40"
                stroke={2}
              />
            )}
            <input
              aria-label="Safari address and search"
              className="w-full min-w-0 bg-transparent text-center text-[12.5px] text-white/90 outline-hidden placeholder:text-white/35 focus:text-left"
              onChange={(event) =>
                setDraft({ key: draftKey, address: event.target.value })
              }
              placeholder="Search or enter website name"
              type="text"
              value={address}
            />
            <button
              aria-label="Refresh page"
              className={`flex size-5 shrink-0 items-center justify-center rounded text-white/45 transition hover:bg-white/[0.1] hover:text-white/85 ${
                url ? '' : 'pointer-events-none opacity-40'
              }`}
              onClick={() => dispatch(reloadTab())}
              type="button"
            >
              <IconReload className="size-3.5" stroke={1.8} />
            </button>
          </form>
        </div>

        <div className="flex w-[100px] items-center justify-end gap-0.5">
          <ToolbarButton
            label={isCopied ? 'Link copied' : 'Share page'}
            onClick={share}
          >
            {isCopied ? (
              <IconCheck className="size-4" stroke={2} />
            ) : (
              <IconShare className="size-4" stroke={1.8} />
            )}
          </ToolbarButton>
          <ToolbarButton
            label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
            onClick={() => {
              if (isPage) setIsBookmarked(!isBookmarked)
            }}
          >
            <IconBookmark
              className={`size-4 ${isBookmarked ? 'fill-current' : ''}`}
              stroke={1.8}
            />
          </ToolbarButton>
          <ToolbarButton
            label="Open start page"
            onClick={() => dispatch(showStartPage())}
          >
            <IconHome className="size-4" stroke={1.8} />
          </ToolbarButton>
        </div>
      </WindowDragArea>

      {isTabBarVisible && (
        <div
          aria-label="Safari tabs"
          className="flex h-8 [scrollbar-width:none] items-center gap-1 overflow-x-auto border-b border-white/[0.08] bg-[rgba(30,30,35,0.86)] px-2 backdrop-blur-[40px] [&::-webkit-scrollbar]:hidden"
          role="tablist"
        >
          {tabs.map(({ id, title }) => {
            const isActive = id === activeTab.id

            return (
              <div
                className={`group flex h-6 max-w-[200px] min-w-[104px] items-center rounded-md border px-1 transition ${
                  isActive
                    ? 'border-white/[0.12] bg-white/[0.18] text-white'
                    : 'border-transparent bg-white/[0.06] text-white/70 hover:bg-white/[0.12]'
                }`}
                key={id}
              >
                <button
                  aria-selected={isActive}
                  className="flex min-w-0 flex-1 items-center gap-1.5 px-1.5 text-left"
                  onClick={() => dispatch(focusTab(id))}
                  role="tab"
                  type="button"
                >
                  <Image
                    alt=""
                    className="shrink-0 object-contain"
                    height={13}
                    src={iconSrc.safari}
                    width={13}
                  />
                  <span className="truncate text-[11px] font-medium">
                    {title}
                  </span>
                </button>
                <button
                  aria-label={`Close ${title}`}
                  className="flex size-4 shrink-0 items-center justify-center rounded text-white/45 hover:bg-white/[0.14] hover:text-white"
                  onClick={() => {
                    if (tabs.length === 1) close()
                    else dispatch(removeTab(id))
                  }}
                  type="button"
                >
                  <IconX aria-hidden className="size-3" stroke={2} />
                </button>
              </div>
            )
          })}
          <ToolbarButton label="New tab" onClick={() => dispatch(addNewTab())}>
            <IconPlus className="size-3.5" stroke={2} />
          </ToolbarButton>
        </div>
      )}

      <div className="min-h-0 overflow-hidden bg-[#16161a]">
        {searchQuery ? (
          <SearchResults key={loadKey} query={searchQuery} />
        ) : url ? (
          <PageFrame key={loadKey} title={activeTab.title} url={url} />
        ) : (
          <StartPage />
        )}
      </div>
    </div>
  )
}

function ToolbarButton({
  children,
  disabled = false,
  label,
  onClick,
}: {
  children: ReactNode
  disabled?: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-label={label}
      className={`flex size-8 items-center justify-center rounded-full transition ${
        disabled
          ? 'text-white/20'
          : 'text-white/55 hover:bg-white/[0.08] hover:text-white/80'
      }`}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}
