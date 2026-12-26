# Beyond the Map — Advanced quality audit

**Production site:** <https://beyondthemap.pages.dev/>
**Repository baseline:** `c81dfed85218a358839b978d1203dc385bbd0225`
**Review date:** December 26, 2026

## Findings and changes

This pass found two concrete issues that justified code changes:

1. The Places and Map pages initially displayed **170** even though the data now contains **188 active listings**. Their scripts corrected the number after loading, but the stale number was visible before JavaScript and with JavaScript disabled. Both initial counts now say 188, and `scripts/validate.cjs` derives the expected number from the data and checks both pages.
2. The planner’s two “If the borough has fewer stops” options overflowed the page in WebKit at a 390 px viewport. Shorter labels preserve the two choices and fit in the checked layout.

No map rewrite or additional visitor feature was justified. The map already clusters markers, delays external tile requests until the map is within 200 px of the viewport, keeps a place list available if tiles fail, removes its online/offline listeners on map unload, and links the tile provider attribution. Self-hosting OpenStreetMap tiles or hiding the map to chase a Lighthouse score would create larger visitor or provider-policy problems.

## Map and performance

The map has 188 active place markers (one of the 189 stored records is closed and excluded). Clustering reduces the visible marker load. Tile requests use `tile.openstreetmap.org`, begin near the viewport, and stop when the browser reports offline; an accessible status directs visitors to the lists. Those controls are already in place.

The last successful three-run public Lighthouse set is dated December 26 before the current documentation/code edits. Its median performance scores and LCP were:

| Page | Scores | Median score | Median LCP | Median CLS |
| --- | --- | ---: | ---: | ---: |
| Home | 96, 96, 87 | 96 | 2,492 ms | 0.000 |
| Explore | 97, 98, 100 | 98 | 1,983 ms | 0.000 |
| Outings | 94, 94, 93 | 94 | 3,016 ms | 0.017 |
| Map | 81, 75, 84 | 81 | 4,763 ms | 0.021 |
| Places | 98, 98, 98 | 98 | 1,958 ms | 0.007 |
| Planner | 97, 97, 98 | 97 | 2,218 ms | 0.022 |
| Landmark stories | 99, 84, 96 | 96 | 2,207 ms | 0.000 |

A later repeat attempt could not launch Lighthouse’s Chrome process and was stopped after the user reported that Chrome was quitting unexpectedly. It produced no new measurement; the cause of the quit is unknown. The map remains below the requested 90 target. In a sample run, an OpenStreetMap tile was the LCP element and most LCP time was load delay while the tile request waited. No score improvement is claimed. The earlier measurement set is evidence for the baseline deployment, not a fresh score for this commit.

## Place content, images, and geographic coverage

The inventory contains 189 records: 188 active and one closed. All 188 active records have a directory image source and an image rights record or an explicit fallback. The image sweep scrolled lazy images into view and saw 629 rendered image slots across the public HTML pages and paginated directory; 629 completed or were intentionally hidden, with zero broken image sources. Twenty-six active place records use the site’s visibly labeled illustration because no place photograph is documented. Their fallback is preferable to implying a generic image depicts the venue. Three image elements in that sweep had an empty alt string; this run did not localize them to a specific element, so the team should confirm whether they are decorative in a browser and screen reader.

For the 188 active place records, a length and exact-duplicate scan found no missing description and no exact duplicate. This is a mechanical check, not proof that every description is distinctive, accurate, or based on firsthand knowledge. The evidence matrix has a general listing reference for every record but only **9 claim-specific source entries across 8 records**. A current review date is recorded on **28 of 189** rows. A venue home page cannot verify every historical, cost, access, hours, or route claim in its listing.

The coordinate scan found no exact duplicate pairs and all coordinates were in a broad NYC latitude/longitude range. This does not independently confirm every entrance, block, neighborhood, borough boundary, or route. The 23-outing review contains five legs for student route checks, including the Staten Island Ferry terminal–Snug Harbor bus connection, Queens Museum–Queens Botanical Garden, and Wave Hill–Van Cortlandt Park. Route estimates retain explicit inclusions and exclusions; travel to or from an outing is not implied to be included when the page says it is extra. The route audit is a review queue, not an official GIS validation.

### Active listing coverage matrix

Counts below use the site’s current category tags. “History/culture” is the combined `sights`, `museums`, `landmarks`, and `attractions` tags; it is not a measure of cultural depth. “Shop/market” combines `shopping` and `markets`. “Zero-cost tag” is a database estimate for the listed experience only; it does not make transport, food, admission at other stops, or a full outing free.

| Borough | Active listings | History/culture tags | Food | Shop/market | Parks | Zero-cost tags | Outings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Manhattan | 81 | 22 | 17 | 8 | 10 | 13 | 5 |
| Brooklyn | 37 | 9 | 10 | 6 | 5 | 7 | 4 |
| Queens | 32 | 6 | 8 | 6 | 5 | 4 | 5 |
| The Bronx | 19 | 7 | 3 | 2 | 6 | 5 | 5 |
| Staten Island | 19 | 10 | 3 | 2 | 3 | 3 | 4 |

This is more balanced than an attractions-only index might appear, but Manhattan still holds 43% of active listings, while the Bronx and Staten Island each have 10%. The team should fill real gaps through research rather than adding places for symmetry. Only two place records carry a seasonal status; event listings separately distinguish dated events from seasonal items. Community traditions are not comprehensively represented as data. The five borough stories and five landmark pairings do not substitute for student interviews or local research.

## Practical information and planner edge cases

All 23 outing records have a start, finish, estimate, time budget, return guidance, and a statement about what travel time the estimate includes. The validator checks every segment, route duration, and time-filter boundary. These are editorial planning estimates; actual service, wait, traffic, admission, and venue hours can change.

The existing validator passed all 486 combinations of day count, borough, pace, budget, and interest. Its shared-plan checks also exercise old v1 plans, v2 plans, duplicate and stale place IDs, invalid IDs, malformed plan shapes, untrusted event source hosts, event dates, and the event’s effect on pace. Saved places cover duplicate pruning, multiple boroughs, storage read/write failures, cross-tab changes, and capacity rules. The plan parser has a 65,536-character limit and event input has a 4,096-character limit. The browser clipboard failure fallback and an end-to-end paste-and-reopen flow were not exercised in a fresh rendered browser this pass.

## Navigation, accessibility, and identity

The existing page architecture connects outing comparison to a route detail, then to directions and planner; Explore, Events, Places, Map, and the source credits remain reachable through shared navigation. Saved place details return to Places, while Map detail panels restore their map/list view and focus in their code path. The captured browser run checked the principal search/save, pagination, outing-to-planner, map selection, event, and return journeys. A new keyboard-only run and 200% zoom check could not be completed after the available browser control stopped responding. The map’s list is the non-map alternative; a screen-reader user still needs to verify the complete flow with VoiceOver or NVDA.

The successful browser run checked layouts at 320, 390, 768, 1024, 1280, 1366, 1440, and 1920 px in Chrome; the key responsive pages were also checked in Playwright WebKit at 390 and 1366 px. Screenshots inspected in this pass are limited to 390×844 and 1366×768, including Home, Places, Map, and Planner. They are temporary review files under `/private/tmp/btm-qa/screenshots`, not repository artifacts. The later attempt could not launch Chrome, WebKit, or Firefox, so those screenshots and checks were not repeated. WebKit is not Safari; Firefox, Edge, physical devices, screen readers, and current 1440/1920 captures remain unverified for this release.

The current distinct idea is the handoff from famous places to a relevant nearby story and a usable outing or planner. Existing features already include borough-specific stories, curated route timings, neighborhood filters, saved places, map suggestions, and date-aware event distinctions. The remaining originality opportunity is original student field research: a short, sourced observation or interview that explains what visitors notice in a specific neighborhood. Do not add a generic “local tips” section until the registered team has its own findings.

### Tourism benchmark notes

The current official sites suggest principles already partly present in Beyond the Map, and gaps that need student content rather than another generic component:

| Site | Current public approach | Remaining lesson for Beyond the Map |
| --- | --- | --- |
| [NYC Tourism](https://www.business.nyctourism.com/press-media/press-releases/whats-new-in-nyc-september-2026) | Neighborhood guides and NYC on a Budget across five boroughs. | Connect more existing places to neighborhood stories and separate the cost of a place from the cost of the full outing. |
| [Visit London](https://www.visitlondon.com/things-to-do/london-areas) | Area guides combine attractions, dining, local highlights, practical tips, and ways to travel between areas. | Keep a geographic handoff from culture to food and travel details in one neighborhood context. |
| [Visit Singapore](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/) | Neighborhoods are introduced through heritage, architecture, food, and attractions. | Give a neighborhood a specific, evidenced character rather than another generic place card. |
| [Japan National Tourism Organization](https://www.japan.travel/en/destinations/) | Regional pages lead with a distinct landscape and food, outdoor, or cultural interest. | Explain the character of a borough before listing destinations; avoid claiming an interest is representative without support. |
| [Switzerland Tourism](https://www.myswitzerland.com/en-gb/microsites/sea/wander-like-a-local/) | Local culture is connected to districts, food, events, and individual experiences. | Student observations could make the current five borough stories more personal and specific. |
| [Visit Copenhagen](https://www.visitcopenhagen.com/copenhagen/areas/neighborhoods/the-copenhagen-neighbourhood-guide) | Neighborhood identities are differentiated with place photography and local context. | Continue giving each borough a recognizable visual and historical anchor, while validating every photo caption. |
| [The Met](https://www.metmuseum.org/plan-your-visit) | Visitor logistics, ticket rules, directions, accessibility, and hours are grouped as practical visit information. | Link visitors to official source pages for exact current details rather than copying values that can expire. |

These are editorial observations, not endorsements or reusable assets. No external layout or wording was copied.

## FBLA score reconciliation

The current internal estimate remains **59/70**. It is not a judge score. The applicable [official Exploring Website Design guidelines](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Exploring-Website-Design.pdf) assign 70 points across these six website criteria; the rest of the event score concerns presentation delivery and protocol. The missing points are not earned by code alone.

| Criterion | Estimate | Point gap | Evidence for the gap | What would support a higher estimate |
| --- | ---: | ---: | --- | --- |
| Topic understood | 9/10 | 1 | The pages state the five-borough field-guide purpose, but no independent first-time visitor observation was supplied. | Registered competitors observe an unfamiliar visitor explaining the purpose and choosing a next step. |
| Audience appeal | 9/10 | 1 | Strong visual identity and route photos exist; this pass cannot claim physical-device or audience feedback. | Team reviews the actual presentation device and records participant feedback. |
| Required elements | 13/15 | 2 | The site includes places, food, events, history, outings, map, and planner; original, sourced community perspectives remain sparse. | Student research connects local businesses and traditions to specific places across the boroughs. |
| Research and citations | 11/15 | 4 | The evidence matrix has 9 claim-specific citations across 8 of 189 records; 161 review dates are not recorded. | Registered students verify specific claims with official sources, record dates, and publish original findings with citations. |
| Standard browsers | 8/10 | 2 | Chrome/WebKit checks have been captured, but the current session’s browser runners abort; Firefox, Edge, physical Safari, and devices are unverified. | Team completes full paths on available current browsers and devices, and saves evidence. |
| Navigation | 9/10 | 1 | Technical visitor paths and return links exist; no independently observed task study was supplied. | Registered competitors conduct and record an unprompted task test. |
| **Website subtotal** | **59/70** | **11** | The deductions reflect missing evidence as well as product gaps. | Reassess only when the evidence changes. |

The official guidelines also require registered competitors to plan, research, prepare, and set up the presentation. Follow adviser guidance and disclose AI assistance accurately.

## Release result and remaining work

Passed: `node scripts/validate.cjs` (27 HTML pages, 936 local references, 189 place records, 23 outings, 486 planner combinations, 67 search queries); the route review covers 23 outings; `git diff --check`; rendered image sweep (629 slots, zero broken sources); and earlier responsive/journey captures. The archive built from the committed tree passed ZIP integrity, then its fresh extraction passed the validator. A local loopback smoke test returned HTTP 200 for the homepage, Brooklyn outing, planner URL, Places, Map, Events, a bundled outing image, and local scripts.

Not completed in this session: a fresh Lighthouse run (launch failure); a new Chrome/WebKit/Firefox browser run and current 1440/1920 screenshots; fresh axe or screen-reader checks; clipboard fallback in a rendered browser; a full physical device test; and an actual internet-disconnected browser test of the rebuilt archive. The extracted copy was checked over local HTTP and by the project validator, but browser rendering with the network disconnected was not tested. Have a competitor run the included instructions and confirm the archive on the presentation device before relying on it. The offline copy still cannot provide live map tiles, outside directions, current transit/venue data, current permits, or live shared-plan URLs.
