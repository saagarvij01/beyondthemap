# Local dependencies

These files keep page rendering and map controls independent of third party
CDNs. Live OpenStreetMap tiles and other external services are still online.

- Leaflet 1.9.4: [release package](https://www.npmjs.com/package/leaflet/v/1.9.4),
  BSD 2-Clause. License: `leaflet/LICENSE.txt`.
- Leaflet.markercluster 1.5.3: [release package](https://www.npmjs.com/package/leaflet.markercluster/v/1.5.3),
  MIT. License: `markercluster/LICENSE.txt`.
- DM Sans and Playfair Display: [Google Fonts](https://fonts.google.com/),
  SIL Open Font License 1.1. Licenses: `fonts/dm-OFL.txt` and
  `fonts/playfair-OFL.txt`. The WOFF2 subsets are embedded in
  `fonts/fonts.css` so they also work in a local file browser.

The map packages were checked against the SHA-512 integrity values in the
npm registry. Their distribution files and source maps are included.
Text files have normalized line endings and trailing whitespace.
