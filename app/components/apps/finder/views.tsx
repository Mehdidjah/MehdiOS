import { EmptyState } from '@/app/components/ui/empty-state'
import { ScrollView } from '@/app/components/ui/scroll-view'
import {
  IconChevronRight,
  IconColumns3,
  IconLayoutGrid,
  IconList,
  IconPhoto,
  type TablerIcon,
} from '@tabler/icons-react'
import Image from 'next/image'
import type { ComponentProps } from 'react'
import type { FinderItem } from './items'

export type FinderViewMode = 'grid' | 'list' | 'columns' | 'gallery'

export const viewModes: {
  mode: FinderViewMode
  icon: TablerIcon
  label: string
}[] = [
  { mode: 'grid', icon: IconLayoutGrid, label: 'Icon View' },
  { mode: 'list', icon: IconList, label: 'List View' },
  { mode: 'columns', icon: IconColumns3, label: 'Column View' },
  { mode: 'gallery', icon: IconPhoto, label: 'Gallery View' },
]

interface FinderViewProps {
  detailLabel: string
  items: FinderItem[]
  onOpen: (item: FinderItem) => void
  onSelect: (id: string | null) => void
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

/** Selects its item with a click, and opens it with two or with Enter. */
function ItemButton({
  className,
  item,
  onOpen,
  onSelect,
  ...props
}: Omit<ComponentProps<'button'>, 'onSelect'> & {
  item: FinderItem
  onOpen: (item: FinderItem) => void
  onSelect: (id: string) => void
}) {
  return (
    <button
      className={`focus-visible:outline-tint outline-none focus-visible:outline-2 ${className}`}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(item.id)
      }}
      onDoubleClick={() => onOpen(item)}
      onKeyDown={(event) => {
        if (event.key !== 'Enter') return
        event.preventDefault()
        onOpen(item)
      }}
      title={item.description}
      type="button"
      {...props}
    />
  )
}

const selectedClass = 'bg-(--lg-fill) text-white'

function GridView({ items, onOpen, onSelect, selectedItem }: FinderViewProps) {
  return (
    <ScrollView>
      <div
        className="grid min-h-full grid-cols-[repeat(auto-fill,minmax(116px,1fr))] content-start gap-x-2 gap-y-4 px-4 pt-2 pb-5"
        onClick={() => onSelect(null)}
      >
        {items.map((item) => {
          const isSelected = item === selectedItem

          return (
            <ItemButton
              aria-pressed={isSelected}
              className="group flex min-w-0 flex-col items-center gap-1 rounded-[14px] text-center"
              item={item}
              key={item.id}
              onOpen={onOpen}
              onSelect={onSelect}
            >
              <span
                className={`flex h-20 w-full items-center justify-center rounded-[14px] transition-[background-color] duration-100 ${
                  isSelected ? 'bg-pressed' : 'group-hover:bg-cell'
                }`}
              >
                <ItemIcon className="h-16 max-w-24" item={item} sizes="96px" />
              </span>
              <span
                className={`text-subhead max-w-full truncate rounded-md px-1.5 py-px ${
                  isSelected ? selectedClass : ''
                }`}
              >
                {item.name}
              </span>
            </ItemButton>
          )
        })}
      </div>
    </ScrollView>
  )
}

const columnsClass =
  'grid w-full grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.2fr)] items-center gap-3 px-3'

function ListView({
  detailLabel,
  items,
  onOpen,
  onSelect,
  selectedItem,
}: FinderViewProps) {
  return (
    <ScrollView>
      <div className="px-3 pt-1 pb-4">
        <div
          className={`${columnsClass} border-separator text-caption text-secondary border-b pb-1.5 font-semibold`}
        >
          <span className="pl-8">Name</span>
          <span>Kind</span>
          <span>{detailLabel}</span>
        </div>
        <div className="pt-1.5">
          {items.map((item) => {
            const isSelected = item === selectedItem
            const detailClass = `truncate ${isSelected ? '' : 'text-secondary'}`

            return (
              <ItemButton
                aria-pressed={isSelected}
                className={`${columnsClass} h-8 rounded-lg text-left ${
                  isSelected ? selectedClass : 'even:bg-cell hover:bg-pressed'
                }`}
                item={item}
                key={item.id}
                onOpen={onOpen}
                onSelect={onSelect}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <ItemIcon className="size-6" item={item} sizes="24px" />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className={detailClass}>{item.kind}</span>
                <span className={detailClass}>{item.detail}</span>
              </ItemButton>
            )
          })}
        </div>
      </div>
    </ScrollView>
  )
}

function ColumnView({
  items,
  onOpen,
  onSelect,
  selectedItem,
}: FinderViewProps) {
  return (
    <div className="divide-separator flex min-h-0 flex-1 divide-x">
      <ScrollView className="px-2 pb-3">
        {items.map((item) => {
          const isSelected = item === selectedItem

          return (
            <ItemButton
              aria-pressed={isSelected}
              className={`flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left ${
                isSelected ? selectedClass : 'hover:bg-cell'
              }`}
              item={item}
              key={item.id}
              onOpen={onOpen}
              onSelect={onSelect}
            >
              <ItemIcon className="size-6" item={item} sizes="24px" />
              <span className="min-w-0 flex-1 truncate">{item.name}</span>
              <IconChevronRight
                aria-hidden
                className={`size-3.5 shrink-0 ${isSelected ? '' : 'text-tertiary'}`}
                stroke={2.2}
              />
            </ItemButton>
          )
        })}
      </ScrollView>

      <ScrollView className="px-5 pb-5">
        {selectedItem ? (
          <div className="flex min-h-full flex-col pt-2">
            <ItemIcon
              className="aspect-[16/10] w-full"
              item={selectedItem}
              sizes="320px"
            />
            <p className="text-headline pt-3 font-semibold">
              {selectedItem.name}
            </p>
            <p className="text-subhead text-secondary">
              {selectedItem.kind} · {selectedItem.detail}
            </p>
            <p className="text-secondary pt-3 text-pretty">
              {selectedItem.description}
            </p>
          </div>
        ) : (
          <NothingSelected />
        )}
      </ScrollView>
    </div>
  )
}

function GalleryView({
  items,
  onOpen,
  onSelect,
  selectedItem,
}: FinderViewProps) {
  const shownItem = selectedItem ?? items[0]

  return (
    <div className="flex min-h-0 flex-1 flex-col pt-(--bar)">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 pb-4">
        <ItemButton
          aria-label={`Open ${shownItem.name}`}
          className="flex min-h-0 w-full flex-1 items-center justify-center rounded-[14px]"
          item={shownItem}
          onOpen={onOpen}
          onSelect={onSelect}
        >
          <ItemIcon
            className="aspect-[16/10] h-full max-w-full"
            item={shownItem}
            sizes="640px"
          />
        </ItemButton>
        <p className="font-semibold">{shownItem.name}</p>
      </div>

      <div className="border-separator flex shrink-0 scrollbar-none gap-1.5 overflow-x-auto overscroll-contain border-t p-3">
        {items.map((item) => {
          const isSelected = item === shownItem

          return (
            <ItemButton
              aria-label={`Preview ${item.name}`}
              aria-pressed={isSelected}
              className={`shrink-0 rounded-xl p-1.5 -outline-offset-2 transition-[background-color] duration-100 ${
                isSelected ? 'bg-pressed' : 'hover:bg-cell'
              }`}
              item={item}
              key={item.id}
              onOpen={onOpen}
              onSelect={onSelect}
            >
              <ItemIcon
                className="aspect-[16/10] h-12"
                item={item}
                sizes="96px"
              />
            </ItemButton>
          )
        })}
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

function NothingSelected() {
  return <EmptyState icon={<IconPhoto />} title="Nothing Selected" />
}

/** The picture of a project, or the icon of a folder, inside the given box. */
function ItemIcon({
  className,
  item,
  sizes,
}: {
  className: string
  item: FinderItem
  sizes: string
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
      className={`bg-cell relative block aspect-[16/10] shrink-0 overflow-hidden rounded-md after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-black/10 dark:after:inset-ring-white/10 ${className}`}
    >
      <Image
        alt=""
        className="object-cover object-top"
        fill
        sizes={sizes}
        src={item.thumbnail}
      />
    </span>
  )
}
