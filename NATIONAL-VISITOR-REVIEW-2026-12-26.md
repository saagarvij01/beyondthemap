# National visitor review · December 26, 2026

Baseline: `e75d601070296da593a1b5e99ad9508e048b6824`. This is an internal review of the website, not a judge's score or a study of actual visitors. See the [scorecard](FBLA-JUDGING-SCORECARD.md) and [earlier claim and image reviews](DOCUMENTATION-INDEX.md) for the evidence queue.

## Decisions

- A landmark story explained the connection between two places, but its plan link carried only the local stop. All five now open a preview containing both places, with a return link to the story. The draft does not establish a timed route. Brooklyn's museum remains a separate visit.
- Map marker popups offered a day-stop link for hotels even though the planner cannot add stays as day stops. The popup now follows the same eligibility rule as the details panel; direct unsupported links explain the problem. Shops remain eligible visit stops when added manually.
- A shared plan could silently repeat or include retired or out-of-borough stops. The reader removes these and explains the omission. Explicitly listed stops in a recognized outing can still cross borough boundaries.
- The planner has no opening-time or weather model. Its settings now point late or time-limited visitors to the three-hour comparison and rainy-day visitors to indoor stops, with the outdoor travel caveat. Budget tiers remain estimates, not promises of free admission.
- Live map tiles used subdomains. The [OSM Foundation tile policy](https://operations.osmfoundation.org/policies/tiles/) specifies `tile.openstreetmap.org`; the map now uses that HTTPS host and retains attribution. Tile service is external and best effort.
- Homepage outing photos were downloaded as large JPEGs during the mobile Lighthouse runs. The same credited photographs now have 480px and 960px WebP versions, with the original JPEGs retained as a browser fallback. The WebP files were encoded from the existing 960px JPEGs in Chrome at quality 0.82; captions retain the source and license and identify resizing.
- The planner's stop details were collapsed when printing. Print now opens them and restores their prior state afterward. Map, Places and Planner also explain the JavaScript requirement and link to readable stories when scripting is disabled.

## Benchmark opportunities

These are design judgments from the linked public pages, not copied layouts. Singapore's indexed page exposed only its heading in this check, so its detail was not independently evaluated.

| Reference | Opportunity in this site | Decision |
| --- | --- | --- |
| [NYC Tourism](https://www.nyctourism.com/) and [Visit Copenhagen](https://www.visitcopenhagen.com/copenhagen/areas) | Connect a recognizable place to an area rather than leaving the connection in a directory. | Carry both existing landmark stops into the draft. |
| [Visit London](https://www.visitlondon.com/things-to-do/london-areas) | Keep transport and access guidance visible at the decision point. | Retain official links and the map fallback; do not promise an accessible route. |
| [Visit Singapore](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/) | Give areas a distinct editorial entry. | Retain the borough stories; review interpretation with the team before adding claims. |
| [Switzerland Tourism](https://www.myswitzerland.com/en-ch/destinations/attractions/top-attractions/) and [JNTO](https://www.japan.travel/en/gc/itineraries/) | Help visitors select experiences by time and sequence. | Link the existing time comparison from the planner. Live travel and opening hours still need checking. |
| [The Met](https://www.metmuseum.org/) | Put visit information next to the reason to visit. | Keep official venue links beside each pairing; add a direct return from the draft preview. |

## First screen

At 1366 × 768 the historical photograph, NYC heading and primary action fit, with the first starting point at the bottom. At 1440 × 900 more of the starting choices are visible; at 1920 × 1080 the text remains in a readable central column and the image spans the screen. The first screen identifies NYC and the outing action; the next choices explain time, interests, rain and cost. The landmark and planner paths take a further choice to understand. These are screenshot-based judgments, not measured 10, 30 or 60 second user outcomes.

[1366](docs/visual/visitor-home-1366.jpg) · [1440](docs/visual/visitor-home-1440.jpg) · [1920](docs/visual/visitor-home-1920.jpg)

At 1440 × 900, with the local-only connection notice hidden in both captures: [landmark before](docs/visual/visitor-landmark-before.jpg) / [after](docs/visual/visitor-landmark-after.jpg); [planner before](docs/visual/visitor-planner-before.jpg) / [after](docs/visual/visitor-planner-after.jpg).
The same outing photographs appear in the [JPEG before](docs/visual/visitor-photos-before.jpg) and [WebP after](docs/visual/visitor-photos-after.jpg) captures. The captions now note resizing.

## Visitor and failure checks

The five story pairs, keyboard activation, preview, draft and return were checked at 320, 390, 768 and 1280px in Chrome with reduced motion. The map hotel handoff, direct invalid place, failed image and malformed saved storage were checked at the same widths. At 390 and 1280px, planner scenarios checked family interests across boroughs, low budget, rain and late-arrival guidance, return guidance, event date handoff and stale shared plans. Guidance does not calculate current hours, weather or return times. A two-hour route is available only when its published estimate fits; travel exclusions still apply.

The 23 outing records, 189 places, 486 planner combinations and 67 search queries pass the project validator. The existing [source inventory](CLAIM-SPECIFIC-CITATION-AUDIT.md) is still a review queue, not proof that every claim was checked.

Chrome 159 and Playwright WebKit 26.0 passed search and save, pagination, outing editing and undo, map selection, event filters and layout at 390 and 1280px. Chrome also opened all 23 outing details and checked keyboard navigation and reduced motion. Axe found no violations on the checked HTML pages. These automated results do not establish full accessibility conformance or physical Safari coverage. Firefox could not be launched reliably in the earlier environment.

The outing source inventory returned 45 HTTP 200 responses, 14 HTTP 403 responses and two HTTP 429 responses across 61 URLs. The latter responses can reflect automated access limits; they do not verify the destination content. Check them in a normal browser before relying on a current claim.

The failure checks include scripting disabled, a generated print PDF, slow network with map tiles blocked, and a hotel marker popup. The local backup is tested from a fresh extraction in a fresh Chrome context with browser networking disabled; current events, live tiles and external directions still require internet.

## Live Lighthouse baseline

Three sequential Lighthouse 12.8.2 mobile simulations per page on the live Cloudflare site, before this change. LCP, JS bootup and main-thread work are medians in milliseconds; CLS and transfer sizes are also medians. JS bootup is not total main-thread time. Network and server conditions vary.

| Page | Scores | LCP | CLS | JS bootup | Main thread | Image / font KiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Home | 96 / 96 / 87 | 2492 | 0 | 26 | 600 | 1553 / 75 |
| Explore | 97 / 98 / 100 | 1983 | 0 | 24 | 550 | 0 / 75 |
| Outings | 94 / 94 / 93 | 3016 | 0.017 | 20 | 381 | 59 / 75 |
| Map | 81 / 75 / 84 | 4763 | 0.021 | 102 | 630 | 207 / 75 |
| Places | 98 / 98 / 98 | 1958 | 0.007 | 20 | 543 | 693 / 93 |
| Planner | 97 / 97 / 98 | 2210 | 0.022 | 20 | 468 | 0 / 75 |
| Landmark | 99 / 84 / 96 | 2207 | 0 | 23 | 402 | 829 / 75 |

The earlier 84 was a local simulation; the live Outings 93 is not a comparable regression measurement. The local server, compression, connection notice and network differ. The map tile was the LCP element in all three map runs. The homepage archive image was its LCP; the full-width image is retained. Font transfers were approximately 75 KiB on most pages (93 KiB on one Places run). The home page also transferred about 1.5 MiB of images in the sampled run. Repeat scores above 90 are not guaranteed on the map or any individual run.

The current local Outings runs again scored 84 / 84 / 84, with LCP 4505 / 4506 / 4504 ms. The live and local measurements use the same Lighthouse version and mobile settings, but different delivery environments.

Matched local homepage runs before the WebP change scored 72 / 72 / 72 (LCP 6085 / 6083 / 6083 ms); after they scored 75 / 74 / 75 (LCP 5331 / 5407 / 5330 ms). Image transfer fell from 1551 to 917 KiB in all six runs. The historical hero and image framing were unchanged. Local scores include the connection notice and the uncompressed local server.

## Competition limits

The [official rating sheet](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Exploring-Website-Design.pdf) and [scorecard](FBLA-JUDGING-SCORECARD.md) support an unchanged internal estimate of 59/70. The handoff fixes do not establish audience research, factual verification or physical browser coverage. The team should independently review priority claims and observe first-time visitors if permitted. Codex assisted with source review, code, copy, screenshots and automated checks; no student interviews or survey results are claimed. The event rules reserve presentation preparation and research for registered competitors; follow the organizer's guidance on assistance.
