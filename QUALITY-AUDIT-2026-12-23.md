# Beyond the Map: quality and competition audit

## Scope and method

December 23, 2026. Baseline: d5e2bcf on both main branches. Reviewed the published site, the existing editorial, photo, FBLA and competition reliability audits, and the current source. The site is a static HTML/CSS/JavaScript visitor guide; there is no application server or build step. The root contains 24 HTML pages, 23 first-party JavaScript files and 3 first-party stylesheets. Leaflet, marker clustering and fonts are bundled in vendor/.

The main paths are Home → Outings → detail → map/directions → Planner; Places → filtered pages → place details; Map → search/list/markers → details; Explore → borough/history, food, shopping and stay; Events → dated/seasonal listings → Planner; and Sources & Photo Credits. The planner also accepts older shared URLs. Live tiles, permit data, venue information and external directions need a connection.

The local browser checks used VS Code's built-in browser (Code 1.151.1, Chromium 150.0.7871.250, Electron 43.8.13). Widths below are CSS viewport widths in a local test frame, not physical devices. Browser checks supplement source and Node data checks; they are not a full accessibility certification or a substitute for testing with visitors.

## Findings, causes and changes

| Priority | Finding and cause | Action |
| --- | --- | --- |
| High | Collection and matcher used different filtering rules; collection omitted short versions when filtering, and a helper referenced an undefined walk. A visitor could miss a route that fit their time. | One shared query for borough, upper time estimate, interests, cost and supported travel modes; include short versions and label counts. Put the matcher ahead of the long list and add shortcuts. |
| High | The Bronx signature included inbound Metro-North in its budget but labeled the start as the garden station and called the route walking. | Start at Grand Central, identify Metro-North and walking, and keep the return extra. Update the homepage and Explore labels. |
| Medium | Signature headline durations were maintained separately from segment totals. | Derive headlines from the listed segments, rounding each endpoint up to a half hour and explaining rounding where it occurs. Filtering uses the displayed upper estimate. |
| Medium | Generic multi-stop street directions could be offered for routes with named transit or trail legs; the first official trail link was not treated as a trail map. | Keep specific legs and official trail maps, and suppress generic whole-route directions for special legs. Return travel remains separately described. |
| Medium | Planner progress could point past the end of a restored plan; malformed place/outing links had no clear recovery. | Clamp progress to actual stops and meal, reject non-day dates in shared data, and offer a clear recovery message for invalid links. |
| Medium | A mobile map detail could reopen after closing while a cluster zoom or popup was still in flight. | Select on marker clicks, ignore stale zoom callbacks and close stale popups. Return focus to the previous list control when details close. |
| Medium | The collection had a fixed count and little guidance before many similar cards. Filters were lost on return. | Generate totals, separate short versions, add clear reset/empty states and restore filters from the URL. Give the next actions distinct, responsive controls. |
| Medium | A published collection response still contained the previous HTML while new scripts were available. The old page lacked the new count element and query script. | Load the query script when older HTML omits it, and update the count only when its element exists. |
| Low | A missing page had no project-specific recovery path. Some listings had no explicit explanation for their illustrated fallback. | Add a branded 404 with links to Home, Outings and Places; record fallback reasons for the remaining three listings. |

No critical issue was confirmed in the checks performed. Map marker clustering already exists and uses a bundled library; the list remains available if tiles fail. The dense Manhattan map is still best explored with the borough filter and cluster zoom. Marker entrance precision and all external venue facts were not independently field verified.

## Design evidence

The collection introduction now gives the three-hour matcher, filtered browsing and short versions separate targets. The same links stack on narrow screens and have visible keyboard focus. The changes keep the existing navy, warm white and gold palette.

![Before: collection introduction and original links](docs/audit/outings-before.jpg)

![After: distinct actions and the collection cards](docs/audit/outings-after.jpg)

These are desktop screenshots from the built-in browser, cropped to the page content. The before image is the published baseline; the after image is the local revision. The local browser harness can show a loopback notice that is absent on the public site.

## Tourism benchmarks

These are observations and design inferences from the public sites, not borrowed assets or templates.

| Source | Useful approach | Application here |
| --- | --- | --- |
| [Metropolitan Museum of Art](https://www.metmuseum.org/) | Visit and exhibition information give the image a clear next action. | Keep the route decision close to its introduction and details. |
| [NYC Tourism + Conventions](https://corporate.nyctourism.com/rebrand) and [Queens neighborhood story](https://www.business.nyctourism.com/press-media/press-releases/nyc-company-invites-visitors-to-explore-queens-like-a-new-yorker) | Borough identity and local places give a destination a specific story. | Preserve place names and local connections rather than generic skyline copy. |
| [Visit London](https://www.visitlondon.com/) | Prominent navigation leads visitors toward sights and practical planning. | Put time and travel choices before the full collection. |
| [Visit Singapore](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/) and [itineraries](https://www.visitsingapore.com/content/visitsingapore/en/travel-tips/travelling-to-singapore/itineraries/4-days-in-singapore/) | Neighborhoods and itineraries provide different starting points. | Keep the borough browser and time matcher connected to the same routes. |
| [Visit Copenhagen](https://www.visitcopenhagen.com/copenhagen/areas) | Area guides organize local stories around geography. | Keep each borough's places and practical notes findable together. |

## FBLA assessment

The [national 2026–27 guidelines and rating sheet](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Exploring-Website-Design.pdf) specify a visitors bureau website for the local area. The [NJ resources](https://www.njfbla.org/resources) link the [2026–27 middle school handbook](https://www.njfbla.org/_files/ugd/e3c29c_3f10a55d0b1b48e1881ef1581ea54041.pdf). NJ lists the Exploring Website Design event and technology guidance; confirm current conference instructions with the state leader. National timing is 3 minutes setup, 7 minutes presentation and 3 minutes Q&A. National rules permit up to three personal devices, no projector, and no electricity; internet can be unreliable.

This is a strict editorial estimate of website criteria only, not a judge's score. The other 40 points depend on presentation delivery and event protocol and cannot be assessed from the site.

| Official criterion | Evidence | Weakness / next step | Implemented | Estimate |
| --- | --- | --- | --- | ---: |
| Topic understood | Five boroughs, attractions, businesses, events and visitor tools | Some visitors may not recognize borough geography | Clearer route entry and travel labels | 9/10 |
| Audience appeal | Original palette, local photography, route stories | Repeated card grids; some photo fallbacks | Clearer collection actions | 8/10 |
| Required elements | Events, festivals, activities, resources and local places | Visitor traditions need more first-hand detail | Route discovery and planning handoffs | 13/15 |
| Research sources | Sources page, venue links, photo credits and licenses | Older claims need periodic individual review; not every external link was rechecked | Documented missing-photo fallbacks | 11/15 |
| Standard browsers | Responsive site and Chromium checks | Current Safari/Firefox and physical devices not verified in this pass | Local checks and recovery page | 7/10 |
| Navigation and links | Shared navigation, filters, map and planner | Inconsistent discovery rules made results hard to predict | Shared rules, reset and link recovery | 9/10 |
| **Website subtotal** | | | | **57/70** |

National guidelines say only registered competitors may plan, research, prepare and set up presentations. This pass used AI for code investigation, changes, validation and this documentation. The team should accurately identify any original student contributions and discuss the competition's rules and AI assistance with its adviser. No student research or testing is claimed here.

## Repeatable checks

Run from the project root:

    node scripts/validate.cjs
    git diff --check

The script needs only Node.js. It checks local references and IDs, JavaScript syntax, photo metadata and files, fallback explanations, coordinates, route stops and budgets, time filtering, planner pace and uniqueness, event anchoring, and legacy or malformed shared plans. Its minimal DOM exercises planner data generation, not visual rendering. It cannot verify the accuracy or legal status of an external source.

## Browser and performance results

The VS Code browser ran 159 initial checks: the page sweep at 320, 390, 768, 1280, 1366 and 1440 pixels, 15 additional outing detail URLs, eight baseline pages and four simulated service failures. No JavaScript errors, broken images or horizontal overflow were reported. Six History timeouts were expected redirects: a separate check confirmed the redirect to the borough timeline at 390 and 1280 pixels.

The directory was stepped through all eight pages at 390 and 1280 pixels: 188 active cards and no broken images in either run. A filtered Manhattan page was restored with browser Back and Forward. The matcher, directory invalid input and empty state, and planner removal, undo and sharing were exercised at 390 and 1280 pixels. An image failure loaded the labeled illustration; a delayed image loaded after about 275 ms with a simulated 250 ms server delay. Map and event feed failure notices were tested with the browser's online flag and fetch disabled. This was not a real slow network or a physical disconnect.

The mobile map close race was reproduced in the targeted test, then fixed and retested at 320, 390, 768 and 1280 pixels. Marker selection and direct place links also passed at 390 and 1280 pixels. Tab navigation was checked in the built-in browser on the outing collection. The 640 and 720 pixel layouts also had no horizontal overflow, as an approximation of a 1280/1440 pixel screen at 200% zoom.

An older collection HTML response was also tested with the new scripts at 390 and 1280 pixels. The collection filters and time matcher rendered and returned results.

One local 1280 pixel navigation timing sample, in milliseconds to DOMContentLoaded:

| Page | Baseline | Revised |
| --- | ---: | ---: |
| Home | 100 | 48 |
| Outings | 68 | 44 |
| Manhattan detail | 37 | 39 |
| Places | 123 | 50 |
| Map | 238 | 69 |
| Planner | 48 | 18 |
| Events | 39 | 39 |
| Sources | 31 | 33 |

These are single, unthrottled loopback samples from before the final map race fix, with cache state varying between pages. They do not establish a production speed improvement. The iframe usually did not expose LCP; the sampled layout-shift entries were zero, but the short observation window cannot establish full-page CLS. Interaction latency was not measured. The largest first-party scripts are places.js (85,837 bytes), place-images.js (72,091) and planner.js (54,870) before compression. Images total about 34.5 MB on disk; responsive sizes and lazy loading avoid requesting the entire collection at startup.

## Remaining work and limits

- Review venue and transit details with operators before travel; no station, vehicle or entire outing is guaranteed accessible. Test real entrances and walking times locally.
- Have unfamiliar visitors try the route, event and map tasks. Check physical phones, laptop battery and offline startup on the competition device.
- Review remaining illustrations and photo rights before replacing them. The directory contains 189 records, 162 documented photo entries and 27 fallback records including one closed listing. Automated checks confirm files and metadata, not the subject of every photograph.
- Check current Safari and Firefox, 200% browser zoom, full keyboard flows and external destinations independently. Chromium's automated focus checks do not establish full screen reader compatibility.
- Local iframe navigation timings are not production performance measurements. A full Lighthouse run, reliable LCP and interaction latency, and real network shaping were unavailable in the built-in browser. The browser checks simulate failed map/feed requests, not a physical internet disconnect.
