# Monmouth County Explorer Design

## Overview

This project is a lightweight static website that opens directly to a map centered on Monmouth County, New Jersey. The main goal is to let a visitor scan a small set of county landmarks, click a place of interest, and read both a short description and a brief history of that place.

## Architecture

- `index.html` contains the full page layout and includes Leaflet from a CDN.
- `styles.css` defines the visual system, responsive layout, and custom marker styling.
- `app.js` owns the POI dataset, map setup, filtering, marker interaction, and detail-panel rendering.

There is no build step and no framework. This keeps the site easy to open locally or serve from any static host.

## Mapping Decisions

- Leaflet with OpenStreetMap tiles was chosen to avoid paid APIs and keep the stack simple.
- The map always loads with Monmouth County bounds as a fallback.
- A public county GeoJSON is fetched at runtime to draw a Monmouth County outline when the network source is available. If that fetch fails, the site still works and keeps the map focused on the county through predefined bounds.

## Content Decisions

- POI content is stored inline in `app.js` so the site does not depend on local JSON fetches, which can be awkward when someone opens a static site directly from the filesystem.
- The featured POIs are grouped into three themes: `Coastal Icons`, `Historic Sites`, and `Arts & Culture`.
- Historical notes are short, paraphrased summaries intended for browsing rather than academic reference.

## UI Decisions

- The layout uses a large map panel and a right-hand reading column so the user can keep geographic context while scanning details.
- Filters sit above the map because category switching changes both the visible list and the markers.
- The default visual direction uses warm sand tones with coastal blue and rust accents to fit Monmouth County's shore-and-history mix.

## Tradeoffs

- The county outline depends on a public remote GeoJSON. This was accepted because the site still has a clean fallback if that source is unavailable.
- The historical summaries are intentionally concise. The page is designed for orientation and exploration, not long-form archival content.