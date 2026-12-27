# Competition release freeze · December 26, 2026

Baseline: `3286a2dc30a96089ab1d9f52bef6e7dc3a0b48ac`. Recommendation: freeze development after the checks below. No critical defect was found in the source and automated checks; this is not a physical-device sign-off. Reopen for a broken core journey, inaccurate safety/access claim, missing credits, or a failed backup.

## Verified scope

- Node validation checks 193 records (192 active), 23 outings, 486 planner combinations, 67 search queries, local links, photo metadata, map lifecycle, saved state and shared plans. New assertions cover discovery filters, the Greenbelt reference point and dated archival image. These are isolated code tests, not rendered browser tests.
- The [40-place source sample](docs/audit/independent-source-sample-2026-12-26.csv) spans all five boroughs. Direct source text and indexed official excerpts are distinguished. The sample does not establish current hours, access or every claim in all 192 listings.
- Greenbelt: the conservancy identifies Mitchell Crossing at the east edge of the nature center grounds but does not publish bridge coordinates on the reviewed page. The old ID now points to the center as a labeled reference, and the outing no longer routes through the unverified bridge. Check the [official trail description](https://sigreenbelt.org/landmarks/hiking-trails/) and current map before walking. Travel between sites is a planning estimate.
- High Rock Park uses Suzanne Szasz's October 1973 EPA photograph from the [National Archives via Commons](https://commons.wikimedia.org/wiki/File:HIGH_ROCK_PARK,_IN_STATEN_ISLAND,_HAS_NATURE_TRAILS,_WILDLIFE_PRESERVES,_AND_A_GARDEN_FOR_THE_BLIND._SCHOOL_CHILDREN..._-_NARA_-_551761.jpg), public domain, resized. The caption dates it; it does not show current trail conditions. Twenty-five listings retain labeled illustrations. The nature center and business interiors still need exact, reusable photos; a nearby skyline is not a substitute.
- The [scorecard](FBLA-JUDGING-SCORECARD.md) is an estimate for the website only. The [content review](CONTENT-AUTHORITY-REVIEW-2026-12-26.md) distinguishes source checks from research still needed.

## First-visit walkthroughs

These are source traces plus isolated data checks, not a claim that a person completed the task.

| Visitor decision | Path and result | Limit |
| --- | --- | --- |
| About three hours | Home → three-hour filter → outing; the matcher uses the upper time estimate. | Travel outside the stated scope and live delays need a fresh check. |
| Spend less | Home → budget guidance → free stop or official terms. | A free stop does not cover transit, food or other admissions. |
| Beyond Manhattan | Home → borough choice → outing or borough guide. | Check real travel times between stops. |
| Rain | Outing matcher → indoor interest → details. Only routes tagged indoors qualify. | Check outdoor transfers and conditions. |
| Combine saved places | Saved view → planner; capacity and borough rules prevent incompatible additions. | Browser storage can be unavailable; the interface can retain the current session. |
| Lesser-known culture | Beyond the Landmark → paired local site → draft plan; borough guides also link to cultural venues. | These are separate visits unless the route explicitly includes them. |
| Share or print | Planner → share link or print; shared data is validated when opened. | Public share links need internet; print layout needs a device check. |

## Professional reference points

These comparisons use published page content, not a new visual browser session. No design or code was copied.

| Reference | Useful principle | Beyond the Map application |
| --- | --- | --- |
| [NYC Tourism](https://business.nyctourism.com/press-media/press-releases/whats-new-in-nyc-september-2026) | Neighborhood guides connect local businesses to area discovery. | Keep the landmark and borough links specific to the actual neighborhood. |
| [Visit London](https://www.visitlondon.com/things-to-do/london-areas) | Area guides group sights, food and practical tips. | Link each suggestion to its own visitor information; avoid assuming a continuous route. |
| [Visit Singapore](https://www.visitsingapore.com/travel-tips/travelling-to-singapore/itineraries/4-days-in-singapore/) | Day plans pair a district with a reason to visit. | Preserve concise outing summaries and stop budgets. |
| [Switzerland Tourism](https://www.myswitzerland.com/en-us/experiences/experience-tour/highlights-by-train-bus-and-boat/grand-train-tour-of-switzerland/sections-grand-train-tour/) | Route sections distinguish travel modes and destinations. | Label transfers and give a separate return plan. |
| [The Met](https://www.metmuseum.org/perspectives/series/met-stories) | Personal stories give objects context. | Keep place stories tied to evidence; original student observations would add a distinct voice. |

The three biggest gaps are current on-site information, original local observation, and device-tested visual evidence. Address these with targeted checks rather than another redesign.

## Release checklist

- **Critical if found:** a core page or planner fails, a source or credit is materially wrong, or the extracted backup cannot start. Correct and retest before presenting.
- **Important:** competitors should verify current venue access, admission and transit with official operators; check actual laptop battery, zoom, keyboard, screen contrast and print. The 25 illustrations are labeled. Do not claim unverified access or walking times.
- **Optional:** replace remaining illustrations only when the exact place and reuse rights are documented. Avoid new features before competition.
- **External dependencies:** current transit, directions, map tiles, venue pages and event permit feed need internet. Local content and planner logic are bundled. External map backgrounds may fail; use the stop list. Storage is device and browser dependent.
- **Backup recovery:** extract the complete archive. From its `Beyond-the-Map` folder run `python3 -m http.server 8000 --bind 127.0.0.1` (Windows: `py -m http.server 8000 --bind 127.0.0.1`). Open `http://127.0.0.1:8000/` in the existing VS Code browser tab. If busy, use 8001 in both places. Stop with Ctrl+C. Test with Wi-Fi disconnected on the actual device before the event.
- **Student work:** independently check changing facts, collect genuine observations and explain design decisions in the team's own words. Only registered competitors may prepare their presentation under the [official rules](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/26-27-Middle-School-Guidelines-All-in-One.pdf#page=150). Confirm how assistance is permitted with the adviser.
