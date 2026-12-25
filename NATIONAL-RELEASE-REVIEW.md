# National competition release review

## Design changes

The older full-width hero in the history before `44bd297` used the Whitehall ferry archive as a background. The later field-guide grid put it in a small, contained card. The homepage now uses a responsive image across the frame with a directional overlay; the photograph remains labeled as an archive and links to its credit. The existing WebP variants, eager priority, entrance motion and reduced-motion behavior remain. The discovery heading is now Find Your New York, with a short explanation and the same five working links.

- [Before, 1280](docs/visual/home-before-1280.png) / [After, 1280](docs/visual/home-after-1280.png)
- [Before, 390](docs/visual/home-before-390.png) / [After, 390](docs/visual/home-after-390.png)

Screenshots show local Chrome at reduced motion, with the local-copy notice. The desktop photo fills the frame; mobile puts the credit above the text and uses a vertical overlay. The crop changes with the viewport. The original image is 960 pixels wide, so large screens can show softness.

### Page review

The major pages were rendered in Chrome at 1280px before and after. The homepage was also reviewed at 390, 768, 1366, 1440 and 1920px. The before and after homepage frames above show the meaningful composition change. Other pages retain their working layouts unless noted.

| Page | Observation and decision |
| --- | --- |
| Home | The split layout made the archive image a small inset. Restore the full frame and keep the main action beside the headline. |
| Explore | Travel and budget paths follow the outing choices. Keep the existing order and links. |
| Outings and detail | The collection uses large repeated cards; retain comparable time and travel labels. Preload the first signature image and the fonts so the first card can appear sooner. Detail keeps the stop and planning actions visible. |
| Places and Search | Repeated results are appropriate for comparison. Keep filter labels, result counts and paging; no visual change was needed in the sampled frames. |
| Map | The map and selected-place panel share the screen. Preload the existing fonts to reduce text movement during load; keep the fallback when tiles fail. |
| Planner | Form and overview remain separate. The initial view makes the form the next action; editing and undo were checked in the browser. |
| Events | Dated results, seasonal items and the permit disclosure remain distinct. Preserve the source and date labels. |
| Borough history | The timeline and archive captions distinguish past scenes from current visits. Add links from the story text to specific institutional sources. |
| Shopping, Food and Stay | The directory layout remains consistent across categories. Correct the verified venue links rather than redesigning the lists. |
| Sources | Credit and research explanations remain together. Add the current assistance disclosure and link to the review queue through the citation audit. |

The borough stories now connect the Federal Hall Custom House to the Met record, Brooklyn’s park to former industrial piers, Queens’ World’s Fair site to a language-art project, and Snug Harbor’s architecture to its own historic-site guide. The Bronx story retains the Smithsonian’s account of a Bronx DJ. The Queens art project covers a wider region; it is not a count of languages in Queens. Existing photos and their credits remain in place.

## Benchmark observations

Public sites were reviewed on December 25, 2026. These are design observations, not a claim of endorsement or a source of reusable assets.

| Site | Observation and application |
| --- | --- |
| [The Met](https://www.metmuseum.org/) | Clear visit and ticket actions sit beside a large introductory heading. Keep the outing action prominent. Its hero media did not load in the captured frame. |
| [NYC Tourism](https://www.nyctourism.com/) | A large local photograph leads the page. Use a recognizable NYC scene and keep navigation short. |
| [Visit London](https://www.visitlondon.com/) | The official guide separates sightseeing, itineraries and practical planning in navigation. Keep the existing discovery paths explicit. Browser capture returned 403; the public page text was reviewed. |
| [Visit Singapore](https://www.visitsingapore.com/) | Neighbourhoods, things to do and travel tips appear as distinct choices over the hero. Retain our own links; the captured frame was covered by a cookie dialog. |
| [Visit Copenhagen](https://www.visitcopenhagen.com/) | Areas and planning are separate navigation choices. Keep borough and trip choices distinct. A cookie dialog obscured the captured hero. |
| [VisitScotland](https://www.visitscotland.com/) | A full-width visual and short text establish place; its visual has a pause control. Use a static photo and respect reduced motion. |
| [Paris je t’aime](https://parisjetaime.com/eng/) | Public page text separates visitors and discovery. Browser capture returned 403, so visual comparison was limited. |

## Source and venue checks

The claim inventory now has 892 review units. The queue groups them with 162 place photo records and the homepage archive into 602 groups, with 40 priority groups. These are review tasks, not completed verification. Candidate links can be broad; students must check exact claims and record their own work. See [the citation audit](CLAIM-SPECIFIC-CITATION-AUDIT.md).

A command-line check of 189 venue URLs returned 139 HTTP 200, 40 HTTP 403, three HTTP 429 and seven connection failures. A blocked request does not prove a venue is closed. Official venue pages were used to correct Boro Hotel, Casa Enrique, Lilia, Lucali and Di Fara links. Enoteca Maria’s old domain redirected to Nonnas of the World, whose site lists restaurant reservations and menu links; the listing now links there directly. Check current operating status and reservations before travel. No changes to venue hours or prices were inferred from HTTP codes.

## Verification and limits

Results below describe automated checks. They do not replace physical-device or first-time visitor research. The registered team must complete original research and presentation preparation under the [FBLA rules](FBLA-COMPETITION-AUDIT.md). No survey or interview results were supplied or invented.

### Local regression and accessibility

- `node scripts/validate.cjs`: passed 67 search queries, 189 places, 23 outings, 486 planner combinations and 856 local references in 26 HTML pages. `git diff --check` passed.
- Chrome 159 and Playwright WebKit 26.0: checked search and saving, directory paging, outing to planner, editing and undo, map selection and source links, event filters and responsive layout at 390 and 1280px. No page errors were observed in these journeys.
- Axe reported no violations on 25 pages. Automated checks cannot establish full accessibility conformance. Keyboard focus and reduced motion were checked in the browser. Chrome's actual 200% zoom was checked on home, outings, map, planner and places; the 640px CSS viewport had no horizontal overflow.
- Safari's remote automation was disabled; WebKit is not Safari. A fresh Firefox profile failed to launch. Edge was unavailable. Physical devices and human usability testing remain with the team.
- Malformed, markup and oversized shared-plan inputs were rejected in Chrome. A pattern scan found no common private keys or token formats in the release files; this is not a full security audit.
- Contact sheets of 162 documented place photos were reviewed alongside their labels. Context photos and labeled illustrations remain where exact venue photos are unavailable. This visual review does not independently establish every photograph's subject or license; see the image evidence inventory and original file links.

### Lighthouse

Local Chrome Lighthouse mobile runs used the same tool and local HTTP servers for baseline and release. Outings values are the median of three runs; home and map each have one run. LCP is in milliseconds. These simulated results include local server and browser variability.

| Page | Baseline score / LCP / CLS | Release score / LCP / CLS |
| --- | --- | --- |
| Home | 78 / 4805 / 0.004 | 74 / 6006 / 0.004 |
| Outings | 73 / 7059 / 0.089 | 74 / 6755 / 0.087 |
| Map | 70 / 4963 / 0.166 | 79 / 5199 / 0.000 |

The first outing image was discovered through JavaScript; a matching preload now makes it discoverable in the document. Font preloads on Outings and Map address shifts attributed to font swaps. Local runs did not meet the 90 performance or 2500ms LCP targets. The full-width hero increases the image's displayed area and can select a larger WebP. The public deployment is measured separately.

### Cloudflare measurements

The same mobile Lighthouse procedure was run before and after deployment. Home and Map have one run each; Outings has three. Values are score / LCP in milliseconds / CLS.

| Page | Before | Deployed release |
| --- | --- | --- |
| Home | 96 / 2282 / 0 | 97 / 2446 / 0.004 |
| Outings, median | 77 / 5717 / 0.019 | 86 / 3846 / 0.008 |
| Map | 96 / 2304 / 0.002 | 98 / 2121 / 0.013 |

Outings scores were 92, 77, 77 before and 86, 85, 88 after. The release improved the median but did not reach 90 or a 2500ms LCP for Outings in these runs. The canonical homepage was also rendered in Chrome at 390, 1280 and 1440px: the archive decoded, the full-width background and discovery heading appeared, and the primary action worked.

### Release files and backup

- `index.html`, `style.css`: immersive archive hero and discovery heading.
- `walks.html`, `map.html`: targeted image and font preloads.
- `boroughs.html`, `places.js`, `stay.html`: specific institutional sources and corrected venue links.
- `sources.html`: assistance disclosure. `walk-bronx-short.html`, `walk-bronx.html`, `walk-brooklyn.html`, `walk-manhattan-short.html`, `walk-manhattan.html`, `walk-queens-short.html`, `walk-queens.html`: remove the previously requested repeated display wording while retaining credits.
- `FBLA-JUDGING-SCORECARD.md`, `CLAIM-SPECIFIC-CITATION-AUDIT.md`, `DOCUMENTATION-INDEX.md`, this review, `docs/audit/`, `docs/visual/` and `scripts/build-research-queue.py`: score reconciliation, evidence, screenshots and research queue.

A fresh extraction was tested with a new Chrome context set offline: the hero and outing image decoded, the outing opened the planner, planning and undo worked, search and saving worked, sources opened, and map and permit feed showed their unavailable states. Live tiles, current permits, external directions and current transit or venue information require a connection. Browser network emulation does not replace disconnecting a physical device.
