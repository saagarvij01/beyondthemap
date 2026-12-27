# Content authority and reliability review

## Independent release review

Starting at `3286a2d`, the [40-place sample](docs/audit/independent-source-sample-2026-12-26.csv) checked historical sites, museums, parks, cultural institutions, restaurants and lodging in all five boroughs. The source-text review used direct HTTP where possible and official indexed excerpts for restricted pages. A successful response alone was not treated as proof of the claim. The sample is not a complete factual audit of all 192 active listings.

The review narrowed Hotel Chelsea to its verified address, replaced broad links for Queens Botanical Garden and the Haupt Conservatory, retargeted Fort Wadsworth to a working NPS page, and attached Weeksville's historical claim to an official history passage rather than its admission page. The Greenbelt bridge is no longer an exact route waypoint: the trail listing points to the center as a reference, with the official description and remaining location uncertainty visible. Its old ID is retained for shared links. The outing now requires separate travel planning between High Rock and the center.

The [illustration inventory](docs/audit/illustration-review.csv) now contains 25 labeled fallbacks. High Rock uses a public-domain EPA photograph by Suzanne Szasz, October 1973, from the National Archives via Commons. The caption dates the photograph; it is not a current trail view. Other fallbacks remain where exact branch identity and reuse rights have not been established. The [release checklist](COMPETITION-RELEASE-FREEZE.md) records journey traces, reference comparisons and limits.

The validator checks all records and generated plans, but does not render pages, measure current performance, establish live accessibility or replace a device test. Review dates refer to the specific cited claim only. Current service, hours and admission need a fresh check with the operator.

## Earlier review (historical)

## Research completeness pass

Baseline: `81b9fe3035c455bbdb00cca2475795549575e309`. Reviewed December 26, 2026 using source pages and indexed excerpts. This is assisted desk research, not an in-person visit or independent student research.

| Measure | Before | After |
| --- | ---: | ---: |
| Active destinations | 192 | 192 |
| Active records with a specific citation and dated claim check | 46 | 191 |
| Active records without a dated claim citation | 146 | 1 |
| Descriptions revised | 0 | 145 |
| Labeled illustrations | 26 | 26 |
| Cultural destinations connected to borough guides | 0 | 4 |
| Coordinates corrected | 0 | 0 |

The remaining [Greenbelt trail bridge](map.html?place=greenbelt-trail-bridge) needs an exact trail and viewpoint match. Its photo credit identifies a Greenbelt bridge, but a camera location alone does not establish a visitor entrance or trail. Do not infer one. A dated citation supports the statement beside it, not every field in the listing.

The four cultural sites now appear in their borough histories and map connections. Weeksville, the Noguchi Museum and the Bronx Documentary Center also have explicitly separate outing suggestions; the Alice Austen House is linked from Staten Island’s guide rather than added to a different route. All four remain in the shared search, saved-place and planner data. No outing was rerouted.

The Voorlezer’s House entry now distinguishes the surviving building’s circa-1769 construction from its 1695 interpretation. The Pierre and Brooklyn Tom’s links previously pointed to other businesses; their references were corrected. Six citation destinations were retargeted after source checks, including two certificate failures. A timeout or access refusal alone does not prove a source is broken.

The [citation HTTP log](docs/audit/citation-link-check-2026-12-26.csv) records 192 unique URLs: 161 returned 200, 23 returned 403, two returned 429, and six had a connection or TLS failure. Search-index excerpts helped check some restricted pages; those HTTP failures remain unresolved. An HTTP 200 establishes reachability, not factual support.

All 23 outing records were reviewed against their listed stops, time scopes, return notes and existing source links. The [route worksheet](docs/audit/outing-route-review.csv) identifies long straight-line legs for further review. These are planning estimates, not live transit checks or walked routes. The new cultural suggestions are outside the stated time budgets.

The 26 illustrated records retain labeled fallbacks. Searches for exact business branches did not establish suitable reusable photos; the [High Rock archival photographs](https://commons.wikimedia.org/wiki/Category:High_Rock_Park) document school visits rather than present-day trail conditions. No illustrations or photo credits were replaced in this pass.

The Sources page now filters by claim topic and shows each claim’s category, change rate and uncertainty. Older reviews without a freshness assessment are marked as such in the data. The [research queue](docs/audit/research-queue.csv) remains a work list, not evidence of completed student work. Students should verify current access, schedules, admission and the remaining bridge location, and document any original observations honestly.

## Earlier review (historical baseline)

Baseline: `68af1fe1196956aac0a2a73e71bb6fb96e141df3`. Review date: December 26, 2026. This is a source and code review with targeted source checks, not an independent verification of every fact or an in-person visit.

## Measured changes

| Measure | Before | After |
| --- | ---: | ---: |
| Stored / active places | 189 / 188 | 193 / 192 |
| Records with a claim-specific citation | 8 | 46 |
| Records with a dated, specific claim check | 0 | 46 |
| Legacy listing dates | 28 | 28, retained internally, no longer presented as whole-record verification |
| Active labeled illustrations | 26 | 26 |
| Active records with documented photos | 162 | 166 |

The new 47 dated citations cover particular statements on 46 records. They do not certify every sentence, opening hour, access condition or price. The 28 legacy dates are not evidence of claim-level checks. Of 192 active listings, 146 still lack a dated claim-specific citation. The [description screen](docs/audit/description-claim-review.csv) covers all 193 records; it flags terms for review, not proof. The [evidence matrix](docs/audit/place-evidence-matrix.csv) and [research queue](docs/audit/research-queue.csv) retain remaining work.

Forty-one existing descriptions changed, including replacing generic language with sourced details. This is a count of edited descriptions, not 41 independently proven errors. Examples: the Queens Museum’s Panorama is tied to the 1964–65 World’s Fair; Arthur Avenue Market is dated to 1940 using [NYC EDC](https://edc.nyc/arthur-avenue-market); the Staten Island Ferry text distinguishes the free crossing from live service checks. The shopping page no longer hard-codes Chelsea Market hours. The ferry outing gives the Whitehall address as 4 South Street and asks visitors to check boarding and building access.

Six listing links were retargeted to more useful operator or agency pages: Arthur Avenue Market, Staten Island Ferry, Cafe Mogador Williamsburg, Pugsley Pizza, Wythe Hotel and The Hoxton Williamsburg. A changed link is not proof the former URL was broken. Claim links are shown on the Sources page beside the statement and its review date.

## Borough balance

| Borough | Before | After | Addition and reason |
| --- | ---: | ---: | --- |
| Manhattan | 81 | 81 | No additional listing needed for this pass. |
| Brooklyn | 37 | 38 | [Weeksville Heritage Center](https://www.weeksvillesociety.org/visit/) introduces the history of a free Black community in Crown Heights. Center admission and separate tour arrangements are distinguished. |
| Queens | 32 | 33 | [The Noguchi Museum](https://www.noguchi.org/) adds a sculptor’s industrial building and garden in Long Island City. |
| The Bronx | 19 | 20 | [Bronx Documentary Center](https://www.bronxdoc.org/bronx-documentary-center/visit/) adds a Melrose photography venue; exhibitions rotate and the two galleries have different entrances. |
| Staten Island | 19 | 20 | [Alice Austen House](https://aliceausten.org/home-and-museum/) adds a waterfront house and photography history. |

Manhattan is still 81 of 192 active records (42.2%). The [borough matrix](docs/audit/borough-coverage.csv) compares history, architecture, museums, parks, culture, businesses, food, shopping, community interests and free admission flags. Categories overlap. Interest tags are discovery signals, not proof of community significance; free admission flags do not count every free public space. Bronx and Staten Island food and shopping coverage remains thin. Prioritize local partners and specific community traditions rather than equalizing counts.

## Locations and photographs

The [geography review](docs/audit/geography-review.csv) checks all 192 active points against [NYC Planning borough boundaries](https://www.nyc.gov/content/planning/pages/resources/datasets/borough-boundaries). 191 are within the stated shoreline polygon; the City Island Bridge crossing is over water and is explicitly approximate. Ten existing coordinates changed after checking addresses or site context: Brooklyn Bridge, Brooklyn Bridge Park, 1 Hotel Brooklyn Bridge, Pugsley Pizza, Denino’s, Lilia, Cafe Mogador Williamsburg, Wythe Hotel, The Hoxton and Fort Wadsworth. The City Island Bridge note clarifies the island end. A borough match does not verify a doorway, accessible entrance or neighborhood boundary. The geocoder’s first result can be unrelated; 39 queries returned no result. Do not use those results as automatic corrections. Large parks and waterfront sites need on-site entrance checks.

The [illustration review](docs/audit/illustration-review.csv) lists the 26 remaining labeled fallbacks and the subject a future photo should show. No generic image was substituted. High Rock’s archival school photographs are useful historical material, but not a current trail view. Verify a venue’s exact branch and rights before replacing a fallback.

New photos are resized JPEGs with responsive alternatives, original source links and license credits on Sources:

| Place | Creator / source | Rights |
| --- | --- | --- |
| Weeksville | [Epicgenius](https://commons.wikimedia.org/wiki/File:Weeksville_Heritage_Brooklyn_NY_01.jpg) | CC BY-SA 4.0 |
| Alice Austen House | [Elisa.rolle](https://commons.wikimedia.org/wiki/File:Alice_Austen_House_01.JPG) | CC BY-SA 4.0 |
| Noguchi Museum | [Wmpearl](https://commons.wikimedia.org/wiki/File:Noguchi_Museum.JPG) | Public domain |
| Bronx Documentary Center | [Jim.henderson](https://commons.wikimedia.org/wiki/File:Bronx_Documentary_Center_exterior_2026_jeh.jpg) | CC BY-SA 3.0 |

The photos are resized, not evidence of current opening or access. The original file pages carry the license terms. All 32 static HTML image elements have nonempty alternatives, and the shared image loader sets alternatives for both photos and fallbacks. The earlier report’s three empty runtime alternatives could not be identified without a rendered browser. The team should check informative, decorative and linked images with a screen reader.

## Freshness and performance

Historical claims can be reviewed against an institution’s history page. Locations need address and entrance checks; hours, admission, reservations, seasonal openings, event dates and business status need a fresh check with the operator before travel. A claim date is never a promise that those conditions remain current. Use the source links rather than treating a listing date as blanket verification.

The map already defers tiles until near the viewport, clusters markers, constructs popup content on demand and keeps a list available when tiles fail. A repeated online start no longer redraws existing tiles. Offline removes the layer; reconnecting recreates it. A simulated lifecycle check exercises those paths without requesting tiles. The prior 4.76 s median LCP is historical; no new Lighthouse score or browser performance measurement was collected. No installed browser was launched or controlled.

## Validation and remaining work

The project validator checks all 193 records, 23 outings, 486 planner combinations, 67 search queries, local links, photo metadata and shared-plan behavior. Additional scripts produce the coverage, claim, illustration and geography inventories. HTTP status alone does not establish that a source supports a claim. Some government pages block automated requests; check the linked page manually if a check times out or returns 403.

The registered competitors should verify the remaining claims and practical details, visit or interview local organizations where feasible, record original findings and conduct unprompted visitor tests. These edits and source checks were AI assisted; they are not independent student research. Follow the adviser’s guidance on the competition rules and disclose assistance accurately.
