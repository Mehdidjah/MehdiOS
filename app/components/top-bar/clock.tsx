'use client'

import { useNow } from '@/app/hooks/use-now'
import { formatDate, formatTime } from '@/app/utils/clock'

export function Clock() {
  const now = useNow()

  return (
    <div className="space-x-2 font-semibold tracking-[0.01em] text-white/92 tabular-nums">
      <span>{now && formatDate(now)}</span>
      <span>{now && formatTime(now)}</span>
    </div>
  )
}
