import { useState, useEffect, useRef } from 'react'
import type { SearchBarProps, City, GeocodingResult } from '../types/weather'
import { searchCities } from '../utils/weatherHelpers'


export function SearchBar({ onCitySelect }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [isFocused, setIsFocused] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!query.trim()) {
      debounceRef.current = setTimeout(() => setResults([]), 0)
      return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
    }
    debounceRef.current = setTimeout(() => {
      searchCities(query).then(setResults).catch(() => setResults([]))
    }, 300)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setResults([])
        setIsFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSelect(result: GeocodingResult) {
    const city: City = {
      id: crypto.randomUUID(),
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      country: result.country,
      admin1: result.admin1,
    }
    onCitySelect(city)
    setQuery('')
    setResults([])
    setIsFocused(false)
  }

  // Deduplicate: keep only first result per name+admin1 combination
  const dedupedResults = results.filter((r, i, arr) =>
    arr.findIndex((x) => x.name === r.name && x.admin1 === r.admin1) === i
  )

  const showDropdown = dedupedResults.length > 0 && isFocused

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={[
          'relative flex items-center gap-2 h-11 rounded-full bg-white transition-shadow duration-200',
          isFocused ? 'shadow-[0_0_0_3px_rgba(255,255,255,0.35)]' : '',
        ].join(' ')}
      >
        <svg
          className="ml-4 shrink-0 text-ink-2"
          width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7.5" />
          <line x1="21" y1="21" x2="16.4" y2="16.4" />
        </svg>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search city or town"
          aria-label="Search for a city"
          className="flex-1 min-w-0 h-full pr-4 bg-transparent text-[16px] text-ink placeholder:text-ink-2 outline-none focus-visible:outline-none"
        />

        {query && (
          <button
            onClick={() => { setQuery(''); setResults([]) }}
            className="mr-2 w-8 h-8 rounded-full flex items-center justify-center text-ink-2 hover:bg-ground hover:text-ink transition-colors duration-150"
            aria-label="Clear search"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {showDropdown && (
        <ul className="absolute top-full left-0 right-0 mt-2 z-50 rounded-xl bg-white border border-line shadow-pop overflow-hidden py-1">
          {dedupedResults.map((r) => (
            <li key={`${r.latitude}-${r.longitude}`}>
              <button
                onClick={() => handleSelect(r)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-ground focus-visible:bg-ground transition-colors duration-150"
              >
                <svg
                  width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className="text-accent shrink-0" aria-hidden="true"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink truncate">{r.name}</span>
                  <span className="block text-sm text-ink-2 truncate">
                    {[r.admin1, r.country].filter(Boolean).join(', ')}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
