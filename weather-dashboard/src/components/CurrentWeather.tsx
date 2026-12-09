import React from 'react'
import * as wi from 'react-icons/wi'
import type { CurrentWeatherProps } from '../types/weather'
import { celsiusToFahrenheit, kphToMph, wmoCodeToLabel, wmoCodeToIconName } from '../utils/weatherHelpers'

// WHO UV index bands; colour is the standard public-health scale, used only on the meter
function uvBand(uv: number): { label: string; color: string } {
  if (uv < 3) return { label: 'Low', color: '#2f9e44' }
  if (uv < 6) return { label: 'Moderate', color: '#d9a400' }
  if (uv < 8) return { label: 'High', color: '#e8590c' }
  if (uv < 11) return { label: 'Very high', color: '#d6336c' }
  return { label: 'Extreme', color: '#7048e8' }
}

export function CurrentWeather({ data, unit, onToggleUnit, city, today }: CurrentWeatherProps) {
  const toUnit = (c: number) => (unit === 'F' ? celsiusToFahrenheit(c) : Math.round(c))
  const temp = toUnit(data.temperature)
  const windSpeed = unit === 'F' ? kphToMph(data.windSpeed) : data.windSpeed
  const windUnit = unit === 'F' ? 'mph' : 'km/h'
  const label = wmoCodeToLabel(data.weatherCode)
  const iconName = wmoCodeToIconName(data.weatherCode)
  const WeatherIcon = (wi as Record<string, React.ElementType>)[iconName] ?? wi.WiDaySunny
  const uv = uvBand(data.uvIndex)
  const uvPercent = Math.min((data.uvIndex / 11) * 100, 100)
  const otherUnit = unit === 'C' ? 'F' : 'C'

  const asOf = city
    ? new Date(data.time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    : null

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-center">
      {/* Now readout */}
      <div className="text-white min-w-0">
        <div className="flex items-center gap-3">
          {city && <h2 className="text-2xl sm:text-3xl font-semibold leading-tight truncate min-w-0">{city.name}</h2>}
          <button
            onClick={onToggleUnit}
            aria-label={unit === 'C' ? 'Switch to °F / mph' : 'Switch to °C / km/h'}
            className="shrink-0 h-8 px-3.5 rounded-full bg-white/15 text-sm font-semibold text-white hover:bg-white hover:text-navy transition-colors duration-200"
          >
            {`Show °${otherUnit}`}
          </button>
        </div>
        {city && (
          <p className="mt-1 text-[15px] text-white/95">
            {[city.admin1, city.country].filter(Boolean).join(', ')}
            {asOf && <span className="whitespace-nowrap"> · As of {asOf}</span>}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between sm:justify-start gap-4 sm:gap-10">
          <div className="flex items-start leading-none">
            <span className="tnum text-[6.5rem] sm:text-[8rem] font-semibold tracking-[-0.04em] leading-[0.85]">
              {temp}
            </span>
            <span className="text-3xl sm:text-4xl font-semibold mt-2 ml-1">{`°${unit}`}</span>
          </div>
          <WeatherIcon className="shrink-0 text-white w-24 h-24 sm:w-36 sm:h-36 lg:w-48 lg:h-48" aria-hidden="true" />
        </div>

        <p className="mt-3 text-2xl font-semibold">{label}</p>
        {today && (
          <p className="mt-1 text-lg text-white/95 tnum">
            Day {toUnit(today.tempMax)}° · Night {toUnit(today.tempMin)}°
          </p>
        )}
      </div>

      {/* Today's details module, set on the sky */}
      <section className="rounded-xl bg-white text-ink shadow-pop">
        <h3 className="px-5 pt-4 pb-1 text-lg font-bold">Today&rsquo;s Details</h3>
        <dl className="px-5 pb-3 divide-y divide-line">
          <div className="flex items-center gap-3 py-3">
            <wi.WiHumidity className="text-accent shrink-0" size={26} aria-hidden="true" />
            <dt className="flex-1 text-ink-2">Humidity</dt>
            <dd className="tnum font-semibold">{`${data.humidity}%`}</dd>
          </div>
          <div className="flex items-center gap-3 py-3">
            <wi.WiStrongWind className="text-accent shrink-0" size={26} aria-hidden="true" />
            <dt className="flex-1 text-ink-2">Wind</dt>
            <dd className="tnum font-semibold">{`${windSpeed} ${windUnit}`}</dd>
          </div>
          <div className="py-3">
            <div className="flex items-center gap-3">
              <wi.WiDaySunny className="text-accent shrink-0" size={26} aria-hidden="true" />
              <dt className="flex-1 text-ink-2">UV index</dt>
              <dd className="tnum font-semibold">
                {`${Math.round(data.uvIndex)} of 11`}
                <span className="ml-1.5 font-normal text-ink-2">{uv.label}</span>
              </dd>
            </div>
            <div
              className="mt-2.5 ml-[38px] h-1.5 rounded-full bg-line-soft overflow-hidden"
              role="meter"
              aria-label={`UV index ${data.uvIndex}`}
              aria-valuenow={data.uvIndex}
              aria-valuemin={0}
              aria-valuemax={11}
            >
              <div
                className="h-full rounded-full transition-[width] duration-700 ease-out-expo"
                style={{ width: `${uvPercent}%`, backgroundColor: uv.color }}
              />
            </div>
          </div>
        </dl>
      </section>
    </div>
  )
}
