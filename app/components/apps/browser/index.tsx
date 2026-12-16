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
import { Button, Input } from 'glisse'
import Image from 'next/image'
import {
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  useState,
} from 'react'
import { PageFrame } from './page-frame'
import { SearchResults } from './search-results'
import { StartPage } from './start-page'

/** Fits the button inside the round end of the address field. */
const refreshButtonSize = { '--lg-control-size': '24px' } as CSSProperties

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
      data-theme="dark"
    >
      <WindowDragArea className="grid grid-cols-[100px_minmax(0,1fr)_100px] items-center border-b border-white/[0.1] bg-[rgba(30,30,35,0.86)] px-3">
        <div className="flex w-[100px] items-center gap-2">
          <WindowControls />
          <ToolbarButton
            label={isTabBarVisible ? 'Hide tab bar' : 'Show tab bar'}
            onClick={() => setIsTabBarVisible(!isTabBarVisible)}
          >
            <IconLayoutSidebarLeftExpand stroke={1.8} />
          </ToolbarButton>
        </div>

        <div className="flex min-w-0 items-center justify-center gap-2">
          <div className="hidden shrink-0 items-center gap-1 sm:flex">
            <ToolbarButton
              disabled={activeTab.historyIndex <= 0}
              label="Back"
              onClick={() => dispatch(moveInHistory(-1))}
            >
              <IconArrowLeft stroke={2} />
            </ToolbarButton>
            <ToolbarButton
              disabled={activeTab.historyIndex >= activeTab.history.length - 1}
              label="Forward"
              onClick={() => dispatch(moveInHistory(1))}
            >
              <IconArrowRight stroke={2} />
            </ToolbarButton>
          </div>
          <form
            className="w-full max-w-[500px] min-w-0"
            onSubmit={submitAddress}
          >
            <Input
              aria-label="Safari address and search"
              className="max-w-none! [&_input]:text-center [&_input]:focus:text-left"
              icon={
                isPage ? <IconLock stroke={2} /> : <IconSearch stroke={2} />
              }
              onValueChange={(value) =>
                setDraft({ key: draftKey, address: value })
              }
              placeholder="Search or enter website name"
              size="md"
              trailing={
                <Button
                  aria-label="Refresh page"
                  className="-mr-2.5"
                  disabled={!url}
                  icon={<IconReload stroke={1.8} />}
                  onClick={() => dispatch(reloadTab())}
                  style={refreshButtonSize}
                />
              }
              type="text"
              value={address}
            />
          </form>
        </div>

        <div className="flex w-[100px] items-center justify-end gap-1">
          <ToolbarButton
            label={isCopied ? 'Link copied' : 'Share page'}
            onClick={share}
          >
            {isCopied ? <IconCheck stroke={2} /> : <IconShare stroke={1.8} />}
          </ToolbarButton>
          <ToolbarButton
            label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
            onClick={() => {
              if (isPage) setIsBookmarked(!isBookmarked)
            }}
          >
            <IconBookmark
              className={isBookmarked ? 'fill-current' : undefined}
              stroke={1.8}
            />
          </ToolbarButton>
          <ToolbarButton
            label="Open start page"
            onClick={() => dispatch(showStartPage())}
          >
            <IconHome stroke={1.8} />
          </ToolbarButton>
        </div>
      </WindowDragArea>

      {isTabBarVisible && (
        <div
          aria-label="Safari tabs"
          className="flex h-8 [scrollbar-width:none] items-center gap-1 overflow-x-auto border-b border-white/[0.08] bg-[rgba(30,30,35,0.86)] px-2 [&::-webkit-scrollbar]:hidden"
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
            <IconPlus stroke={2} />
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
    <Button
      aria-label={label}
      disabled={disabled}
      icon={children}
      onClick={onClick}
      size="sm"
    />
  )
}
