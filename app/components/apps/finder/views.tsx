import Image from 'next/image'
import { FinderIcon, type FinderIconName } from './icons'
import type { FinderItem } from './items'

export type FinderViewMode = 'grid' | 'list' | 'columns' | 'gallery'

export const viewModes: {
  mode: FinderViewMode
  icon: FinderIconName
  label: string
}[] = [
  { mode: 'grid', icon: 'grid', label: 'Icon View' },
  { mode: 'list', icon: 'list', label: 'List View' },
  { mode: 'columns', icon: 'columns', label: 'Column View' },
  { mode: 'gallery', icon: 'gallery', label: 'Gallery View' },
]

interface FinderViewProps {
  detailLabel: string
  items: FinderItem[]
  onOpen: (item: FinderItem) => void
  onSelect: (id: string) => void
  selectedItem: FinderItem | null
}

/** Shows the items in the chosen view. */
export function FinderView({
  mode,
  ...props
}: FinderViewProps & { mode: FinderViewMode }) {
  const View = views[mode]
  return <View {...props} />
}

function GridView({ items, onOpen, onSelect, selectedItem }: FinderViewProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-6 p-6">
      {items.map((item) => {
        const selected = selectedItem?.id === item.id

        return (
          <button
            aria-label={`${item.name}. ${item.kind}. Double-click to open when available.`}
            className="group flex min-w-0 cursor-pointer flex-col items-center text-center"
            key={item.id}
            onClick={() => onSelect(item.id)}
            onDoubleClick={() => onOpen(item)}
            title={item.description}
            type="button"
          >
            <span
              className={`relative mb-1.5 flex size-[72px] items-center justify-center rounded-xl p-2 transition-all ${
                selected
                  ? 'bg-[#E0EEFF] ring-2 ring-[#007AFF]/30 dark:bg-white/10 dark:ring-blue-500'
                  : 'group-hover:bg-black/5 dark:group-hover:bg-white/5'
              }`}
            >
              <ItemIcon className="size-14" item={item} />
            </span>
            <span
              className={`max-w-full truncate rounded px-1.5 py-0.5 text-[11px] leading-tight font-normal ${
                selected
                  ? 'bg-[#007AFF] text-white'
                  : 'text-gray-800 dark:text-gray-300'
              }`}
            >
              {item.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function ListView({
  detailLabel,
  items,
  onOpen,
  onSelect,
  selectedItem,
}: FinderViewProps) {
  return (
    <div className="flex min-w-[560px] flex-col">
      <div className="sticky top-0 z-10 flex items-center border-b border-[#E5E5E5] bg-white px-4 py-2 text-[11px] font-bold tracking-wider text-gray-400 uppercase dark:border-white/10 dark:bg-[#121212]">
        <span className="min-w-[220px] flex-1">Name</span>
        <span className="w-40 shrink-0">Kind</span>
        <span className="w-36 shrink-0">{detailLabel}</span>
      </div>
      <div className="divide-y divide-[#F0F0F0] dark:divide-white/5">
        {items.map((item) => {
          const selected = selectedItem?.id === item.id
          const detailClass = `shrink-0 truncate ${
            selected
              ? 'text-[#004BB3] dark:text-gray-300'
              : 'text-gray-500 dark:text-gray-400'
          }`

          return (
            <button
              className={`flex w-full cursor-pointer items-center px-4 py-1.5 text-left text-[12px] transition ${
                selected
                  ? 'bg-[#E0EEFF] text-[#004BB3] dark:bg-white/10 dark:text-white'
                  : 'hover:bg-[#F3F3F3] dark:text-gray-300 dark:hover:bg-white/5'
              }`}
              key={item.id}
              onClick={() => onSelect(item.id)}
              onDoubleClick={() => onOpen(item)}
              title={item.description}
              type="button"
            >
              <span className="flex min-w-[220px] flex-1 items-center gap-2.5 truncate">
                <ItemIcon className="size-6" item={item} />
                <span className="truncate">{item.name}</span>
              </span>
              <span className={`w-40 ${detailClass}`}>{item.kind}</span>
              <span className={`w-36 ${detailClass}`}>{item.detail}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ColumnView({
  items,
  onOpen,
  onSelect,
  selectedItem,
}: FinderViewProps) {
  return (
    <div className="flex h-full min-w-max divide-x divide-[#E5E5E5] bg-white transition dark:divide-white/10 dark:bg-[#121212]">
      <div className="w-64 space-y-0.5 overflow-y-auto p-1.5 select-none">
        {items.map((item) => {
          const selected = selectedItem?.id === item.id

          return (
            <button
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1 text-left text-[12px] transition-all ${
                selected
                  ? 'bg-[#007AFF] text-white'
                  : 'text-gray-800 hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/5'
              }`}
              key={item.id}
              onClick={() => onSelect(item.id)}
              onDoubleClick={() => onOpen(item)}
              type="button"
            >
              <span className="flex min-w-0 items-center gap-2">
                <ItemIcon className="size-5" item={item} />
                <span className="truncate">{item.name}</span>
              </span>
              <FinderIcon
                className={selected ? 'text-white' : 'text-gray-400'}
                name="forward"
                size={13}
              />
            </button>
          )
        })}
      </div>

      {selectedItem ? (
        <div className="flex w-64 flex-col items-center justify-center overflow-y-auto bg-[#FAF9F9] p-4 text-center dark:bg-[#1A1A1A]">
          <ItemIcon className="size-16" item={selectedItem} />
          <span className="mt-2 max-w-full truncate text-[13px] font-medium text-gray-600 dark:text-gray-300">
            {selectedItem.name}
          </span>
          <span className="mt-1 text-[11px] text-gray-400">
            {selectedItem.kind}
          </span>
          <p className="mt-3 line-clamp-4 text-[11px] leading-4 text-gray-500 dark:text-gray-400">
            {selectedItem.description}
          </p>
        </div>
      ) : (
        <div className="flex w-64 items-center justify-center bg-[#FAF9F9] text-[12px] text-gray-400 dark:bg-[#1A1A1A]">
          Select an item
        </div>
      )}
    </div>
  )
}

function GalleryView({
  items,
  onOpen,
  onSelect,
  selectedItem,
}: FinderViewProps) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-white transition dark:bg-[#121212]">
      <div className="flex min-h-0 flex-1 items-center justify-center p-6">
        {selectedItem ? (
          <button
            aria-label={`Open ${selectedItem.name}`}
            className={
              selectedItem.thumbnail
                ? 'relative h-full max-h-[400px] w-full max-w-[480px]'
                : 'flex size-48 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50 shadow-inner dark:border-white/5 dark:bg-[#1E1E1E]'
            }
            onDoubleClick={() => onOpen(selectedItem)}
            type="button"
          >
            {selectedItem.thumbnail ? (
              <Image
                alt={selectedItem.name}
                className="rounded-xl object-contain shadow-lg"
                fill
                sizes="480px"
                src={selectedItem.thumbnail}
              />
            ) : (
              <ItemIcon className="size-24" item={selectedItem} />
            )}
          </button>
        ) : (
          <div className="text-center text-gray-400">
            <FinderIcon
              className="mx-auto mb-2 opacity-30"
              name="gallery"
              size={48}
            />
            <p className="text-[13px]">Select a file to preview</p>
          </div>
        )}
      </div>

      <div className="flex h-20 shrink-0 items-center overflow-x-auto border-t border-[#E5E5E5] bg-[#F9F9F9] px-4 transition dark:border-white/10 dark:bg-[#1E1E1E]">
        <div className="mx-auto flex gap-2 py-1">
          {items.map((item) => (
            <button
              aria-label={`Preview ${item.name}`}
              className={`flex size-14 shrink-0 items-center justify-center rounded-lg border-2 p-1 transition-all ${
                selectedItem?.id === item.id
                  ? 'scale-105 border-[#007AFF] bg-white shadow-md dark:bg-[#2A2A2A]'
                  : 'border-transparent bg-white opacity-70 hover:opacity-100 dark:bg-[#2A2A2A]'
              }`}
              key={item.id}
              onClick={() => onSelect(item.id)}
              onDoubleClick={() => onOpen(item)}
              type="button"
            >
              <ItemIcon className="size-full" item={item} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const views = {
  grid: GridView,
  list: ListView,
  columns: ColumnView,
  gallery: GalleryView,
}

function ItemIcon({
  className,
  item,
}: {
  className: string
  item: FinderItem
}) {
  if (!item.thumbnail) {
    return (
      <Image
        alt=""
        className={`shrink-0 object-contain ${className}`}
        height={96}
        src={item.icon}
        width={96}
      />
    )
  }

  return (
    <span
      className={`relative block shrink-0 overflow-hidden rounded-md border border-black/5 bg-white shadow-sm dark:border-white/10 ${className}`}
    >
      <Image
        alt=""
        className="object-cover"
        fill
        sizes="96px"
        src={item.thumbnail}
      />
    </span>
  )
}
