import { IconCheck } from '@tabler/icons-react'

/** The circle with a check mark that shows which option is chosen. */
export function Choice({ isSelected }: { isSelected: boolean }) {
  return (
    <span
      className={`phone:size-6 flex size-[18px] items-center justify-center rounded-full ${
        isSelected ? 'bg-(--lg-fill) text-white' : 'border-tertiary border-2'
      }`}
    >
      {isSelected && (
        <IconCheck aria-hidden className="size-[66%]" stroke={3} />
      )}
    </span>
  )
}
