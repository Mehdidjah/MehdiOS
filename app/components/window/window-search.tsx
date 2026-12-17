import { SearchField } from 'glisse'

export interface WindowSearch {
  /** What is searched, such as "Search notes". */
  label: string
  onChange: (query: string) => void
  query: string
}

/** The search field of a toolbar. It gives way in a narrow window. */
export function ToolbarSearch({ label, onChange, query }: WindowSearch) {
  return (
    <SearchField
      aria-label={label}
      className="w-[clamp(112px,24cqw,180px)]!"
      onValueChange={onChange}
      value={query}
    />
  )
}

/** The search field above the rows of a sidebar. */
export function SidebarSearch({ label, onChange, query }: WindowSearch) {
  return (
    <SearchField
      aria-label={label}
      onValueChange={onChange}
      size="md"
      value={query}
    />
  )
}
