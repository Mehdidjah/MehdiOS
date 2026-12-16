'use client'

import { useWindow } from '@/app/components/window/window-context'
import { WindowControls } from '@/app/components/window/window-controls'
import { WindowDragArea } from '@/app/components/window/window-drag-area'
import { openUrlTab } from '@/app/features/chrome'
import { emptyTrash } from '@/app/features/trash'
import { openWindow, putBack } from '@/app/features/windows'
import { useClickOutside } from '@/app/hooks/use-click-outside'
import { useDispatch, useSelector } from '@/app/store'
import { iconSrc } from '@/app/utils/icons'
import Image from 'next/image'
import { useRef, useState } from 'react'
import {
  MenuButton,
  MenuSeparator,
  NavigationButton,
  SearchField,
  SidebarItem,
  ToolbarButton,
  ViewButton,
} from './controls'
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

const getTabLocation = ({ history, historyIndex }: FinderTab) =>
  getLocation(history[historyIndex])

/** Browses the projects and the Trash. */
export function Finder() {
  const { id, tile } = useWindow()
  const dispatch = useDispatch()
  const trashedFolders = useSelector((state) => state.trash.items)
  const menuRef = useRef<HTMLDivElement>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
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

  useClickOutside(() => setIsMenuOpen(false), menuRef)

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
              <NavigationButton
                disabled={activeTab.historyIndex === 0}
                icon="back"
                label="Back"
                onClick={() =>
                  updateActiveTab({ historyIndex: activeTab.historyIndex - 1 })
                }
              />
              <NavigationButton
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

          <div className="flex shrink-0 items-center gap-2 lg:gap-4">
            <div className="hidden shrink-0 items-center rounded-xl border border-[#D5D5D5] bg-[#EBEBEB] p-0.5 shadow-sm transition md:flex dark:border-white/10 dark:bg-[#1E1E1E]">
              {viewModes.map(({ icon, label, mode }) => (
                <ViewButton
                  active={viewMode === mode}
                  icon={icon}
                  key={mode}
                  label={label}
                  onClick={() => setViewMode(mode)}
                />
              ))}
            </div>

            <button
              aria-label="New Finder tab"
              className="hidden items-center gap-0.5 rounded-lg border border-[#D5D5D5] px-1.5 py-1 text-[11px] text-gray-700 transition hover:bg-black/5 lg:flex dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
              onClick={addTab}
              title="New Finder tab"
              type="button"
            >
              <FinderIcon name="grid" size={13} />
              <FinderIcon name="chevron-down" size={10} />
            </button>

            <div className="flex items-center gap-1.5">
              <div className="hidden items-center gap-1.5 lg:flex">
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
              <div
                className="relative flex shrink-0 items-center"
                ref={menuRef}
              >
                <ToolbarButton
                  active={isMenuOpen}
                  icon="more"
                  label="More Finder actions"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                />
                {isMenuOpen && (
                  <div
                    className="absolute top-9 right-0 z-50 w-40 rounded-lg border border-[#D5D5D5] bg-white py-1 text-[12px] text-gray-700 shadow-lg dark:border-white/10 dark:bg-[#1E1E1E] dark:text-gray-300"
                    onClick={() => setIsMenuOpen(false)}
                    role="menu"
                  >
                    <div className="md:hidden">
                      {viewModes.map(({ label, mode }) => (
                        <MenuButton
                          key={mode}
                          label={label}
                          onClick={() => setViewMode(mode)}
                        />
                      ))}
                      <MenuSeparator />
                    </div>
                    <MenuButton label="New Tab" onClick={addTab} />
                    {selectedItem && (
                      <MenuButton
                        label={isTrash ? 'Put Back' : 'Open'}
                        onClick={() => openItem(selectedItem)}
                      />
                    )}
                    {isTrash && trashedFolders.length > 0 && (
                      <MenuButton
                        danger
                        label="Empty Trash"
                        onClick={() => dispatch(emptyTrash())}
                      />
                    )}
                    <MenuSeparator />
                    <MenuButton
                      label="Tile Left"
                      onClick={() => tile('left')}
                    />
                    <MenuButton
                      label="Tile Right"
                      onClick={() => tile('right')}
                    />
                  </div>
                )}
              </div>
            </div>

            <label className="relative hidden shrink-0 items-center xl:flex">
              <SearchField
                className="w-40 py-1"
                label={`Search ${location.label}`}
                onChange={search}
                value={searchQuery}
              />
            </label>
          </div>
        </WindowDragArea>

        <label className="flex h-9 shrink-0 items-center border-b border-[#E5E5E5] bg-[#F9F9F9] px-3 xl:hidden dark:border-white/10 dark:bg-[#191919]">
          <span className="relative flex w-full items-center">
            <SearchField
              className="h-7 w-full"
              label={`Search ${location.label}`}
              onChange={search}
              value={searchQuery}
            />
          </span>
        </label>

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
