'use client'

import { EmptyState } from '@/app/components/ui/empty-state'
import { ScrollView } from '@/app/components/ui/scroll-view'
import { useWindow } from '@/app/components/window/window-context'
import { WindowLayout } from '@/app/components/window/window-layout'
import {
  SidebarRow,
  SidebarSection,
  WindowSidebar,
} from '@/app/components/window/window-sidebar'
import { ToolbarSearch } from '@/app/components/window/window-search'
import { WindowTabs } from '@/app/components/window/window-tabs'
import { openUrlTab } from '@/app/features/chrome'
import { emptyTrash } from '@/app/features/trash'
import { openWindow, putBack } from '@/app/features/windows'
import { useDispatch, useSelector } from '@/app/store'
import {
  IconChevronLeft,
  IconChevronRight,
  IconFolderOpen,
  IconSearch,
} from '@tabler/icons-react'
import { Menu, type MenuEntry, SegmentedControl, ToolbarTitle } from 'glisse'
import { useState } from 'react'
import {
  filterItems,
  type FinderItem,
  type FinderLocationId,
  getLocation,
  locations,
  projectItems,
  toTrashItem,
} from './items'
import { FinderView, type FinderViewMode, viewModes } from './views'

interface FinderTab {
  id: string
  history: FinderLocationId[]
  historyIndex: number
}

const viewItems = viewModes.map(({ icon: Icon, label, mode }) => ({
  label: (
    <>
      <Icon aria-hidden className="size-4" stroke={1.8} />
      <span className="sr-only">{label}</span>
    </>
  ),
  value: mode,
}))

const getTabLocation = ({ history, historyIndex }: FinderTab) =>
  getLocation(history[historyIndex])

/** Browses the projects and the Trash. */
export function Finder() {
  const { id } = useWindow()
  const dispatch = useDispatch()
  const trashedFolders = useSelector((state) => state.trash.items)
  const [viewMode, setViewMode] = useState<FinderViewMode>('grid')
  const [tabs, setTabs] = useState<FinderTab[]>(() => [
    {
      id: 'first',
      history: [id === 'trash' ? 'trash' : 'projects'],
      historyIndex: 0,
    },
  ])
  const [activeTabId, setActiveTabId] = useState('first')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)

  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0]
  const location = getTabLocation(activeTab)
  const isTrash = location.id === 'trash'
  const items = filterItems(
    isTrash ? trashedFolders.map(toTrashItem) : projectItems,
    searchQuery
  )
  const selectedItem = items.find((item) => item.id === selectedItemId) ?? null

  const updateActiveTab = (changes: Partial<FinderTab>) => {
    setTabs(
      tabs.map((tab) =>
        tab.id === activeTab.id ? { ...tab, ...changes } : tab
      )
    )
    setSelectedItemId(null)
  }

  const goInHistory = (steps: number) =>
    updateActiveTab({ historyIndex: activeTab.historyIndex + steps })

  const goToLocation = (locationId: FinderLocationId) => {
    if (locationId === location.id) return

    const history = [
      ...activeTab.history.slice(0, activeTab.historyIndex + 1),
      locationId,
    ]
    updateActiveTab({ history, historyIndex: history.length - 1 })
    setSearchQuery('')
  }

  const addTab = () => {
    const tab = { ...activeTab, id: String(Date.now()) }
    setTabs([...tabs, tab])
    setActiveTabId(tab.id)
  }

  const selectTab = (tabId: string) => {
    setActiveTabId(tabId)
    setSelectedItemId(null)
    setSearchQuery('')
  }

  const closeTab = (tabId: string) => {
    const index = tabs.findIndex((tab) => tab.id === tabId)
    if (tabId === activeTab.id)
      selectTab((tabs[index + 1] ?? tabs[index - 1]).id)
    setTabs(tabs.filter((tab) => tab.id !== tabId))
  }

  const search = (query: string) => {
    setSearchQuery(query)
    setSelectedItemId(null)
  }

  const openItem = ({ folder, name, url }: FinderItem) => {
    if (folder) {
      dispatch(putBack(folder))
    } else if (url) {
      dispatch(openWindow('chrome'))
      dispatch(openUrlTab({ title: name, url }))
    }
  }

  const menuItems: MenuEntry[] = [
    {
      disabled: !selectedItem,
      label: isTrash ? 'Put Back' : 'Open in Safari',
      onSelect: () => {
        if (selectedItem) openItem(selectedItem)
      },
    },
    { label: 'New Tab', onSelect: addTab },
  ]
  if (isTrash) {
    menuItems.push('separator', {
      destructive: true,
      disabled: trashedFolders.length === 0,
      label: 'Empty Trash',
      onSelect: () => dispatch(emptyTrash()),
    })
  }

  return (
    <WindowLayout
      sidebar={
        <WindowSidebar label="Finder locations">
          <SidebarSection title="Favorites">
            {locations.map(({ icon: Icon, id: locationId, label }) => (
              <SidebarRow
                icon={<Icon aria-hidden stroke={1.8} />}
                isActive={locationId === location.id}
                key={locationId}
                label={label}
                onSelect={() => goToLocation(locationId)}
              />
            ))}
          </SidebarSection>
        </WindowSidebar>
      }
      tabs={
        tabs.length > 1 && (
          <WindowTabs
            activeId={activeTab.id}
            label="Finder tabs"
            onClose={closeTab}
            onSelect={selectTab}
            tabs={tabs.map((tab) => ({
              id: tab.id,
              title: getTabLocation(tab).label,
            }))}
          />
        )
      }
      toolbar={[
        [
          {
            disabled: activeTab.historyIndex === 0,
            icon: <IconChevronLeft aria-hidden stroke={2} />,
            label: 'Back',
            onSelect: () => goInHistory(-1),
          },
          {
            disabled: activeTab.historyIndex === activeTab.history.length - 1,
            icon: <IconChevronRight aria-hidden stroke={2} />,
            label: 'Forward',
            onSelect: () => goInHistory(1),
          },
        ],
        <ToolbarTitle
          key="title"
          subtitle={
            selectedItem
              ? `1 of ${items.length} selected`
              : `${items.length} ${items.length === 1 ? 'item' : 'items'}`
          }
          title={location.label}
        />,
        'spacer',
        <SegmentedControl
          aria-label="View"
          className="[--lg-tab-width:34px]!"
          items={viewItems}
          key="view"
          onValueChange={(mode) => setViewMode(mode as FinderViewMode)}
          size="md"
          value={viewMode}
        />,
        <Menu aria-label="More Finder actions" items={menuItems} key="menu" />,
        <ToolbarSearch
          key="search"
          label={`Search ${location.label}`}
          onChange={search}
          query={searchQuery}
        />,
      ]}
    >
      {items.length === 0 ? (
        <ScrollView>
          {searchQuery ? (
            <EmptyState
              icon={<IconSearch />}
              text="Check the spelling or try a new search."
              title={`No Results for “${searchQuery}”`}
            />
          ) : (
            <EmptyState
              icon={<IconFolderOpen />}
              text={
                isTrash
                  ? 'Folders you move to the Trash appear here.'
                  : undefined
              }
              title={`${location.label} is Empty`}
            />
          )}
        </ScrollView>
      ) : (
        <FinderView
          detailLabel={location.detailLabel}
          items={items}
          mode={viewMode}
          onOpen={openItem}
          onSelect={setSelectedItemId}
          selectedItem={selectedItem}
        />
      )}
    </WindowLayout>
  )
}
