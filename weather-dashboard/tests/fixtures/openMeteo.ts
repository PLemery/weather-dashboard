import type { WeatherData } from '../../src/types/weather'

// Raw Open-Meteo /v1/forecast response for London on 2026-03-11 at noon
export const MOCK_API_RESPONSE = {
  current: {
    temperature_2m: 15,
    relative_humidity_2m: 72,
    wind_speed_10m: 20,
    uv_index: 3,
    weather_code: 2,
    time: '2026-03-11T12:00',
  },
  daily: {
    time: ['2026-03-11','2026-03-12','2026-03-13','2026-03-14','2026-03-15','2026-03-16','2026-03-17'],
    weather_code: [2, 61, 3, 0, 1, 80, 0],
    temperature_2m_max: [16, 14, 13, 18, 17, 12, 20],
    temperature_2m_min: [8, 9, 7, 10, 9, 7, 11],
    precipitation_probability_max: [10, 70, 40, 5, 15, 60, 5],
  },
  hourly: {
    time: Array.from({ length: 24 }, (_, i) => `2026-03-11T${String(i).padStart(2, '0')}:00`),
    temperature_2m: Array.from({ length: 24 }, (_, i) => 10 + i * 0.5),
    precipitation: Array.from({ length: 24 }, () => 0),
  },
}

// A mapped WeatherData value, for tests that sit above the Open-Meteo client
export function makeWeatherData(temperature = 15): WeatherData {
  return {
    current: { temperature, humidity: 72, windSpeed: 20, uvIndex: 3, weatherCode: 2, time: '2026-03-11T12:00' },
    forecast: [],
    hourly: [],
  }
}
