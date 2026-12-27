# Content authority and reliability review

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
