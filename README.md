# OpenPath

**Every path should be accessible.**

OpenPath is an early, community-powered accessibility mapping prototype focused on Chennai, India. It aims to help people discover accessibility information about public places and contribute observations about features and barriers.

## Current prototype

- Interactive Chennai map powered by Leaflet and OpenStreetMap.
- Search for places using OpenStreetMap's Nominatim service.
- View map markers and community-submitted reports.
- Submit observations such as ramps, step-free entrances, lifts, steps, blocked footpaths, and uneven pavements.
- Store and retrieve community reports through Supabase.
- Dashboard summaries for submitted reports and categories.

## Important project status

This is an early prototype, not an authoritative accessibility directory or a certified routing service. Sample markers are illustrative. Community reports may be incomplete, outdated, or unverified. Check conditions directly before relying on accessibility information. A report status does not certify an entire place or route.

## Technology

- HTML, CSS and JavaScript
- Leaflet
- OpenStreetMap tiles and Nominatim search
- Supabase (PostgreSQL and REST API)

## Run locally

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Start `index.html` with the Live Server extension, or serve the folder with a local web server.
4. Allow network access for map, search and Supabase features.

## Data and service notes

- OpenStreetMap data is © OpenStreetMap contributors. See https://www.openstreetmap.org/copyright.
- Follow the Nominatim usage policy: https://operations.osmfoundation.org/policies/nominatim/.
- The standard OpenStreetMap tile service is governed by https://operations.osmfoundation.org/policies/tiles/ and is not an unrestricted production tile-hosting service.
- Frontend code must use only a Supabase publishable/anon key. Never publish a service-role key, database password, or other secret. Keep Row Level Security enabled and correctly configured.

## Roadmap

- Improve report validation, moderation and abuse prevention.
- Add community verification and report freshness indicators.
- Improve keyboard navigation and screen-reader support.
- Explore accessibility-aware route information only after reliable data and routing logic are available.
- Consider a 3D map view as a later enhancement.

## Contributing

Issues, feedback and pull requests are welcome. Do not submit personal or sensitive information in reports or screenshots.

## License

No license has been added yet. Until a license is selected, the source is publicly viewable, but reuse is not automatically granted.
