import type { WeatherData, CurrentWeather, ForecastDay, HourlyPoint } from '../types/weather'

const BASE_URL = 'https://api.open-meteo.com/v1/forecast'

function buildUrl(lat: number, lon: number): string {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,uv_index,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    hourly: 'temperature_2m,precipitation',
    timezone: 'auto',
    forecast_days: '7',
  })
  return `${BASE_URL}?${params}`
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapResponse(data: any): WeatherData {
  if (!data?.current || !data?.daily || !data?.hourly) {
    throw new Error('Unexpected response shape from weather API')
  }
  const current: CurrentWeather = {
    temperature: data.current.temperature_2m,
    humidity: data.current.relative_humidity_2m,
    windSpeed: data.current.wind_speed_10m,
    uvIndex: data.current.uv_index,
    weatherCode: data.current.weather_code,
    time: data.current.time,
  }

  const forecast: ForecastDay[] = data.daily.time.map((date: string, i: number) => ({
    date,
    weatherCode: data.daily.weather_code[i],
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    precipitationProbability: data.daily.precipitation_probability_max[i],
  }))

  // Next 24 hours starting at the current hour (API times share the location's
  // local clock, so compare the "YYYY-MM-DDTHH" prefix). Clamp so we always get 24.
  const times: string[] = data.hourly.time
  const nowIdx = times.findIndex((t) => t.slice(0, 13) === String(current.time).slice(0, 13))
  const start = Math.max(0, Math.min(nowIdx < 0 ? 0 : nowIdx, times.length - 24))
  const hourly: HourlyPoint[] = times.slice(start, start + 24).map((time: string, j: number) => ({
    time,
    temperature: data.hourly.temperature_2m[start + j],
    precipitation: data.hourly.precipitation[start + j],
  }))

  return { current, forecast, hourly }
}

export async function fetchForecast(lat: number, lon: number): Promise<WeatherData> {
  const res = await fetch(buildUrl(lat, lon))
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`)
  return mapResponse(await res.json())
}
