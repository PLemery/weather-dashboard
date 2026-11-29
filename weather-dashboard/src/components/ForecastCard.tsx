import React from 'react'
import * as wi from 'react-icons/wi'
import type { ForecastCardProps } from '../types/weather'
import { celsiusToFahrenheit, wmoCodeToIconName, wmoCodeToLabel } from '../utils/weatherHelpers'

// One row of the daily list: day · icon + condition · rain chance · high / low
export function ForecastCard({ day, unit, label }: ForecastCardProps) {
  const high = unit === 'F' ? celsiusToFahrenheit(day.tempMax) : Math.round(day.tempMax)
  const low = unit === 'F' ? celsiusToFahrenheit(day.tempMin) : Math.round(day.tempMin)
  const iconName = wmoCodeToIconName(day.weatherCode)
  const WeatherIcon = (wi as Record<string, React.ElementType>)[iconName] ?? wi.WiDaySunny
  const dayLabel = label ?? new Date(day.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })
  const wet = day.precipitationProbability >= 30

  return (
    <div className="grid grid-cols-[3.5rem_1fr_auto_5.5rem] sm:grid-cols-[4.5rem_1fr_4.5rem_6rem] items-center gap-3 px-5 py-3">
      <span className="font-semibold">{dayLabel}</span>

      <span className="flex items-center gap-2 min-w-0">
        <WeatherIcon className="shrink-0 text-accent" size={30} aria-hidden="true" />
        <span className="hidden sm:block truncate text-ink-2">{wmoCodeToLabel(day.weatherCode)}</span>
      </span>

      <span
        className={`flex items-center justify-end gap-0.5 tnum text-sm ${wet ? 'text-rain font-semibold' : 'text-ink-2'}`}
        aria-label={`${day.precipitationProbability}% chance of rain`}
      >
        <wi.WiRaindrop size={20} aria-hidden="true" className="-mr-0.5" />
        {day.precipitationProbability}%
      </span>

      <span className="flex items-baseline justify-end gap-2 tnum">
        <span className="text-lg font-bold">{high}°</span>
        <span className="text-ink-2">{low}°</span>
      </span>
    </div>
  )
}
