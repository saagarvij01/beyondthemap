# Project technical overview

Beyond the Map is a static NYC visitor guide. The homepage links to outings and discovery tools. Place records live in places.js; walks and their estimates live in walks.js and outing-collection.js. The directory, map and planner use those records rather than separate copies of the place list.

The planner creates shareable URLs and supports edits. Saved places use browser storage when available. Search uses the local search index. Map place details and lists use local data; street tiles, current transit, permits, venue sites and external directions require a connection. The offline copy serves bundled files through a local HTTP server. See START-HERE.txt and COMPETITION-RELIABILITY.md for setup and limitations.

Sources and photo licenses are recorded in sources.html and the photo metadata. The automated validator is scripts/validate.cjs. The claim inventory is a review aid, not a substitute for checking sources.
