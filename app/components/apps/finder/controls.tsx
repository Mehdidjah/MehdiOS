import { FinderIcon, type FinderIconName } from './icons'

export function SidebarItem({
  active,
  icon,
  iconClass,
  label,
  onClick,
}: {
  active: boolean
  icon: FinderIconName
  iconClass: string
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-label={label}
      className={`flex w-full items-center justify-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] font-medium transition-all md:justify-start ${
        active
          ? 'bg-black/10 text-black dark:bg-white/10 dark:text-white'
          : 'text-[#4A4A4A] hover:bg-black/5 dark:text-[#D0D0D0] dark:hover:bg-white/5'
      }`}
      onClick={onClick}
      type="button"
    >
      <FinderIcon className={`shrink-0 ${iconClass}`} name={icon} />
      <span className="hidden truncate md:inline">{label}</span>
    </button>
  )
}

export function NavigationButton({
  disabled,
  icon,
  label,
  onClick,
}: {
  disabled: boolean
  icon: FinderIconName
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-label={label}
      className="rounded-lg p-1 text-[#5F5F5F] transition hover:bg-black/5 disabled:opacity-35 disabled:hover:bg-transparent dark:text-gray-300 dark:hover:bg-white/5"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <FinderIcon name={icon} size={18} />
    </button>
  )
}

export function ViewButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean
  icon: FinderIconName
  label: string
  onClick: () => void
}) {
  return (
    <button
      aria-label={label}
      className={`rounded-lg p-1 transition ${
        active
          ? 'bg-white text-gray-800 shadow-sm dark:bg-[#2D2D2D] dark:text-white dark:shadow-md'
          : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'
      }`}
      onClick={onClick}
      title={label}
      type="button"
    >
      <FinderIcon name={icon} size={13} />
    </button>
  )
}

export function ToolbarButton({
  active = false,
  disabled = false,
  icon,
  label,
  onClick,
}: {
  active?: boolean
  disabled?: boolean
  icon: FinderIconName
  label: string
  onClick?: () => void
}) {
  return (
    <button
      aria-label={label}
      className={`rounded-lg border p-1.5 transition disabled:cursor-default ${
        active
          ? 'border-[#B8CDE9] bg-[#E0EEFF] text-[#004BB3] dark:border-white/15 dark:bg-white/10 dark:text-white'
          : 'border-[#D5D5D5] text-gray-600 hover:bg-black/5 disabled:hover:bg-transparent dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5 dark:disabled:hover:bg-transparent'
      }`}
      disabled={disabled}
      onClick={onClick}
      title={label}
      type="button"
    >
      <FinderIcon name={icon} size={14} />
    </button>
  )
}

export function MenuButton({
  danger = false,
  label,
  onClick,
}: {
  danger?: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      className={`w-full px-3 py-1.5 text-left transition ${
        danger
          ? 'text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-400'
          : 'hover:bg-[#007AFF] hover:text-white'
      }`}
      onClick={onClick}
      role="menuitem"
      type="button"
    >
      {label}
    </button>
  )
}

export function MenuSeparator() {
  return <div className="my-1 border-t border-[#E5E5E5] dark:border-white/10" />
}

export function SearchField({
  className,
  label,
  onChange,
  value,
}: {
  className: string
  label: string
  onChange: (value: string) => void
  value: string
}) {
  return (
    <>
      <FinderIcon
        className="pointer-events-none absolute left-2.5 text-gray-400"
        name="search"
        size={13}
      />
      <input
        aria-label={label}
        className={`rounded-full border border-[#D0D0D0] bg-[#EAEAEA] pr-2.5 pl-8 text-[11px] text-gray-800 transition outline-none placeholder:text-gray-500 focus:bg-white focus:ring-1 focus:ring-blue-400 dark:border-white/10 dark:bg-[#1E1E1E] dark:text-white dark:placeholder:text-gray-500 dark:focus:bg-[#2D2D2D] dark:focus:ring-blue-500 ${className}`}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search"
        type="search"
        value={value}
      />
    </>
  )
}
