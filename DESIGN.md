---
name: Weather Dashboard
description: A broadcast-style weather page where a condition-colored sky band owns the top and a calm feed of white modules follows.
colors:
  navy: "#0b1f45"
  navy-2: "#16306a"
  sky-clear: "#1d5fd1"
  sky-cloud: "#3b5a86"
  sky-fog: "#56677c"
  sky-rain: "#1c3a6e"
  sky-snow: "#4c6d98"
  sky-storm: "#2b2160"
  rain: "#1f6fd6"
  ground: "#eef2f7"
  surface: "#ffffff"
  ink: "#0f1b2d"
  ink-2: "#4a5a70"
  line: "#dbe3ee"
  line-soft: "#e6ecf3"
  steel: "#b7c4d6"
  uv-low: "#2f9e44"
  uv-moderate: "#d9a400"
  uv-high: "#e8590c"
  uv-very-high: "#d6336c"
  uv-extreme: "#7048e8"
typography:
  display:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "8rem"
    fontWeight: 600
    lineHeight: 0.85
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.25
  title:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.75
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
rounded:
  module: "12px"
  pill: "9999px"
spacing:
  row: "12px"
  inset: "20px"
  gutter-mobile: "16px"
  gutter: "24px"
  module-gap: "20px"
components:
  module:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.module}"
    padding: "16px 20px"
  chip-city:
    backgroundColor: "rgba(255,255,255,0.10)"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    height: "36px"
    padding: "0 4px 0 16px"
  chip-city-hover:
    backgroundColor: "rgba(255,255,255,0.20)"
  chip-city-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.navy}"
  input-search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "44px"
  button-on-sky:
    backgroundColor: "rgba(255,255,255,0.15)"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "32px"
    padding: "0 14px"
  button-on-sky-hover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.navy}"
  forecast-row:
    textColor: "{colors.ink}"
    padding: "12px 20px"
---

# Design System: Weather Dashboard

## Overview

**Creative North Star: "The Morning Broadcast"**

The page reads like a television weather segment boiled down to one screen: a deep navy station bar, then a full-bleed band of sky whose color is the current condition, then a calm feed of white modules carrying the forecast. The sky band is the only loud thing. Its color is data (a WMO-code lookup), not decoration, and it cross-fades when the city or weather changes. Everything below it is quiet, bright, and legible at a glance.

Density is moderate and list-like. Modules are white cards on a cool gray ground, rows are divided by hairlines, and the hero temperature is set enormous in white over the sky. Type is a single self-hosted grotesque, Barlow, with weight doing the hierarchy work. The redesign deliberately replaced a dark-glass neon look; dark glass, neon cyan, glow blobs, and monospace micro-labels are rejected outright.

**Key Characteristics:**
- Navy shell bar, condition-colored sky band, cool gray ground with white modules: three tiers, top to bottom.
- The sky color is chosen by the weather, one solid color per condition family, cross-faded over 700ms.
- One typeface (Barlow 400/500/600/700), tabular figures wherever numbers sit in rows.
- Soft, low shadows; 12px card corners; pills for everything you tap in the header and on the sky.
- Blue is the only chromatic color outside the sky band and the UV meter.

## Colors

A cool, single-hue system: navy and condition blues on top, a white-and-gray paper feed below, with color outside blue reserved for the UV public-health scale.

### Primary
- **Station Navy** (navy): the shell bar behind the wordmark, search, and city chips; also the text selection highlight and the text color of active chips and hovered sky buttons.
- **Deep Navy Fallback** (navy-2): the sky band's color before any weather has loaded (empty, loading, and error states).
- **Clear-Sky Blue** (sky-clear): the sky band for clear and mostly-clear codes (0-1), and the system's interactive and data accent on white: focus rings, the text caret, weather glyphs in modules, the hourly temperature line and its 18%-to-0 area wash, and the location pin in search results.

### Secondary
- **Condition Skies** (sky-cloud, sky-fog, sky-rain, sky-snow, sky-storm): the sky band for partly cloudy/overcast (2-3), fog (45-48), rain and drizzle (everything unmatched), snow (71-77, 85-86), and thunderstorm (95+). Every one carries white type at 4.5:1 or better.
- **Rain Blue** (rain): precipitation only. The precipitation bars in the hourly chart (35% opacity) and the rain-chance figure in the 7-day list when the chance is 30% or more (semibold).

### Tertiary
- **UV Scale** (uv-low, uv-moderate, uv-high, uv-very-high, uv-extreme): the WHO UV index bands, used only as the fill of the UV meter in Today's Details.

### Neutral
- **Cool Paper** (ground): the page ground under the forecast feed, and the hover fill for list items and icon buttons on white.
- **White** (surface): module, dropdown, search field, and active chip backgrounds; all type on navy and sky.
- **Ink** (ink): primary text on white.
- **Slate Ink** (ink-2): secondary text on white: condition names, labels, lows, axis ticks, legends, placeholders.
- **Hairline** (line): module borders, row dividers, the chart's x-axis.
- **Soft Hairline** (line-soft): chart gridlines and the UV meter track.
- **Steel** (steel): scrollbar thumbs and the chart hover cursor.

### Named Rules
**The Sky Is Data Rule.** The sky band's color comes only from the current weather code through the condition lookup. Never pick a sky color for mood, never use a gradient there, and never apply a condition color anywhere but the band.

**The Rain Means Rain Rule.** Rain Blue marks precipitation and nothing else. Interactive and generic data accents use Clear-Sky Blue.

**The Scale Stays on the Meter Rule.** The UV colors appear only on the UV meter. The rest of the page stays blue, navy, and neutral.

## Typography

**Display Font:** Barlow (with system-ui, sans-serif), self-hosted at 400, 500, 600, 700
**Body Font:** Barlow
**Label/Mono Font:** none; there is no monospace in the system

**Character:** A slightly condensed, broadcast-plain grotesque. It sets the huge temperature without fuss and stays crisp in dense rows of figures.

### Hierarchy
- **Display** (600, 8rem desktop / 6.5rem mobile, line-height 0.85, -0.04em, tabular): the current temperature only. The degree-and-unit mark sits beside it at 600, 2.25rem (1.875rem mobile), top-aligned. 700 clots at this size and is not used.
- **Headline** (600, 1.875rem desktop / 1.5rem mobile, line-height 1.25): the city name on the sky band. The condition line under the temperature uses the same weight at 1.5rem.
- **Title** (700, 1.125rem): module headings (Hourly Forecast, 7-Day Forecast, Today's Details) and the daily high. The wordmark is 700 at 1.25rem.
- **Body** (400, 1rem, line-height 1.5): detail labels, condition names in rows, search input (16px, which also prevents iOS zoom). Sky-band meta lines run at 15px and 1.125rem in white at 95%.
- **Label** (600, 0.875rem): chip region names, the unit toggle, rain chance, chart legends and ticks (ticks at 12px, 400, Slate Ink).

### Named Rules
**The Weight Ladder Rule.** Hierarchy comes from weight within one family: 700 for headings and highs, 600 for readouts and names, 400 for supporting text. Do not add a second face.

**The Tabular Figures Rule.** Any number that sits in a row or updates in place (temperatures, percentages, wind, hi/lo) uses tabular numerals.

## Layout

A single centered column capped at 1152px (max-w 6xl) with a 16px side gutter on mobile and 24px from 640px up. Three full-bleed bands stack vertically: the navy bar (12px vertical padding, chip row beneath), the sky band (32px vertical padding, 40px from 640px), and the feed on the gray ground (24px vertical padding).

From 1024px the sky band and the feed share the same two-column grid, a fluid left column and a fixed 340px right column, so Today's Details on the sky lines up with the 7-Day list below it. The left column holds the readout above and Hourly below; the right holds Today's Details above and 7-Day below. Under 1024px everything stacks in reading order: readout, details, hourly, daily.

Spacing rhythm is small and regular: 20px module inset and gap between modules, 12px row padding, 24px gap inside the sky grid. In the navy bar, the wordmark sits left and search right (up to 448px) at 640px and up; on mobile they stack and the chip row wraps.

## Elevation & Depth

A hybrid of tonal layering and soft, low shadows. The bands are flat color fields. Depth exists only to lift white modules off the ground and to float popovers above the sky. Shadows are cool, navy-tinted, and diffuse, never hard or offset.

### Shadow Vocabulary
- **Module** (`box-shadow: 0 1px 2px rgba(15,27,45,0.06), 0 6px 16px -4px rgba(15,27,45,0.08)`): every white module on the gray ground, paired with a 1px Hairline border.
- **Pop** (`box-shadow: 0 12px 32px -8px rgba(11,31,69,0.35)`): white surfaces set over color or floating above content: Today's Details on the sky band and the search results dropdown.
- **Search Halo** (`box-shadow: 0 0 0 3px rgba(255,255,255,0.35)`): the focused search field on navy.

### Named Rules
**The Lift Over Color Rule.** A white card on the gray ground takes Module and a hairline border. A white card over the sky or floating over content takes Pop and drops the border.

## Shapes

Two shapes only. Containers (modules, the details card, the search dropdown) use gently rounded 12px corners with clipped overflow so dividers run edge to edge. Anything you tap in the header or on the sky (city chips, their remove buttons, the search field, the unit toggle, clear-search) is a full pill or circle. Hairline dividers are full-width inside modules; the UV meter is a 6px pill track. Small marks follow the same softness: 3px-topped precipitation bars, a rounded 3px temperature legend stroke.

## Components

### Buttons
Quiet, pill-shaped, and inverted on hover.
- **Shape:** full pill (9999px), 32px tall.
- **On-sky toggle (unit switch):** translucent white (15%) with white 600 label text, 14px side padding. It sits beside the city name.
- **Hover / Focus:** fills solid white with navy text over 200ms; focus shows the global ring, which turns white inside the navy bar and the sky band.
- **Icon buttons (remove city, clear search):** 28-32px circles with no fill at rest; a translucent white fill on navy, or Cool Paper on white, on hover; 150ms color transition.

### Chips
- **Style:** 36px pills in the navy bar. Inactive chips are translucent white (10%) with the city in white 600 and the region in white at 70%, 14px. A circular remove button sits inside the right edge.
- **State:** hover raises the fill to 20%. The active city is solid white with navy name text and Slate Ink region, marked `aria-current`. Chips scroll horizontally on desktop and wrap on mobile.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** white.
- **Shadow Strategy:** Module on ground, Pop over color (see Elevation & Depth).
- **Border:** 1px Hairline on ground; none over the sky.
- **Internal Padding:** 20px horizontal; the heading sits at 16px top, 8px bottom; rows run 12px vertical and are separated by full-width Hairline dividers.

### Inputs / Fields
- **Style:** a 44px white pill with no stroke, an 18px Slate Ink magnifier inset 16px, 16px Ink text, Slate Ink placeholder.
- **Focus:** the native outline is suppressed in favor of the 3px translucent white Search Halo; 200ms shadow transition.
- **Results:** a white 12px dropdown with Pop shadow and hairline border, 8px below the field. Each row shows a Clear-Sky Blue pin, the name in Ink 600 and the region in Slate Ink 14px, with Cool Paper on hover or focus.

### Navigation
- The navy shell bar is the only navigation: the wordmark (weather glyph plus 700 at 1.25rem), search, and the saved-cities chip row labeled as navigation. There are no other routes.

### Sky Band (signature)
A full-bleed band whose background is the current condition color, cross-fading over 700ms on the out-expo curve. It carries the city headline and unit toggle, the region and "As of" time, the Display temperature beside a large white condition glyph (96px mobile up to 192px desktop), grouped with the numeral, then the condition and Day/Night high-low. On desktop, Today's Details floats in the right column as a white Pop card: Humidity, Wind, and UV rows with Clear-Sky Blue glyphs, and a UV meter whose fill takes the WHO band color and animates its width over 700ms.

### Forecast Row
A four-column grid: day (600), condition glyph in Clear-Sky Blue with the condition name in Slate Ink (name hidden under 640px), rain chance with a raindrop, and high (700, 1.125rem) beside low (Slate Ink). The rain chance turns Rain Blue and semibold at 30% or more; a dry day stays Slate Ink. The first row reads "Today".

### Hourly Chart
A 24-hour area chart: a 2.5px Clear-Sky Blue monotone line over an 18%-to-transparent wash, soft horizontal gridlines only, ticks every fourth hour, and the first label reads "Now". Precipitation draws as 8px Rain Blue bars at 35% only when any rain is forecast; otherwise the legend says "No rain expected". The tooltip is a white card with a hairline border, a 700 Ink label, and Slate Ink values.

## Do's and Don'ts

### Do:
- **Do** derive the sky band color from the weather code through the condition lookup, as a solid color that cross-fades (700ms, cubic-bezier(0.16, 1, 0.3, 1)).
- **Do** set white modules on Cool Paper with the Module shadow and a 1px Hairline border; use Pop for white cards over color.
- **Do** use tabular figures for every temperature, percentage, and speed.
- **Do** keep tappable header and sky controls as pills, and switch the focus ring to white inside dark regions.
- **Do** honor reduced motion: transitions and animations collapse to near-instant.
- **Do** show only data the API returns; a state with no data says so in plain words ("No rain expected").

### Don't:
- **Don't** use dark glass, backdrop blur panels, neon cyan, or glow blobs; the redesign replaced exactly that look.
- **Don't** use monospace micro-labels, eyebrows, or kicker text above headings; module titles are plain 700 headings.
- **Don't** use Rain Blue for anything but precipitation, or the UV colors anywhere but the UV meter.
- **Don't** put a gradient on the sky band or the shell bar; the only gradient is the chart's area wash.
- **Don't** set the Display temperature in 700; it clots at 8rem.
- **Don't** borrow the reference broadcaster's name, logo, or marks; the design language is the only thing taken.
