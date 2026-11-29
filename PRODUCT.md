# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primarily recruiters and developers viewing a front-end portfolio piece via the live demo link (weather-dashboard-r3uj.onrender.com). They open it once, briefly, to judge craft and polish.

## Product Purpose
A single-page weather dashboard: search any city, save favorites, and read current conditions, a 7-day forecast, and a 24-hour temperature trend from free, keyless APIs. Success means a visitor immediately reads it as a real, finished weather product, not a template.

## Capabilities and Constraints
- Auto-detect location (Geolocation → BigDataCloud reverse geocode)
- Debounced city search (Open-Meteo Geocoding)
- Saved cities in localStorage, removable
- °F / °C toggle (also converts wind mph ↔ km/h)
- Weather-reactive theme from WMO code
- 7-day forecast, 24-hour hourly chart (Recharts), react-icons/wi glyphs
- Data available: temperature, humidity, wind speed, UV index, WMO code, daily hi/lo + precip probability, hourly temp + precip mm. No "feels like", sunrise, radar, or alerts data exists — do not display them.
- All current features must be preserved.

## Brand Commitments
User asked for a look in the spirit of The Weather Channel app. Borrow its design language only; never its name, logo, or trademarked marks.

## Evidence on Hand
Live API data only. No testimonials or usage stats exist.

## Product Principles
- The temperature is readable at a glance before anything else.
- Real weather data drives the look; nothing decorative pretends to be data.
- Every existing feature stays reachable.
