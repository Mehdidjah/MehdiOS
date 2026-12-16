'use server'

import { fetchWeatherApi } from 'openmeteo'

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

/** The current temperature in °C, or null when the forecast is unavailable. */
export async function getTemperature(latitude: number, longitude: number) {
  try {
    const [forecast] = await fetchWeatherApi(FORECAST_URL, {
      latitude,
      longitude,
      current: 'temperature_2m',
    })
    return forecast.current()?.variables(0)?.value() ?? null
  } catch {
    return null
  }
}
