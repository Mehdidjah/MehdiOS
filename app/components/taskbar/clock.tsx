'use client'

import { clock_utils } from '@/app/utils'
import { useEffect, useState } from 'react'

export function TaskbarClock() {
  // Starts empty: the page is prerendered at build time, so a server-side
  // time would never match the visitor's clock and break hydration.
  const [clock, setClock] = useState<{ time: string; date: string }>({
    time: '',
    date: '',
  })

  useEffect(() => {
    const tick = () => {
      setClock({
        time: clock_utils.getCurrentTime(),
        date: clock_utils.getCurrentDate(),
      })
    }
    tick()
    const interval_id = setInterval(tick, 1000)
    return () => {
      clearInterval(interval_id)
    }
  }, [])

  return (
    <div className="space-x-2 font-semibold tabular-nums tracking-[0.01em] text-white/92">
      <span>{clock.date}</span>
      <span>{clock.time}</span>
    </div>
  )
}
