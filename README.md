# Awaytogether

A browser-only group trip planner prototype. It has an interactive demo group, editable preferences, locally saved trips, and a small destination catalog. Example budget tiers are illustrative.

## Rename the app

Set `APP_NAME` in `dist/config.js`. The site header, footer, and document title update from that value.

## Run locally

From the repository root, run `python -m http.server 8000 --directory dist` and open `http://localhost:8000`. The app uses browser storage and has no external API dependencies.
