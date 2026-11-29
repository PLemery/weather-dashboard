---
version: 1
slug: "weather-dashboard-src-app-tsx"
primary_target: "weather-dashboard/src/App.tsx"
related_targets: ["weather-dashboard/src"]
---

# Surface: Weather Dashboard (single page)

Mode: Operate. Audience: portfolio visitors (recruiters/devs) checking craft in one visit.

## Direction contract

THESIS: A broadcast weather app, not a dark-glass "dashboard". The sky-colored "now" band owns the top of the page; everything else is a calm feed of white modules. Refuses dark glass, neon cyan, glow blobs, and mono micro-labels.

OWN-WORLD: Deep navy shell bar (#0b1f45). Condition-coded sky band (clear #1d5fd1, cloud #3b5a86, fog #56677c, rain #1c3a6e, snow #4c6d98, storm #2b2160) with white type. Cool gray ground (#eef2f7), white modules, 12px radius, 1px #dbe3ee border, soft offset shadow. Barlow (self-hosted) semibold (600) for the hero numeral — 700 clots at 8rem — and bold for headings, Barlow regular body. Rain blue #1f6fd6 for precip only.

STORY: Visitor sees city + huge temperature instantly, scans hourly then daily, switches city via chips, toggles units.

FIRST VIEWPORT: Navy bar: wordmark left, search center-right. Saved-city chips row below. Sky band: city/region, "As of" time, 8rem temp, condition, today hi/lo, big glyph right, unit toggle. Today's Details sits on the sky band, right of the readout (it describes *now*, so it belongs with now; fills the band's right half). Below: Hourly (left, wide) + 7-Day list (right column on desktop, so both forecasts sit in one row; stacked under Hourly on mobile). Unit toggle beside the city line.

FORM: seed: none (pinned) — "can you make it look more like the weather channel app". Design language only; no TWC name, logo, or marks.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
