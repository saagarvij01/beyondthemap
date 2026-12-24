# Integrated visitor journey

## Changes

- Search uses the local place, outing and curated event data. Results are grouped by type; aliases and a one-character spelling tolerance help with common searches. Past dated events are omitted. Regenerate `search-events.js` with `python3 scripts/build-search-events.py` after changing event cards.
- Saved places share one browser storage key across the directory, map, search and other place views. The saved view groups places by borough. Visitors explicitly select up to four stops in one borough, with at most one meal, before creating a draft. Existing trips also offer a day selector that respects capacity and duplicates. Hotels remain reference saves.
- Outing, place and filter links retain their existing URL patterns. Planner links retain versions 1 and 2. The outing matcher also exposes cost and travel choices in its URL.
- Canonicals and sitemap use the Cloudflare domain. Regenerate `sitemap.xml` with `node scripts/build-sitemap.cjs` after changing public routes. Social crawlers that do not run JavaScript see the generic collection outing preview.

## Checks and limits

- `node scripts/validate.cjs` checks 26 HTML pages, 843 local references, 189 places, 23 outings and 486 planner combinations. Additional checks cover search aliases and spelling, storage failures and deduplication, capacity, sitemap entries and shared-plan round trips.
- `git diff --check` passed. In VS Code’s embedded browser, the homepage opened the Brooklyn outing; MoMA search, two saves, borough grouping, selection, draft creation, map saved state and Copy plan link were checked. Search was visually reviewed in local iframe previews at 390, 768, 1280, 1366 and 1440 pixels; the 1280 preview was partly clipped by the editor pane. These are viewport simulations, not physical device tests.
- The automated round trip checks serialized plan data; it does not replace opening a copied link on a second device. Live map tiles, external directions, current transit, venue information and permit feeds require internet. The local guide and planner use bundled files. Browser storage may be unavailable or isolated by origin; in that case saves last only on the current page.

## Assistance and review

Codex assisted with implementation, code review and the checks described above. The student team should review the wording, design choices and competition disclosure with its adviser and perform its own physical-device and usability checks. No adviser approval is recorded here.
