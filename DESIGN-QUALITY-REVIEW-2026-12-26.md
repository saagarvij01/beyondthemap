# Design and quality review · December 26, 2026

Baseline: `63f550ce275d1e5d795a8043ac5b3419460a3d0b`. This is an internal review, not a judge's evaluation. The [website scorecard](FBLA-JUDGING-SCORECARD.md) remains at 59/70.

## What changed

The first screen already had a strong Whitehall archive photograph. The full-width image, credit, navy and gold palette and main action remain. The hero now uses a shorter desktop frame and tighter headline spacing, giving the next choice more room on a laptop. The old “Beyond the landmark” strip and five small boxes competed with one another. A single index now offers six specific starting questions, with the landmark pairing first.

The homepage's five signature outings now use one lead photograph and four compact entries. Times and travel exclusions populate from the same route data as the detail pages; the old card selector missed the new article markup and left placeholder text visible. The Explore page uses a text comparison rather than a second set of photo cards. Food now leads with a credited Lower East Side deli example, its menu suggestion and links to the map and venue. The map filters sit above the map in a compact layout. The planner heading names the tool directly, and the public assistance disclosure is shorter and links to the underlying records.

Beyond the landmark now puts the two photographs on equal footing, names both locations, and offers the map, the relevant outing, a plan starting with the local stop, and borough history. Brooklyn's museum is explicitly a separate visit. Staten Island's lead image is Whitehall in Manhattan; the ferry and NYC Ferry remain distinct. All five stories keep source and license links. The layout preserves the entire image instead of cropping a portrait to fill a wide frame.

## Page review

| Page | Finding and decision |
| --- | --- |
| Home | Competing banners and small boxes delayed the outings. Consolidated the choices and gave the lead route a clear position. |
| Explore | The featured Queens card and four text cards suggested unequal routes. Replaced them with one comparison list and a direct onward path to travel and budget guidance. |
| Outings / detail | Retain filters, route facts and the stop sequence. The collection is a comparison tool; detail pages keep the photograph and practical actions together. |
| Places / Map | Keep the searchable directory and pagination. The map's stacked filters used too much vertical space; arrange them in two rows on larger screens. |
| Planner | Keep settings, editing, sharing and warnings. Shortened the repeated introductory heading. |
| Events | Dated events, seasonal items and permits remain distinct. The date and organizer matter more than decoration. |
| Food | Added a specific deli field note with photo credit and venue link; filters still cover the complete directory. |
| Shopping / Stay | Keep the existing neighborhood and price decisions. Use flat, ruled entries for easier scanning. |
| History / boroughs | Retain the continuous timeline, borough images and separate color accents. Verify historical claims against the linked institutions. |
| Sources / Saved / Search | Keep source and rights records, saved-state controls and direct search results. Consolidate the public assistance explanation. |
| Landmark | Give both images space, distinguish separate visits from route stops, and link to existing map and planner tools. |

## Design references

The public pages below informed the interpretation. No code, branding or layouts were copied. Some sites limit automated access; indexed official content was used where needed.

| Reference | Principle applied or retained |
| --- | --- |
| [Metropolitan Museum of Art](https://www.metmuseum.org/) | Place an object or building beside a short interpretation and a practical visit link. Used in the landmark pairing. |
| [National Geographic Travel](https://www.nationalgeographic.com/travel/) | Let a specific photograph carry the story; avoid substituting a generic skyline. Kept the archive hero and credited local images. |
| [NYC Tourism](https://business.nyctourism.com/press-media/press-releases/queens-where-the-world-comes-to-play) | Name neighborhoods and institutions when describing a borough. Used in the food field note and route labels. |
| [Visit London](https://www.visitlondon.com/things-to-do/london-areas) | Offer a geographic entry point before detailed logistics. Used the borough comparison first. |
| [Visit Singapore](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/) | Give neighborhood stories distinct subjects. Kept the five landmark connections specific. |
| [Visit Copenhagen](https://www.visitcopenhagen.com/copenhagen/areas) | Make district choices easy to scan. Used a flat borough selector and comparison rows. |
| [Visit Norway](https://www.visitnorway.com/places-to-go/city-break/10000-steps/oslo/) | Tie a city walk to a recognizable start and finish. Link to the existing outing rather than inventing a route. |
| [Switzerland Tourism](https://www.myswitzerland.com/en-ch/destinations/attractions/top-attractions/) | Help visitors choose by time and interests. Keep the existing three-hour and budget paths prominent. |
| [Japan National Tourism Organization](https://www.japan.travel/en/gc/itineraries/) | Layer inspiration, itinerary and practical details. Connect each pairing to an existing outing and editable plan. |

## Photography

The validator checks all 189 records for an image or documented fallback and checks the local files and credit fields. The inventory has 162 photo records and 27 labeled illustrations. Contact sheets were reviewed at thumbnail size, including the 23 outing covers; short versions reuse their parent cover. The review did not independently establish the identity or rights of every photograph. The Museum of the Moving Image cover showed a 2012 exhibit text panel. It now uses Engrigg22’s [entrance marquee](https://commons.wikimedia.org/wiki/File:Museum_of_the_Moving_Image_Marquee.jpg), CC BY 4.0, resized to WebP. Existing representative food and market images retain their labels; a branch not shown is not presented as a storefront. Full credits remain on [Sources](sources.html).

The landmark comparison uses the credited Brooklyn walkway image instead of the very wide bridge panorama. The portrait Obelisk remains uncropped. The ferry caption identifies the Manhattan terminal. The new Katz's note credits ajay_suresh under CC BY 2.0 and links the source. Review the [place evidence inventory](docs/audit/place-evidence-matrix.csv) for unresolved claims.

## Visual evidence

Same 1440 × 900 Chrome viewport and local server conditions; the local-copy banner was hidden for comparison. Screenshots are not a substitute for a device check.

- Home: [before](docs/visual/editorial-before-home.jpg) / [after](docs/visual/editorial-after-home.jpg)
- Starting points: [before](docs/visual/editorial-before-choices.jpg) / [after](docs/visual/editorial-after-choices.jpg)
- Signature outings: [before](docs/visual/editorial-before-outings.jpg) / [after](docs/visual/editorial-after-outings.jpg)
- Explore: [before](docs/visual/editorial-before-explore.jpg) / [after](docs/visual/editorial-after-explore.jpg)
- Landmark: [before](docs/visual/editorial-before-landmark.jpg) / [after](docs/visual/editorial-after-landmark.jpg)
- Food: [before](docs/visual/editorial-before-food.jpg) / [after](docs/visual/editorial-after-food.jpg)

## Verification and limits

The project validator passed 27 HTML pages, 928 local references, 189 places, 23 outings, 486 planner combinations and 67 search queries. Chrome checked the five story selectors, image decoding, map and planner links, history return, Explore and food at 320, 390, 768, 1280, 1366, 1440 and 1920px with reduced motion. Desktop screenshots were captured at 1366 × 768, 1440 × 900 and 1920 × 1080. Axe reported no violations on the checked HTML pages. Automated checks do not establish full accessibility conformance.

Chrome 159 and Playwright WebKit 26.0 passed search and saving, pagination, outing and planner editing, map selection, event filters and layout checks at 390 and 1280px. These are automated browser runs, not physical Safari or device tests.

Firefox's installed Playwright build did not start within the 10-second limit and reported a macOS sandbox extension error. Firefox and physical device verification remain open.

The committed ZIP was extracted into a fresh directory and opened in a fresh Chrome context with browser networking disabled. Home and local images, landmark selection, map fallback and return, the Brooklyn outing, planner editing and undo, search, saving, pagination, event fallback and the food handoff passed. Live map tiles, permit updates and external directions require internet. This was a browser offline simulation, not a physical network disconnection.

Three local Lighthouse mobile simulations of Outings scored 84, 84 and 84; median LCP was 4.505 seconds and CLS was 0. The prior local median was 84. An initial run scored 82 after adding rules to the shared stylesheet; the new rules were scoped to the pages using them, restoring the baseline. LCP remains slow in this simulation.

Official link checks returned 200 for the Bronx Museum, Queens Museum, Central Park Conservancy, Transit Museum, NYC Tourism, Singapore, Copenhagen and Japan pages. NYC government and London returned 403, the Met returned 429 and Switzerland returned 406 to automated requests. Those responses do not establish that the pages are unavailable to visitors; check the current details directly.

## Student work and rules

The [official event guidelines](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Exploring-Website-Design.pdf) say only registered competitors may plan, research, prepare and set up their presentations. Confirm how that rule applies to AI assistance with the event organizer. Codex assisted with research, code, copy, design and automated checks. No interviews, surveys or student field observations are claimed. The team should review the source queue, check local interpretations independently, and record real visitor feedback if permitted.

The remaining score gaps include independent audience evidence, claim-level source checks and testing on actual browsers and devices. Current admissions, service, venue access and complete accessible routes still require a live check. No score increase is assumed.
