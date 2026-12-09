# Weather Dashboard

**Live demo: [weather-dashboard-web.onrender.com](https://weather-dashboard-web.onrender.com)**

A full-stack weather dashboard built with Next.js and TypeScript. Search for any city, save favorites that sync across your devices, and get current conditions, a 7-day forecast, and an hourly temperature chart. A small Node.js backend caches forecasts so repeat lookups never hit the weather API.

**Stack:** Next.js, React, TypeScript, Node.js, Tailwind CSS

## Features

- **Auto-detects your location** on load and shows local weather
- **City search** with live results — shows city, state, and country
- **Save multiple cities** and switch between them instantly
- **Favorites sync across devices** — each browser gets a sync code; enter it on another device to load the same list
- **Cached forecasts** — a Node route handler serves repeat requests from memory and merges simultaneous requests into one upstream call (95% of upstream calls saved in load testing)
- **Current conditions** — temperature, humidity, wind speed, and UV index
- **7-day forecast** with high/low temps and weather icons
- **Hourly temperature chart** for the next 24 hours
- **°F / °C toggle** — wind speed switches between mph and km/h automatically
- **Dynamic themes** — background changes based on weather conditions (sunny, cloudy, rainy, snowy, etc.)
- **WMO weather icons** that match the current conditions

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Node.js** route handlers for the forecast cache and favorites API
- [Neon Postgres](https://neon.tech/) for favorites, via `@neondatabase/serverless`
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Recharts](https://recharts.org/) for the hourly chart
- [Vitest](https://vitest.dev/) + Testing Library for tests
- [Open-Meteo API](https://open-meteo.com/) — weather data, free, no API key
- [BigDataCloud API](https://www.bigdatacloud.com/) — reverse geocoding, free, no API key

## Backend

| Route | What it does |
|---|---|
| `GET /api/forecast?lat=&lon=` | Forecast for a location, served from a 15-minute in-memory cache. Locations are rounded to ~1 km so nearby lookups share an entry, and simultaneous requests for an uncached location share one upstream fetch. Sends `X-Cache: HIT`, `MISS` or `COALESCED`. |
| `GET /api/stats` | Cache counters since the server started: requests, hits, upstream calls, hit rate. |
| `POST /api/profile` | Creates an anonymous profile and returns its sync code (e.g. `K7QM-3XRD`). |
| `GET` / `PUT /api/favorites` | Reads or replaces the favorites for the sync code in the `x-sync-code` header. |

Favorites are **local-first**: the browser keeps a copy in `localStorage`, so the list appears instantly and keeps working offline, and changes are pushed to Postgres half a second after the last edit.

## Caching results

`npm run loadtest` replays 1,000 forecast requests against a freshly started server. They spread over 50 world cities, with the 10 most popular cities getting 60% of the traffic. It uses a fixed random seed and sends 10 requests at a time.

| Version | Requests | Calls to Open-Meteo | Saved |
|---|---|---|---|
| TTL cache only | 1,000 | 71–73 | 92.8% |
| TTL cache + request coalescing | 1,000 | 50 | 95.0% |

The first version made more than 50 upstream calls for 50 cities. When two requests for an uncached city arrived together, both missed the cache and both called the API. The load test exposed this, so the cache now keeps a map of in-flight fetches and makes later requests await the one already running. Upstream calls dropped to 50, one per city, which is the minimum. The occasional throttled request from the burst of duplicate calls also stopped.

## Project Structure

```
weather-dashboard/
├── app/
│   ├── layout.tsx, page.tsx     # Next.js shell
│   └── api/
│       ├── forecast/route.ts    # cached forecast endpoint
│       ├── stats/route.ts       # cache counters
│       ├── profile/route.ts     # creates a sync code
│       └── favorites/route.ts   # read / replace favorites
├── src/
│   ├── components/              # SearchBar, CurrentWeather, ForecastCard, HourlyChart, CityList, SyncPanel
│   ├── hooks/
│   │   ├── useWeather.ts        # fetches /api/forecast
│   │   └── useFavorites.ts      # local-first favorites with server sync
│   ├── lib/
│   │   ├── openMeteo.ts         # Open-Meteo client + response mapping
│   │   ├── forecastCache.ts     # TTL cache with hit/miss counters
│   │   ├── db.ts                # Postgres queries
│   │   ├── syncCode.ts          # generate / normalize sync codes
│   │   └── validation.ts        # request body validation
│   └── App.tsx
├── db/schema.sql                # profiles + favorites tables
├── scripts/loadtest.ts          # measures upstream calls saved
└── tests/                       # Vitest suites
```

## Running locally

```bash
cd weather-dashboard
cp .env.example .env.local   # add a Postgres connection string
psql "$DATABASE_URL" -f db/schema.sql
npm install
npm run dev
```
