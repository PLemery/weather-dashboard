import { forecastCache } from '../../../src/lib/forecastService'

export const dynamic = 'force-dynamic'

export async function GET() {
  return Response.json(forecastCache.stats(), { headers: { 'Cache-Control': 'no-store' } })
}
