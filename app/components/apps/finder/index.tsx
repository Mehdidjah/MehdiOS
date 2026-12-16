'use client'

import { useWindow } from '@/app/components/window/window-context'
import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { openUrlTab } from '@/app/features/chrome'
import { emptyTrash } from '@/app/features/trash'
import { openWindow, putBack } from '@/app/features/windows'
import { useDispatch, useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import { Menu, type MenuEntry, SearchField, SegmentedControl } from 'glisse'
import Image from 'next/image'
import { type CSSProperties, useState } from 'react'
import { SidebarItem, ToolbarButton } from './controls'
import { FinderIcon } from './icons'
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
  id: number
  history: FinderLocationId[]
  historyIndex: number
}

/** Narrower segments and a smaller menu button, to fit one toolbar. */
const viewControlSize = { '--lg-tab-width': '30px' } as CSSProperties
const menuSize = { '--lg-control-size': '28px' } as CSSProperties

const viewItems = viewModes.map(({ icon, label, mode }) => ({
  label: (
    <>
      <FinderIcon name={icon} size={14} />
      <span className="sr-only">{label}</span>
    </>
  ),
  value: mode,
}))

const getTabLocation = ({ history, historyIndex }: FinderTab) =>
  getLocation(history[historyIndex])

/** Browses the projects and the Trash. */
export function Finder() {
  const { id, tile } = useWindow()
  const dispatch = useDispatch()
  const trashedFolders = useSelector((state) => state.trash.items)
  const [viewMode, setViewMode] = useState<FinderViewMode>('grid')
  const [tabs, setTabs] = useState<FinderTab[]>(() => [
    {
      id: 0,
      history: [id === 'trash' ? 'trash' : 'projects'],
      historyIndex: 0,
    },
  ])
  const [activeTabId, setActiveTabId] = useState(0)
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
    const tab = { ...activeTab, id: Date.now() }
    setTabs([...tabs, tab])
    setActiveTabId(tab.id)
  }

  const selectTab = (tabId: number) => {
    setActiveTabId(tabId)
    setSelectedItemId(null)
    setSearchQuery('')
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
    { label: 'New Tab', onSelect: addTab },
    ...(selectedItem
      ? [
          {
            label: isTrash ? 'Put Back' : 'Open',
            onSelect: () => openItem(selectedItem),
          },
        ]
      : []),
    ...(isTrash && trashedFolders.length > 0
      ? [
          {
            destructive: true,
            label: 'Empty Trash',
            onSelect: () => dispatch(emptyTrash()),
          },
        ]
      : []),
    'separator',
    { label: 'Tile Left', onSelect: () => tile('left') },
    { label: 'Tile Right', onSelect: () => tile('right') },
  ]
  const viewControl = (
    <SegmentedControl
      aria-label="View"
      items={viewItems}
      onValueChange={(mode) => setViewMode(mode as FinderViewMode)}
      size="sm"
      style={viewControlSize}
      value={viewMode}
    />
  )
  const searchField = (
    <SearchField
      aria-label={`Search ${location.label}`}
      className="max-w-none!"
      onValueChange={search}
      size="sm"
      value={searchQuery}
    />
  )

  return (
    <div className="relative flex h-full min-h-0 bg-white text-gray-800 transition-colors duration-150 select-none dark:bg-[#1E1E1E] dark:text-gray-200">
      <aside
        aria-label="Finder locations"
        className="flex w-[76px] shrink-0 flex-col border-r border-[#E5E5E5] bg-[#F3F3F3]/90 backdrop-blur-md transition-colors duration-150 md:w-52 dark:border-white/10 dark:bg-[#1E1E1E]/95"
      >
        <div className="flex h-12 shrink-0 items-center px-3 md:px-4">
          <WindowControls />
        </div>
        <nav className="flex-1 [scrollbar-width:none] overflow-y-auto px-2 pb-4">
          <p className="hidden px-2.5 py-1 text-[11px] font-bold tracking-wide text-gray-400 uppercase md:block">
            Favorites
          </p>
          <div className="mt-1 space-y-0.5">
            {locations.map(({ icon, iconClass, id: locationId, label }) => (
              <SidebarItem
                active={locationId === location.id}
                icon={icon}
                iconClass={iconClass}
                key={locationId}
                label={label}
                onClick={() => goToLocation(locationId)}
              />
            ))}
          </div>
        </nav>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white transition-colors duration-150 dark:bg-[#1E1E1E]">
        <WindowDragArea
          as="header"
          className="flex h-12 shrink-0 cursor-grab items-center justify-between border-b border-[#E5E5E5] bg-[#F6F6F6] px-4 text-gray-800 transition-colors duration-150 active:cursor-grabbing dark:border-white/10 dark:bg-[#2D2D2D] dark:text-white"
        >
          <div className="flex items-center gap-4">
            <div className="flex shrink-0 items-center gap-1.5">
              <ToolbarButton
                disabled={activeTab.historyIndex === 0}
                icon="back"
                label="Back"
                onClick={() =>
                  updateActiveTab({ historyIndex: activeTab.historyIndex - 1 })
                }
              />
              <ToolbarButton
                disabled={
                  activeTab.historyIndex === activeTab.history.length - 1
                }
                icon="forward"
                label="Forward"
                onClick={() =>
                  updateActiveTab({ historyIndex: activeTab.historyIndex + 1 })
                }
              />
            </div>
            <span className="text-[14px] font-semibold whitespace-nowrap text-gray-800 dark:text-white">
              {location.label}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden md:block">{viewControl}</div>
            <div className="flex items-center gap-1">
              <div className="hidden items-center gap-1 lg:flex">
                <ToolbarButton
                  icon="plus"
                  label="New Finder tab"
                  onClick={addTab}
                />
                <ToolbarButton
                  disabled
                  icon="share"
                  label="Share selected item unavailable"
                />
                <ToolbarButton
                  disabled={!selectedItem}
                  icon="tag"
                  label="Show item details"
                  onClick={() => setViewMode('columns')}
                />
              </div>
              <Menu
                aria-label="More Finder actions"
                items={menuItems}
                style={menuSize}
              />
            </div>
            <div className="hidden w-32 xl:block">{searchField}</div>
          </div>
        </WindowDragArea>

        <div className="flex h-10 shrink-0 items-center gap-2 border-b border-[#E5E5E5] bg-[#F9F9F9] px-3 xl:hidden dark:border-white/10 dark:bg-[#191919]">
          <div className="min-w-0 flex-1">{searchField}</div>
          <div className="md:hidden">{viewControl}</div>
        </div>

        {tabs.length > 1 && (
          <div className="flex h-8 min-w-0 shrink-0 items-stretch border-b border-[#E5E5E5] bg-[#F9F9F9] dark:border-white/10 dark:bg-[#191919]">
            {tabs.map((tab) => {
              const { label } = getTabLocation(tab)

              return (
                <button
                  aria-label={`${label} tab`}
                  className={`min-w-[104px] border-r border-[#E5E5E5] px-4 text-center text-[12px] transition dark:border-white/10 ${
                    tab.id === activeTab.id
                      ? 'bg-white text-gray-900 shadow-[inset_0_-2px_0_#007AFF] dark:bg-white/10 dark:text-white'
                      : 'text-gray-500 hover:bg-black/5 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200'
                  }`}
                  key={tab.id}
                  onClick={() => selectTab(tab.id)}
                  type="button"
                >
                  <span className="truncate">{label}</span>
                </button>
              )
            })}
          </div>
        )}

        <div
          className="relative min-h-0 flex-1 overflow-auto bg-white transition-colors duration-150 dark:bg-[#121212]"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedItemId(null)
          }}
        >
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-8 text-gray-400">
              <Image
                alt=""
                className="mb-3 size-12 object-contain opacity-35"
                height={48}
                src={iconSrc.finderFolder}
                width={48}
              />
              <p className="text-[14px]">No items found</p>
            </div>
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
        </div>

        {selectedItem && viewMode !== 'gallery' && (
          <div className="flex h-6 shrink-0 items-center justify-between border-t border-[#E5E5E5] bg-[#F9F9F9] px-3 text-[10px] text-gray-500 dark:border-white/10 dark:bg-[#191919] dark:text-gray-400">
            <span>
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
            <span className="hidden max-w-[60%] truncate sm:block">
              {selectedItem.name} · {selectedItem.description}
            </span>
          </div>
        )}
      </main>
    </div>
  )
}
