'use client'

import { WindowLayout } from '@/app/components/window/window-layout'
import { WindowTabs } from '@/app/components/window/window-tabs'
import {
  addNewTab,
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
import { useCopy } from '@/app/hooks/use-copy'
import { useDispatch, useSelector } from '@/app/store'
import { getSearchQuery, toBrowserUrl } from '@/app/utils/urls'
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconHome,
  IconLock,
  IconPlus,
  IconReload,
  IconSearch,
  IconShare2,
} from '@tabler/icons-react'
import { Button, Input } from 'glisse'
import { type CSSProperties, type FormEvent, useState } from 'react'
import { TabContent } from './tab-content'

/** Fits the button inside the round end of the address field. */
const reloadButtonSize = { '--lg-control-size': '28px' } as CSSProperties

/** Safari: tabs, an address field, web search and pages behind the proxy. */
export function Browser() {
  const dispatch = useDispatch()
  const tabs = useSelector((state) => state.chrome.tabs)
  const activeTab = useSelector((state) => selectFocusedTab(state))
  const { copy, isCopied } = useCopy()
  const [draft, setDraft] = useState({ key: '', address: '' })

  const url = getTabUrl(activeTab)
  const searchQuery = getSearchQuery(url)
  const isPage = Boolean(url) && !searchQuery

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
    if (navigator.share) {
      // A cancelled native share sheet does not need browser feedback.
      await navigator.share({ title: activeTab.title, url }).catch(() => {})
    } else {
      await copy(url)
    }
  }

  return (
    <WindowLayout
      tabs={
        tabs.length > 1 && (
          <WindowTabs
            activeId={activeTab.id}
            label="Safari tabs"
            onClose={(id) => dispatch(removeTab(id))}
            onSelect={(id) => dispatch(focusTab(id))}
            tabs={tabs}
          />
        )
      }
      toolbar={[
        [
          {
            disabled: activeTab.historyIndex <= 0,
            icon: <IconChevronLeft aria-hidden stroke={2} />,
            label: 'Back',
            onSelect: () => dispatch(moveInHistory(-1)),
          },
          {
            disabled: activeTab.historyIndex >= activeTab.history.length - 1,
            icon: <IconChevronRight aria-hidden stroke={2} />,
            label: 'Forward',
            onSelect: () => dispatch(moveInHistory(1)),
          },
        ],
        <form
          className="mx-auto w-full max-w-[560px] min-w-0"
          key="address"
          onSubmit={submitAddress}
        >
          <Input
            aria-label="Safari address and search"
            autoComplete="off"
            className="w-full! max-w-none! [&_input]:text-center [&_input]:focus:text-left"
            icon={
              isPage ? (
                <IconLock aria-hidden stroke={2} />
              ) : (
                <IconSearch aria-hidden stroke={2} />
              )
            }
            onFocus={({ currentTarget }) => currentTarget.select()}
            onValueChange={(value) =>
              setDraft({ key: draftKey, address: value })
            }
            placeholder="Search or enter website name"
            spellCheck={false}
            trailing={
              <Button
                aria-label="Reload page"
                className="-mr-2.5"
                disabled={!url}
                icon={<IconReload aria-hidden stroke={1.8} />}
                onClick={() => dispatch(reloadTab())}
                style={reloadButtonSize}
              />
            }
            type="text"
            value={address}
          />
        </form>,
        [
          {
            disabled: !isPage,
            icon: isCopied ? (
              <IconCheck aria-hidden stroke={2.2} />
            ) : (
              <IconShare2 aria-hidden stroke={1.8} />
            ),
            label: isCopied ? 'Link Copied' : 'Share',
            onSelect: share,
          },
          {
            icon: <IconHome aria-hidden stroke={1.8} />,
            label: 'Start Page',
            onSelect: () => dispatch(showStartPage()),
          },
          {
            disabled: tabs.length >= MAX_TABS,
            icon: <IconPlus aria-hidden stroke={2} />,
            label: 'New Tab',
            onSelect: () => dispatch(addNewTab()),
          },
        ],
      ]}
    >
      <TabContent tab={activeTab} />
    </WindowLayout>
  )
}
