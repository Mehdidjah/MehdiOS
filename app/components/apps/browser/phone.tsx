'use client'

import { usePhoneApp } from '@/app/components/phone/phone-app-context'
import {
  addNewTab,
  type BrowserTab,
  focusTab,
  getTabUrl,
  MAX_TABS,
  moveInHistory,
  navigate,
  reloadTab,
  removeTab,
  selectFocusedTab,
  showStartPage,
} from '@/app/features/chrome'
import { useBackLayer } from '@/app/hooks/use-back-layer'
import { useDispatch, useSelector } from '@/app/store'
import { getHostname, getSearchQuery, toBrowserUrl } from '@/app/utils/urls'
import {
  IconArrowRight,
  IconChevronLeft,
  IconCopy,
  IconExternalLink,
  IconHome,
  IconPlus,
  IconReload,
  IconShare2,
  IconX,
} from '@tabler/icons-react'
import { Button, Input, Menu, type MenuEntry } from 'glisse'
import { type FormEvent, useRef, useState } from 'react'
import { PageFrame } from './page-frame'
import { SearchResults } from './search-results'
import { StartPage } from './start-page'

/** Safari with its address field at the bottom, in reach of the thumb. */
export function PhoneBrowser() {
  const dispatch = useDispatch()
  const { isForeground } = usePhoneApp()
  const tabs = useSelector((state) => state.chrome.tabs)
  const activeTab = useSelector((state) => selectFocusedTab(state))
  const [areTabsShown, setAreTabsShown] = useState(false)

  const url = getTabUrl(activeTab)
  const searchQuery = getSearchQuery(url)
  const loadKey = `${activeTab.id}:${activeTab.loadId}`

  const goBack = () =>
    dispatch(activeTab.historyIndex > 0 ? moveInHistory(-1) : showStartPage())

  useBackLayer({
    goBack,
    level: 1,
    steps: isForeground && url ? 1 : 0,
  })
  useBackLayer({
    goBack: () => setAreTabsShown(false),
    level: 2,
    steps: isForeground && areTabsShown ? 1 : 0,
  })

  return (
    <div className="absolute inset-0 flex flex-col bg-[#1a1a1e] pt-(--ios-top) pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-white">
      <div className="min-h-0 flex-1 overflow-hidden" inert={areTabsShown}>
        {searchQuery ? (
          <SearchResults key={loadKey} query={searchQuery} />
        ) : url ? (
          <PageFrame key={loadKey} title={activeTab.title} url={url} />
        ) : (
          <StartPage />
        )}
      </div>

      <AddressBar
        isInert={areTabsShown}
        key={`${activeTab.id}:${url}`}
        onBack={goBack}
        onShowTabs={() => setAreTabsShown(true)}
        tab={activeTab}
        tabCount={tabs.length}
      />

      {/* Over the page, which would load again if it were taken away. */}
      {areTabsShown && (
        <TabOverview
          activeId={activeTab.id}
          onClose={() => setAreTabsShown(false)}
          tabs={tabs}
        />
      )}
    </div>
  )
}

/** Gives the field all the room while something is typed in it. */
const sideClass = 'group-has-[input:focus]/bar:hidden!'

function AddressBar({
  isInert,
  onBack,
  onShowTabs,
  tab,
  tabCount,
}: {
  isInert: boolean
  onBack: () => void
  onShowTabs: () => void
  tab: BrowserTab
  tabCount: number
}) {
  const dispatch = useDispatch()
  const inputRef = useRef<HTMLInputElement>(null)
  const url = getTabUrl(tab)
  const searchQuery = getSearchQuery(url)
  const isPage = Boolean(url) && !searchQuery
  const [draft, setDraft] = useState<string | null>(null)

  const submitAddress = (event: FormEvent) => {
    event.preventDefault()

    const nextUrl = toBrowserUrl(draft ?? '')
    if (nextUrl) dispatch(navigate({ url: nextUrl }))
    inputRef.current?.blur()
  }

  return (
    <form
      className="group/bar flex items-center gap-2.5 px-4 pt-2.5 pb-(--ios-bottom)"
      inert={isInert}
      onSubmit={submitAddress}
    >
      <Button
        aria-label="Back"
        className={sideClass}
        disabled={!url}
        icon={<IconChevronLeft aria-hidden stroke={2.2} />}
        onClick={onBack}
      />
      <Input
        aria-label="Address and search"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        className="min-w-0 flex-1 [&_input]:text-center [&_input]:focus:text-left"
        enterKeyHint="go"
        inputMode="url"
        onBlur={() => setDraft(null)}
        onFocus={({ currentTarget }) => {
          setDraft(searchQuery || url)
          requestAnimationFrame(() => currentTarget.select())
        }}
        onValueChange={setDraft}
        placeholder="Search or enter website"
        ref={inputRef}
        spellCheck={false}
        type="text"
        value={draft ?? (searchQuery || getHostname(url))}
      />
      <span className={sideClass}>
        <PageMenu
          isPage={isPage}
          onReload={() => dispatch(reloadTab())}
          onShowTabs={onShowTabs}
          tab={tab}
          tabCount={tabCount}
        />
      </span>
    </form>
  )
}

function PageMenu({
  isPage,
  onReload,
  onShowTabs,
  tab,
  tabCount,
}: {
  isPage: boolean
  onReload: () => void
  onShowTabs: () => void
  tab: BrowserTab
  tabCount: number
}) {
  const dispatch = useDispatch()
  const url = getTabUrl(tab)

  const items: MenuEntry[] = [
    {
      icon: <IconCopy aria-hidden />,
      label: `All Tabs (${tabCount})`,
      onSelect: onShowTabs,
    },
    {
      disabled: tabCount >= MAX_TABS,
      icon: <IconPlus aria-hidden />,
      label: 'New Tab',
      onSelect: () => dispatch(addNewTab()),
    },
  ]
  if (url) {
    items.push(
      'separator',
      {
        icon: <IconHome aria-hidden />,
        label: 'Start Page',
        onSelect: () => dispatch(showStartPage()),
      },
      {
        disabled: tab.historyIndex >= tab.history.length - 1,
        icon: <IconArrowRight aria-hidden />,
        label: 'Forward',
        onSelect: () => dispatch(moveInHistory(1)),
      },
      { icon: <IconReload aria-hidden />, label: 'Reload', onSelect: onReload }
    )
  }
  if (isPage) {
    items.push('separator', {
      icon: <IconExternalLink aria-hidden />,
      label: 'Open in Browser',
      onSelect: () => window.open(url, '_blank', 'noopener'),
    })
    if ('share' in navigator) {
      items.push({
        icon: <IconShare2 aria-hidden />,
        label: 'Share',
        onSelect: () => {
          // Closing the share sheet again is no error.
          navigator.share({ title: tab.title, url }).catch(() => {})
        },
      })
    }
  }

  return <Menu aria-label="Page menu" items={items} />
}

function TabOverview({
  activeId,
  onClose,
  tabs,
}: {
  activeId: string
  onClose: () => void
  tabs: BrowserTab[]
}) {
  const dispatch = useDispatch()

  return (
    <div
      aria-label="Tabs"
      className="animate-fade-in absolute inset-0 flex flex-col bg-[#101012] pt-(--ios-top) pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]"
      role="region"
    >
      <h1 className="px-4 pt-2 pb-3 text-center text-[17px] font-semibold">
        {tabs.length === 1 ? '1 Tab' : `${tabs.length} Tabs`}
      </h1>
      <ul className="grid min-h-0 flex-1 scrollbar-none auto-rows-min grid-cols-2 gap-4 overflow-y-auto overscroll-contain px-4 py-1.5 landscape:grid-cols-4">
        {tabs.map((tab) => {
          const address = getTabUrl(tab)

          return (
            <li className="relative" key={tab.id}>
              <button
                aria-current={tab.id === activeId}
                className="flex aspect-[4/5] w-full flex-col justify-end rounded-[22px] bg-[#2c2c30] p-3.5 text-left outline-offset-2 transition-[scale] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-white aria-[current=true]:outline-3 aria-[current=true]:outline-[#4da3ff] motion-safe:active:scale-[0.97]"
                onClick={() => {
                  dispatch(focusTab(tab.id))
                  onClose()
                }}
                type="button"
              >
                <span className="flex flex-1 items-center justify-center text-[44px] font-semibold text-white/30">
                  {tab.title.charAt(0).toUpperCase()}
                </span>
                <span className="truncate text-[15px] font-semibold">
                  {tab.title}
                </span>
                <span className="truncate text-[13px] text-white/65">
                  {getSearchQuery(address)
                    ? 'Search'
                    : address
                      ? getHostname(address)
                      : 'Start Page'}
                </span>
              </button>
              {tabs.length > 1 && (
                <button
                  aria-label={`Close ${tab.title}`}
                  className="absolute top-0 right-0 flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
                  onClick={() => dispatch(removeTab(tab.id))}
                  type="button"
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-white/20">
                    <IconX aria-hidden className="size-4" stroke={2.4} />
                  </span>
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <div className="flex items-center justify-between px-4 pt-2.5 pb-(--ios-bottom)">
        <Button
          aria-label="New Tab"
          disabled={tabs.length >= MAX_TABS}
          icon={<IconPlus aria-hidden stroke={2} />}
          onClick={() => {
            dispatch(addNewTab())
            onClose()
          }}
        />
        <Button onClick={onClose} variant="filled">
          Done
        </Button>
      </div>
    </div>
  )
}
