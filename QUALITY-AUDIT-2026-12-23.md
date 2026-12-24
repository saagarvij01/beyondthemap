# Beyond the Map: quality and competition audit

## Scope and method

December 23, 2026. Baseline for this pass: `bac6667c9556430ff8b6b3de1976bfe0e2400d18`, matching on both `main` branches before edits. Reviewed the published site, prior audits and the local source. The site is a static HTML/CSS/JavaScript visitor guide; there is no application server or build step. This pass did not manually verify every visitor claim on all 189 records. It produced a record-by-record evidence inventory to guide those checks.

The main paths are Home → Outings → detail → map/directions → Planner; Places → filtered pages → place details; Map → search/list/markers → details; Explore → borough/history, food, shopping and stay; Events → dated/seasonal listings → Planner; and Sources & Photo Credits. The planner also accepts older shared URLs. Live tiles, permit data, venue information and external directions need a connection.

The local browser inspected in this pass was VS Code's built-in Chromium browser (Code 1.151.1, Chromium 150.0.7871.250, Electron 43.8.13). No second browser window was opened. Safari, Firefox and Edge were not tested. The rendered local Explore page was inspected at the available desktop pane width; this pass did not establish exact 1366×768 and 1440×900 viewports or save new before/after screenshots. Browser checks supplement local validation; they are not a full accessibility review or visitor study.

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
| High | A venue or listing link could look like evidence for every claim in its description. Only 7 of 189 place records currently contain any claim-specific citations, and 28 have a review date in the data. | The Sources page now separates listing references, image rights and claim-specific research. A dated note or venue link is not presented as proof of all claims. The new CSV inventory lists every place and the team follow-up needed. |
| Medium | Sources could not be narrowed by borough or place category, and empty searches gave no direct recovery hint. | Add borough, category, evidence-type and image-view filters, a clear-filters action, a result count and a no-match message. Native labeled controls preserve keyboard use. |
| Medium | The guide had no quick visual cue for the boroughs’ relative positions. | Add a small linked schematic on Explore. It is labeled as approximate, not to scale, and not a transit map; official boundary data, MTA maps and Staten Island Ferry information are linked. |
| Low | The Staten Island tile in the borough schematic had half the width of the other tiles, which made its label wrap tightly and weakened the geographic grouping. | Use a three-column arrangement with consistent borough tile widths while keeping a loose north/south and east/west relationship. |
| Medium | Chelsea Flea linked to the organizer’s general homepage rather than its dedicated listing. | Correct the link to the organizer’s Chelsea Flea page. Current dates and operating details still require checking with the organizer. |
| Low | Canonical metadata across 20 pages pointed to an old GitHub Pages hostname. | Point page canonicals to the current Cloudflare Pages host and clean page paths. Verify those routes after deployment. |

No critical issue was confirmed in the checks performed. Map marker clustering already exists and uses a bundled library; the list remains available if tiles fail. The dense Manhattan map is still best explored with the borough filter and cluster zoom. Marker entrance precision and all external venue facts were not independently field verified.

### Place evidence and image inventory

The generated [place evidence matrix](docs/audit/place-evidence-matrix.csv) covers all 189 place records (188 not marked closed and one closed record). It reports source and review-date fields already present in the data, whether any claim-specific citations are recorded, and documented photo/fallback metadata. It is an inventory, not a source audit verdict: a URL existing does not prove the linked page supports the listing, and a photo license record does not independently prove that the image depicts the named place. The current data has 162 documented photo records and 27 labeled fallback records, including the closed M. Wells listing. The CSV lists each fallback reason and asks the team to verify image subject, reuse terms and current place status before replacing or relying on it. No AI-generated attraction photos were added.

The only live link correction made in this pass was Chelsea Flea, from the organizer’s general URL to its dedicated organizer page. I did not claim to have tested every external destination, admission statement, opening time, accessible entrance or historical detail. The source matrix makes those gaps visible for student follow-up.

## NYC orientation and student contribution

Explore now has a linked five-borough arrangement tied to the five existing signature outings. The cards use the site’s own route imagery and labels; there is no new map asset. The arrangement is deliberately schematic and does not imply scale, borough boundary geometry, route duration or a transit connection. It cites the [NYC Department of City Planning boundary dataset](https://www.nyc.gov/content/planning/pages/resources/datasets/borough-boundaries), the [official MTA maps](https://www.mta.info/maps), and [NYC DOT Staten Island Ferry traveler information](https://www.nyc.gov/html/dot/html/ferrybus/sif-traveler-info.shtml).

The team’s [local story checklist](STUDENT-LOCAL-STORY-RESEARCH.md) gives borough-specific prompts, a source/date record and a place to note uncertainty. It does not supply finished cultural copy. Students should choose the stories and voices, research them, and decide how they fit the visitor’s route.

## Design evidence

The collection introduction now gives the three-hour matcher, filtered browsing and short versions separate targets. The same links stack on narrow screens and have visible keyboard focus. The changes keep the existing navy, warm white and gold palette.

![Before: collection introduction and original links](docs/audit/outings-before.jpg)

![After: distinct actions and the collection cards](docs/audit/outings-after.jpg)

These earlier desktop screenshots document the outing collection changes in the prior pass. They do not show the new borough schematic or Sources filters. In this pass I inspected Explore in the existing VS Code browser, but could not capture a reliable saved before/after pair at the requested exact desktop dimensions. Do not use these older images as evidence for the new elements.

### Final refinement pass

On the live Explore page in VS Code's built-in Chromium pane, the first borough diagram showed Staten Island in a narrow single-column tile, beside a wider Brooklyn tile. I changed the desktop diagram to three equal columns and kept two columns on smaller screens. This keeps the cards evenly readable while leaving their rough placement as an orientation cue. The diagram still carries its existing warning that it is illustrative and not a boundary or travel map. The revised CSS was checked in source and the project validator passed, but the updated layout was not rendered at an exact controlled viewport: the browser host and local runtime did not provide a reliable viewport-control path in this pass.

The comparison sites suggest useful principles rather than a template to copy: The Met pairs exhibition imagery with timely visitor actions; NYC Tourism connects attractions to borough identity and neighborhood context; Visit London joins area discovery to travel planning; Visit Singapore organizes neighborhood guides around local character; Visit Copenhagen uses neighborhood stories and routes as a way into the city. These are design references, not evidence for Beyond the Map's route claims.

The full page-by-page visual scorecard requested for 1366×768 and 1440×900 remains open. I did not inspect every page at both exact sizes or create new before-and-after captures, so assigning scores for every page would imply a review that did not happen. The same applies to a complete browser matrix, production Lighthouse measurements, axe-core results, and a fresh runtime test of the offline archive.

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
| Topic understood | Five boroughs, attractions, businesses, events and visitor tools | Some visitors may not recognize borough geography | Linked approximate borough orientation, with scale and travel caveats | 9/10 |
| Audience appeal | Original palette, local photography, route stories | Repeated card grids; some photo fallbacks | Existing brand retained; no full desktop comparison completed this pass | 8/10 |
| Required elements | Events, festivals, activities, resources and local places | Visitor traditions need more first-hand detail | Route discovery and planning handoffs | 13/15 |
| Research sources | Sources page, venue links, photo credits, licenses and a 189-place evidence inventory | Only 7 records have claim-specific citations; most claims and external destinations remain to be checked | Better provenance filters and a transparent evidence inventory | 11/15 |
| Standard browsers | Responsive design and one VS Code Chromium browser | Safari, Firefox, Edge and physical devices not verified in this pass | No cross-browser compatibility claim made | 7/10 |
| Navigation and links | Shared navigation, filters, map and planner | Inconsistent discovery rules made results hard to predict | Shared rules, reset and link recovery | 9/10 |
| **Website subtotal** | | | | **57/70** |

The national guidelines say only registered competitors may plan, research, prepare and set up presentations. The team has confirmed that AI assistance is allowed for this project. This pass used OpenAI Codex for code and source-coverage review, one verified listing-link correction, Sources and Explore changes, inventory generation, validation and this documentation. It did not perform student fieldwork or original cultural research. The team should identify its own contributions and describe assistance accurately under the rules that apply to its event.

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
