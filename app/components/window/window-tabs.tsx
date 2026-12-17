import { IconX } from '@tabler/icons-react'
import { Glass } from 'glisse'

interface Tab {
  id: string
  title: string
}

/** The open tabs of a window, in a row that they share evenly. */
export function WindowTabs({
  activeId,
  label,
  onClose,
  onSelect,
  tabs,
}: {
  activeId: string
  label: string
  onClose: (id: string) => void
  onSelect: (id: string) => void
  tabs: Tab[]
}) {
  return (
    <Glass
      aria-label={label}
      className="flex h-8 gap-0.5 rounded-full p-0.5"
      role="tablist"
    >
      {tabs.map(({ id, title }) => {
        const isActive = id === activeId

        return (
          <div
            className={`group relative flex min-w-0 flex-1 rounded-full transition-[background-color] duration-150 ${
              isActive ? 'bg-(--lg-selection)' : 'hover:bg-(--lg-hover)'
            }`}
            key={id}
            role="presentation"
          >
            <button
              aria-selected={isActive}
              className={`text-subhead min-w-0 flex-1 truncate rounded-full px-8 text-center font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--lg-ring) ${
                isActive ? 'text-label' : 'text-secondary'
              }`}
              onClick={() => onSelect(id)}
              role="tab"
              title={title}
              type="button"
            >
              {title}
            </button>
            <button
              aria-label={`Close ${title}`}
              className="text-secondary absolute inset-y-0.5 left-0.5 flex size-6 items-center justify-center rounded-full opacity-0 transition-opacity duration-150 group-hover:opacity-100 hover:bg-(--lg-hover) focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-(--lg-ring)"
              onClick={() => onClose(id)}
              type="button"
            >
              <IconX aria-hidden className="size-3" stroke={2.4} />
            </button>
          </div>
        )
      })}
    </Glass>
  )
}
