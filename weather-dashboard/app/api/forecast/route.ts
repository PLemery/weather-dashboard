import { forecastCache, parseCoords } from '../../../src/lib/forecastService'

export async function GET(request: Request) {
  const coords = parseCoords(new URL(request.url).searchParams)
  if (!coords) {
    return Response.json({ error: 'lat and lon must be valid coordinates' }, { status: 400 })
  }

  try {
    const { data, hit } = await forecastCache.get(coords.lat, coords.lon)
    return Response.json(data, {
      headers: { 'X-Cache': hit ? 'HIT' : 'MISS', 'Cache-Control': 'public, max-age=300' },
    })
  } catch {
    return Response.json({ error: 'Weather service unavailable' }, { status: 502 })
  }
}
