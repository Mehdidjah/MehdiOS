import { Button } from 'glisse'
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

export function ToolbarButton({
  disabled = false,
  icon,
  label,
  onClick,
}: {
  disabled?: boolean
  icon: FinderIconName
  label: string
  onClick?: () => void
}) {
  return (
    <Button
      aria-label={label}
      disabled={disabled}
      icon={<FinderIcon name={icon} />}
      onClick={onClick}
      size="sm"
      title={label}
    />
  )
}
