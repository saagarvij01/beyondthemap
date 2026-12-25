# Claim specific citation audit

Checked December 25, 2026. This is not a certification that every statement is supported. The [review inventory](docs/audit/claim-review-inventory.csv) lists structured fields and static paragraphs for screening. Paragraphs may contain several claims. Candidate links are not proof. The [place evidence inventory](docs/audit/place-evidence-matrix.csv) also records listing and photo metadata; photo rights do not establish historical facts.

## Checked and linked in the borough history

| Statement | Supporting source | Scope / decision |
| --- | --- | --- |
| Original Federal Hall demolished in 1812; current structure dates to 1842 | [NPS FAQ](https://www.nps.gov/feha/faqs.htm), updated March 31, 2012 | Distinguishes the oath site from the building standing today. |
| Manhattan is part of Lenapehoking | [NYC land acknowledgment](https://www.nyc.gov/site/cchr/about/cchr-land-acknowledgment.page) | Existing context; consult Indigenous-led sources for further history. |
| Brooklyn Borough Hall was City Hall until the 1898 consolidation | [NYC DCAS](https://www.nyc.gov/site/dcas/business/dcasmanagedbuildings/brooklyn-borough-hall.page) | Supports the building's former civic use. |
| Bridge construction completed in 1883, connecting Brooklyn and Manhattan | [NYC DOT](https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml) | Construction and connection; not a current closure report. |
| Queens Museum building was the city pavilion at both fairs and housed the UN General Assembly in 1946–50 | [Queens Museum](https://queensmuseum.org/exhibition/worlds-fair-collection/) | Institution's account of its building. |
| Bronx hip-hop scene emerged in the 1970s; DJ Tony Tone used the featured turntable | [Smithsonian NMAAHC](https://nmaahc.si.edu/explore/stories/hip-hop-bronx) | One contributor's story, not a claim of a single origin. |
| Snug Harbor began as a sailors' charitable haven and became a cultural center and garden in 1976 | [Snug Harbor](https://snug-harbor.org/about-us/our-story/) | Institution's historical account, not a statement about today's hours. |

## Open review

Run `node scripts/build-claim-inventory.cjs` after editing content. The inventory includes descriptions, visit notes, addresses, route summaries, directions, estimates and static paragraphs. It does not automatically verify any link or cover every generated label, event feed entry or image caption. Review those separately in events.js, events.html, photo-credits.js and the relevant page templates.

For each item, split compound claims, open the exact source, record the supporting passage and publication date if available, the check date and reviewer. Replace or remove unsupported facts. Verify admission, service, access and current status with the operator; never infer them from an image. Treat route times as estimates, not official schedules. Recheck linked destinations when content changes. Existing citations require review too.

The previous place inventory contained 189 records; a source or checkedAt field is not evidence that every claim was checked. No completed student review is implied by this audit.

## Prioritized review queue

The [complete grouped queue](docs/audit/research-queue.csv) covers the structured claim inventory plus documented place photographs and the homepage archive. The [40 priority groups](docs/audit/research-priorities.csv) favor visitor-critical access, travel, admission and operating information, then history, rights and general descriptions. Categories are assigned by a text heuristic; check them before relying on the order. A group can contain several claims. Candidate URLs are starting points, not verified support.

Rebuild with `node scripts/build-claim-inventory.cjs`, then `python3 scripts/build-research-queue.py` (set NODE to the Node executable if it is not on PATH). The queue records no completed student work.

Additional borough context links to the [Met’s Custom House record](https://www.metmuseum.org/art/collection/search/381127), [Brooklyn Bridge Park’s pier history](https://brooklynbridgepark.org/press-releases/brooklyn-bridge-park-completes-maritime-maintenance-work/), [Queens Museum’s language art project](https://queensmuseum.org/exhibition/the-worlds-we-speak/) and [Snug Harbor’s historic site guide](https://snug-harbor.org/about-us/historic-site/). These support the specific descriptions in the borough stories; the art project concerns the wider region, not a count of languages in Queens.
