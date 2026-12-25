# Final quality review · December 25, 2026

Baseline: `5f755be3592653a7207183f105508a06fc9fc351`. The current [website scorecard](FBLA-JUDGING-SCORECARD.md) is a strict internal estimate, not a judge's result.

## Design and editorial work

- Kept the full-width Whitehall archive, type, colors, credit and primary action. At 1920px the five discovery links had different top and bottom edges because the navigation aligned items to the center. They now share a row height, with shorter labels for the indoor and budget paths. The photo remains an archival view, not a current scene.
- On Outings, the first signature card and its credit are available in the HTML before the scripts finish. The remaining photographs load as their cards approach the viewport. Responsive image sizes account for the space a contained portrait actually occupies. The first card reserves its final column width. Filtering still uses the shared route data; print starts any pending images.
- Corrected the Lower Manhattan walking budget to include the legs and tour check-in. The short version specifies a selected 60-minute tour; the museum says most tours take 60–90 minutes, so visitors must book the relevant tour. Subway trips to and from the route remain extra. Estimates are editorial and should be checked against the day's conditions.
- Clarified that the ferry photograph shows Whitehall in Manhattan, not the Staten Island terminal. Corrected Prince Street Pizza's official location link, removed the unverified Jackson Diner buffet claim, and gave SriPraPhai a specific description with a citation to its own history.

Desktop comparisons: [Home before](docs/visual/before-quality-home-1920.png) / [after](docs/visual/after-quality-home-1920.png); [Outings before](docs/visual/before-quality-walks-1440.png) / [after](docs/visual/after-quality-walks-1440.png); [Manhattan time budget before](docs/visual/before-quality-walk-manhattan-1440.png) / [after](docs/visual/after-quality-walk-manhattan-1440.png). Local screenshots include the local-copy notice, which is absent on the connected public site.

## Coverage

The [23-route worksheet](docs/audit/outing-route-review.csv) lists starts, finishes, stops, estimates, scope and sources. Straight-line distances flag long legs for review; they are not street routes. In particular, check the Staten Island ferry and bus connection, the Queens Museum to garden walk, the Astoria park leg and the Bronx garden to market connection against current entrances and service. No timetable or live route guarantee is implied.

The [189-place evidence inventory](docs/audit/place-evidence-matrix.csv) and [claim inventory](docs/audit/claim-review-inventory.csv) distinguish recorded evidence from work still needing a person. There are 162 documented photo records and 27 labeled illustrations. Photo metadata alone does not prove the subject. A request to each listing URL returned 144 HTTP 200, 40 HTTP 403, three HTTP 429 and two connection failures. The official Prince Street location page was found separately; Jackson Diner's site was available through its indexed official page. Blocks and rate limits do not establish closure. The queue contains 900 claim units grouped into 606 review groups, with 40 priorities. These are not 900 verified claims.

The 61 distinct outing source URLs returned 45 HTTP 200, 14 HTTP 403 and two HTTP 429. Check the blocked sources and current service with the operator before travel. The London benchmark returned a challenge in Chrome, so its published guide text was reviewed through search instead. The other six benchmark sites loaded; some initial views included consent dialogs.

## Benchmark notes

These public pages informed the review; no assets or layouts were copied. The observations concern their published content and navigation, not a full accessibility audit.

| Source | Useful principle |
| --- | --- |
| [NYC Tourism](https://business.nyctourism.com/press-media/press-releases/nyc-company-invites-visitors-to-staten-island-like-a-new-yorker) | Connect sights, food and shopping to a specific area. Keep borough context beside the route. |
| [Visit London](https://www.visitlondon.com/things-to-do/visiting-london-for-the-first-time) | Give first visitors a clear starting point and practical planning links. |
| [Visit Singapore](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/) | Describe neighborhoods through recognizable local streets and activities. |
| [Visit Copenhagen](https://www.visitcopenhagen.com/copenhagen/areas) | Let visitors jump directly to an area. |
| [Visit Dubai](https://www.visitdubai.com/en/explore-dubai/dubai-neighbourhoods) | Distinguish districts by the kinds of experiences they offer. |
| [Switzerland Tourism](https://www.myswitzerland.com/en-ch/destinations/attractions/top-attractions/) | Use recognizable attractions as entry points to a larger destination. |
| [The Met](https://www.metmuseum.org/plan-your-visit) | Keep visit logistics and accessibility information easy to find alongside collection discovery. |

## Testing

The project validator passed 26 HTML files, 859 local references, 189 places, 23 outings, 486 planner combinations and 67 search queries. Chrome 159 and Playwright WebKit 26.0 passed search and saving, directory paging, outing to planner with edit and undo, map selection, event filters and layout checks at 390 and 1280px. Axe WCAG 2 A/AA and 2.1 A/AA checks found no violations on 25 pages; the legacy history redirect is checked separately. Desktop screenshots were captured at 1366×768, 1440×900 and 1920×1080; the 1440px page views were reviewed in contact sheets. Screenshots cover the initial viewport, not every state. Automated checks do not establish accessibility conformance.

See the performance and release results below. Physical devices, independent first-time users and claim-by-claim student research remain to be checked by the team. Playwright WebKit is not Safari.

The Chrome run also opened all 23 outing details, decoded the collection images after scrolling, checked filter results, restored the Places page through Back/Forward, followed the homepage link with the keyboard under reduced motion, and checked the old history redirect at 390 and 1280px. Malformed, markup and oversized shared plans were rejected. Safari WebDriver could not start because Allow Remote Automation is disabled; the Firefox Nightly launch timed out with a graphics sandbox error. These are not passes in Safari or Firefox.

### Outings performance

Lighthouse mobile simulation, same local server and Chrome settings, three runs per row. Scores are out of 100; LCP is milliseconds. Runs can vary with machine load. Local HTTP does not compress text like the public host.

| Environment | Individual scores | Median score | Median LCP | Median CLS |
| --- | --- | --- | --- | --- |
| Local baseline | 76, 77, 77 | 77 | 5855 | 0.008 |
| Local final | 84, 84, 84 | 84 | 4507 | 0.015 |
| Cloudflare before | 87, 85, 85 | 85 | 4010 | 0.008 |
| Cloudflare after | 92, 94, 93 | 93 | 3151 | 0.017 |

The initial portrait no longer requests a large image based on the full screen width, and later cards defer their image requests. A local-only notice now reserves its space before scripts run. The local median did not reach 90; the public median reached 93, with LCP still above 2.5 seconds. Chrome loaded the first row of live signature photos and opened the Staten Island outing in the planner.

### Backup

The release tree was exported with `git archive` and extracted into a fresh directory. In a new Chrome context with network access disabled and `navigator.onLine` false, the home and outing photos, collection images, planner generation and editing, saved search results and sources passed. Map and permit fallback messages appeared. Map tiles, current permits, external directions and shared public links need internet. No page errors were recorded.
