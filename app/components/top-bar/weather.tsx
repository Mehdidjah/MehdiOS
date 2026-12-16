'use client'

import { getTemperature } from '@/app/actions/weather'
import { useEffect, useState } from 'react'

const getPosition = () =>
  new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 10_000,
    })
  })

const loadTemperature = async () => {
  try {
    const { coords } = await getPosition()
    return await getTemperature(coords.latitude, coords.longitude)
  } catch {
    return null
  }
}

/** The temperature outside, if the visitor shares their location. */
export function Weather() {
  // Undefined while loading and null when it is not available.
  const [temperature, setTemperature] = useState<number | null>()

  useEffect(() => {
    let isCancelled = false

    void loadTemperature().then((value) => {
      if (!isCancelled) setTemperature(value)
    })

    return () => {
      isCancelled = true
    }
  }, [])

  return (
    <div className="font-semibold tracking-[0.01em] text-white/92 tabular-nums">
      {temperature === undefined
        ? 'Loading...'
        : `${temperature?.toFixed(1) ?? '--'} °C`}
    </div>
  )
}
