'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { WiDayCloudy } from 'react-icons/wi'
import { SearchBar } from './components/SearchBar'
import { CurrentWeather } from './components/CurrentWeather'
import { ForecastCard } from './components/ForecastCard'
import { HourlyChart } from './components/HourlyChart'
import { CityList } from './components/CityList'
import { useWeather } from './hooks/useWeather'
import { getUserLocation } from './utils/geolocation'
import type { City } from './types/weather'

const STORAGE_KEY = 'weather-dashboard-cities'

// Sky colour for the "now" band, keyed off the WMO weather code. Solid colours
// (not gradient classes) so the band can cross-fade when the weather changes.
function getSkyColor(code: number | undefined): string {
  if (code === undefined) return '#16306a'
  if (code <= 1) return '#1d5fd1'                                      // clear
  if (code <= 3) return '#3b5a86'                                      // cloud
  if (code >= 45 && code <= 48) return '#56677c'                       // fog
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return '#4c6d98' // snow
  if (code >= 95) return '#2b2160'                                     // storm
  return '#1c3a6e'                                                     // rain / drizzle
}

function Module({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="h-full flex flex-col rounded-xl bg-white border border-line shadow-module overflow-hidden">
      <h2 className="px-5 pt-4 pb-2 text-lg font-bold">{title}</h2>
      {children}
    </section>
  )
}

function App() {
  const [savedCities, setSavedCities] = useState<City[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') }
    catch { return [] }
  })
  const [activeCity, setActiveCity] = useState<City | null>(() => {
    try {
      const cities: City[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
      return cities[0] ?? null
    } catch { return null }
  })
  const [unit, setUnit] = useState<'C' | 'F'>('F')
  const { data, loading, error } = useWeather(activeCity)

  const handleCitySelect = useCallback((city: City) => {
    setSavedCities((prev) => {
      const existing = prev.find(
        (c) => c.name === city.name && c.country === city.country && c.admin1 === city.admin1
      )
      if (existing) {
        setActiveCity(existing)
        return prev
      }
      setActiveCity(city)
      return [...prev, city]
    })
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedCities))
  }, [savedCities])

  useEffect(() => {
    getUserLocation()
      .then(({ latitude, longitude }) =>
        fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`)
          .then((r) => r.json())
          .then((place) => handleCitySelect({
            id: crypto.randomUUID(),
            name: place.city || place.locality || place.principalSubdivision || 'My Location',
            latitude,
            longitude,
            country: place.countryName ?? '',
            admin1: place.principalSubdivision || undefined,
          }))
      )
      .catch(() => {})
  }, [handleCitySelect])

  const removeCity = (id: string) => {
    setSavedCities((prev) => prev.filter((c) => c.id !== id))
    if (activeCity?.id === id) setActiveCity(null)
  }

  return (
    <div className="min-h-screen bg-ground text-ink">
      {/* Shell bar: wordmark, search, saved locations */}
      <header className="on-dark bg-navy text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 py-3">
            <div className="flex items-center gap-1.5 shrink-0">
              <WiDayCloudy size={34} aria-hidden="true" className="-ml-1" />
              <h1 className="text-xl font-bold">Weather Dashboard</h1>
            </div>
            <div className="w-full sm:max-w-md sm:ml-auto">
              <SearchBar onCitySelect={handleCitySelect} />
            </div>
          </div>
          <nav aria-label="Saved cities" className="pb-3">
            <CityList
              cities={savedCities}
              activeCity={activeCity}
              onCitySelect={setActiveCity}
              onRemoveCity={removeCity}
            />
          </nav>
        </div>
      </header>

      {/* Sky band: colour follows the current conditions */}
      <section
        aria-label="Current conditions"
        className="on-dark transition-colors duration-700 ease-out-expo"
        style={{ backgroundColor: getSkyColor(data?.current.weatherCode) }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          {data ? (
            <CurrentWeather
              data={data.current}
              unit={unit}
              onToggleUnit={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
              city={activeCity ?? undefined}
              today={data.forecast[0]}
            />
          ) : (
            <div className="text-white py-10" aria-live="polite">
              {loading ? (
                <p className="text-2xl font-semibold">Loading weather for {activeCity?.name}…</p>
              ) : error ? (
                <>
                  <p className="text-2xl font-semibold">Couldn&rsquo;t load the forecast.</p>
                  <p className="mt-1 text-white/80">{error} Check your connection or pick another city.</p>
                </>
              ) : (
                <>
                  <p className="text-3xl font-semibold">Where are you headed?</p>
                  <p className="mt-1 text-lg text-white/80">Search for a city above to see its forecast.</p>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Forecast feed */}
      {data && (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid gap-5 lg:grid-cols-[1fr_340px] items-stretch">
          <Module title="Hourly Forecast">
            <HourlyChart hours={data.hourly} unit={unit} />
          </Module>
          <Module title="7-Day Forecast">
            <ul className="divide-y divide-line pb-1">
              {data.forecast.map((day, i) => (
                <li key={day.date}>
                  <ForecastCard day={day} unit={unit} label={i === 0 ? 'Today' : undefined} />
                </li>
              ))}
            </ul>
          </Module>
        </main>
      )}
    </div>
  )
}

export default App
