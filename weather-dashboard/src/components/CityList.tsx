import type { CityListProps } from '../types/weather'

// Saved locations as a horizontal chip row in the top bar
export function CityList({ cities, activeCity, onCitySelect, onRemoveCity }: CityListProps) {
  if (cities.length === 0) {
    return (
      <p className="text-sm text-white/75 py-1.5">
        No saved cities yet. Search above to add one.
      </p>
    )
  }

  return (
    <ul className="flex flex-wrap sm:flex-nowrap gap-2 sm:overflow-x-auto no-scrollbar py-0.5">
      {cities.map((city) => {
        const isActive = activeCity?.id === city.id
        const region = city.admin1 ?? city.country
        return (
          <li
            key={city.id}
            className={[
              'group shrink-0 flex items-center h-9 rounded-full transition-colors duration-150',
              isActive ? 'bg-white text-navy' : 'bg-white/10 text-white hover:bg-white/20',
            ].join(' ')}
          >
            <button
              onClick={() => onCitySelect(city)}
              aria-current={isActive ? 'true' : undefined}
              title={[city.name, city.admin1, city.country].filter(Boolean).join(', ')}
              className="flex items-baseline gap-1.5 pl-4 pr-1 h-full rounded-full max-w-[16rem]"
            >
              <span className="font-semibold truncate">{city.name}</span>
              {region && (
                <span className={`text-sm truncate ${isActive ? 'text-ink-2' : 'text-white/70'}`}>{region}</span>
              )}
            </button>
            <button
              onClick={() => onRemoveCity(city.id)}
              aria-label={`Remove ${city.name}`}
              className={[
                'mr-1 w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150',
                isActive
                  ? 'text-ink-2 hover:bg-ground hover:text-ink'
                  : 'text-white/60 hover:bg-white/20 hover:text-white',
              ].join(' ')}
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
