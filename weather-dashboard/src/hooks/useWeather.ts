import { useReducer, useEffect } from 'react'
import type { City, WeatherData } from '../types/weather'

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: WeatherData }
  | { type: 'FETCH_ERROR'; payload: string }

interface WeatherState {
  data: WeatherData | null
  loading: boolean
  error: string | null
}

const initialState: WeatherState = { data: null, loading: false, error: null }

function reducer(state: WeatherState, action: Action): WeatherState {
  switch (action.type) {
    case 'FETCH_START':
      return { data: null, loading: true, error: null }
    case 'FETCH_SUCCESS':
      return { data: action.payload, loading: false, error: null }
    case 'FETCH_ERROR':
      return { data: null, loading: false, error: action.payload }
    default:
      return state
  }
}

export function useWeather(city: City | null): WeatherState {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (!city) return

    let cancelled = false
    dispatch({ type: 'FETCH_START' })

    fetch(`/api/forecast?lat=${city.latitude}&lon=${city.longitude}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Weather API error: ${res.status}`)
        return res.json() as Promise<WeatherData>
      })
      .then((data) => {
        if (!cancelled) dispatch({ type: 'FETCH_SUCCESS', payload: data })
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Unknown error'
        if (!cancelled) dispatch({ type: 'FETCH_ERROR', payload: message })
      })

    return () => { cancelled = true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city?.id])

  if (!city) return initialState
  return state
}
