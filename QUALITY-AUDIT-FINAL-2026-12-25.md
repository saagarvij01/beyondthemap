# Performance and competition readiness — December 25, 2026

Baseline: 44bd297. Website changes: 965ee32. This is a technical assessment, not an official FBLA score. The [2026–27 rating sheet](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Exploring-Website-Design.pdf) separates the 70 website points from presentation and protocol points. Registered competitors must do their own research, planning and presentation preparation under the applicable rules; review AI assistance with the adviser.

## Measurements

Lighthouse 12.8.2, Chrome 159, mobile preset, three independent runs per public page before and after. Each metric is the median of the three values, not a promise of performance on a venue network. LCP is in milliseconds; CLS is unitless and TBT is milliseconds.

| Page | Before score / LCP / CLS / TBT | After score / LCP / CLS / TBT |
| --- | --- | --- |
| Outings | 84 / 3970 / 0 / 0 | 92 / 3360 / 0 / 0 |
| Map | 93 / 2558 / 0.002 / 25 | 91 / 1400 / 0 / 25 |
| Home | 87 / 3370 / 0.004 / 0 | 96 / 2337 / 0.003 / 0 |

Outings' LCP element was the first card photo, initially lazy-loaded. The first signature image now loads eagerly with high priority; other images remain lazy. Offscreen collection cards use content visibility with a reserved size. The filters no longer hide the signature section above the focused control. All 23 outings remain available. A local desktop check counted 577 DOM elements and five initial image requests. The focused filter stayed at the same viewport position after selecting Queens. The first visit still constructs the cards in JavaScript; the optimization does not remove their DOM nodes.

The earlier map LCP of 3474 ms was a single run. The new baseline LCP element was the page heading, with render-blocking CSS and the embedded font stylesheet among the reported delays. External tile traffic and network timing also vary; the earlier regression cannot be attributed to one cause from those measurements alone. The map now creates popup content only when opened, reconciles marker membership instead of clearing and rebuilding every layer, and starts tile requests near the map viewport. The list and selected details remain available without tiles. Leaflet and all 188 open place markers still initialize; map accuracy is unchanged.

The homepage now uses responsive 480/720/960px WebP derivatives of the credited Whitehall archive (28/59/102 KB, compared with the 134 KB JPEG). The preload and image use matching sizes. Cacheable WOFF2 files replace the large embedded font stylesheet on served pages; the embedded version remains available for direct file copies. The design and photo credit are unchanged. The main stylesheet (about 28 KB in Lighthouse) still blocks rendering, as do small homepage scripts. No critical CSS was duplicated: the measured homepage median met the 2.5 second target, though one of three runs took 3.849 seconds. The served font CSS now references cacheable files instead of carrying about 146 KB of embedded font data in the blocking request.

## Security and privacy

Reviewed project code separately from vendored libraries. Search and descriptions use text nodes; no project use of innerHTML, eval or document.write was found. Place and menu URLs in all 189 records parsed as HTTPS without credentials. Static HTML contained no external script tags or unsafe URL schemes; Cloudflare may inject its own analytics script. Shared planner input is size limited, and event links accept only the curated organizer hosts over HTTPS. The validator rejects lookalike hosts and script URLs. When adding an organizer, update the allowlist in trip-events.js.

Saved place IDs are stored in browser local storage when available; storage errors are handled. There is no account or server database in the project. Live map tiles, city permit requests and external directions contact their respective providers. Shared plan URLs contain the selected stops and event information; anyone with the link can read it. Review the hosting provider's analytics settings separately.

## Images and research

Reviewed the 22 labeled representative photos in a rendered contact sheet and the 27 labeled illustrations in the evidence inventory. The labels distinguish menu/context images and historical views, including Luna Park's 2010 opening and the courthouse postcard. The homepage archive depicts Whitehall, not today's route. No new claims about a venue's present appearance were made. The Boro Hotel image's source indicates a later name; current operating identity and booking links need student verification. The Battery image is a view from the park, not a photograph of its gardens. No unsuitable photo was substituted for a labeled illustration.

The matrix has 182 records without claim-specific sources and 161 without a review date. The [borough checklist](STUDENT-RESEARCH-CHECKLIST-2026-12-25.md) assigns specific claims, source passages and photo rights to verify. The team must record its own findings, verify current venue details and decide how to tell the stories. NYC.gov returned HTTP 403 to the command-line link checker; other checklist sources returned HTTP 200. The city links need a browser check on the team's connection.

## Browser and reliability checks

Chrome 159 and Playwright WebKit 26 passed search/save, pagination, outing to planner edit/undo, map selection, event filters and layout checks at 390 and 1280px. A separate Chrome map check opened a real Leaflet popup and filtered 188 markers to one. A Chromium test extension set actual tab zoom to 200%: the 1280px viewport became 640 CSS pixels at DPR 2, with no horizontal overflow on Home, Outings, Map, Planner or Places. This is not a physical-device check.

Safari 27.3.1 WebDriver refused a session because Allow Remote Automation is disabled in Safari Settings. Firefox 162.0.2 and geckodriver were installed in a temporary directory, but Firefox reported “Could not find profile folder” with two writable profile locations. The earlier Playwright Firefox engine also failed with a graphics framebuffer error. Actual Safari and Firefox journeys remain unverified. WebKit is not Safari.

The existing validator covers 67 search queries, 486 planner combinations, 189 places and 23 outings. Axe-core 4.10.3 reported no WCAG A/AA violations on 25 rendered pages at 1280px. Automated checks do not establish full accessibility conformance. A fresh extracted archive was opened in Chrome with browser networking disabled (navigator.onLine false). Home, Brooklyn outing photo and route, generating and editing/undoing a trip, search/save, sources, selected map details with the offline notice, and the unavailable permit feed all passed without page errors. Its validator also passed. This was browser network emulation, not a physical network disconnect. Live tiles, current permits, external directions and live venue checks still require internet.

## FBLA estimate

| Criterion | Estimate | Remaining evidence |
| --- | --- | --- |
| Topic | 9/10 | Strong five-borough coverage; original cultural perspective remains uneven. |
| Audience appeal | 9/10 | Consistent editorial design and credited imagery; students should review the visual choices. |
| Required elements | 13/15 | Linked attractions, businesses, events and planning; team should check the rubric against its own decisions. |
| Research and citations | 12/15 | Sources and rights are visible; claim-specific evidence and current venue verification remain incomplete. |
| Standard browsers | 8/10 | Chrome, WebKit and Chromium zoom checked; actual Safari and Firefox remain blocked. Test on physical devices. |
| Navigation | 9/10 | Key paths and recovery tested; independent first-time visitor testing remains open. |
| **Total** | **60/70** | No extra points assumed for performance alone. |

Codex assisted with implementation, automated checks, source inventory and this assessment. The registered competitors should complete the research checklist and document their own contributions accurately.

## Changed files

Website: index.html, style.css, navigation.js, map.js, map-tiles.js, outing-browser.js, outing-collection.css, planner.js, trip-events.js and sources.html. The borough, Explore, Events, Map, Planner, Outings and individual outing HTML files update asset versions. New assets are three responsive Whitehall WebP files, six WOFF2 files and vendor/fonts/fonts-web.css. The original embedded fonts and archive photograph remain available.

Verification and documentation: scripts/validate.cjs, STUDENT-RESEARCH-CHECKLIST-2026-12-25.md and this audit. The final documentation commit does not change the website runtime.
