# Editorial and frontend review

Baseline: `f3ce9ab`. This was a source and content review, not a detector test.
No detector score was obtained or inferred. The site's visual appearance was
not checked in a rendered browser in this pass.

## Changes

- Food already had a featured deli, but its directory repeated the same
  promotional cards as Stay. Both now use compact entries; Stay groups hotels
  under borough headings and its base comparison reads as a list. Food keeps
  the featured deli and cuisine filters.
- Shopping now reads as a directory of streets and markets, with small images
  beside the text. It no longer inserts a generic visit instruction when no
  specific starting point is recorded. Filters and the show-all control remain.
- Borough history no longer numbers the boroughs as if they were ranked.
  Repeated “Where to begin” paragraphs and duplicate route links were removed;
  the timeline gives dates a separate reading column. The Bronx story now names
  the Documentary Center directly.
- Guide setup now runs only for the directory present on the page. Removed
  unused borough badge rules and alternating card border colors. The public
  assistance disclosure keeps the project records available in a disclosure.
- Selected place descriptions now lead with a specific building, use, or
  geographical detail already in the listing. Existing citations remain in the
  Sources directory.

## Page purposes retained

The homepage retains the full-width historical photograph and outing lead.
Outings retain route timing, travel and return guidance; Beyond the Landmark
retains credited photographic pairs. Places remains a filterable directory,
Map a geographical view, Planner an editable draft, and Events a dated
listing with separate seasonal and permit information. No new animation or
navigation system was added.

## Reference principles

Official pages and indexed official text were reviewed for ideas, not copied:

| Reference | Principle considered | Application |
| --- | --- | --- |
| [NYC Tourism](https://www.nyctourism.com/) | Lead with a destination and a discovery question. | Keep the existing photo lead and outing choices. |
| [The Met collection](https://www.metmuseum.org/art/collection) | Search by the thing a visitor wants to find. | Keep Places as a directory rather than a second story gallery. |
| [Visit London](https://www.visitlondon.com/things-to-do/london-areas/map) | Connect less familiar places to areas. | Keep borough and map links beside the history. |
| [Visit Singapore](https://www.visitsingapore.com/neighbourhood/featured-neighbourhood/) | Describe neighborhoods through specific contrasts. | Group hotel bases by borough and retain local context. |
| [Switzerland Tourism](https://www.myswitzerland.com/en-ie/destinations/holiday-destinations/regions/) | Distinguish regions by landscape. | Retain the borough stories and their archival imagery. |

Read-only HTTP returned 200 for the live site, NYC Tourism and Visit Singapore.
The Met, Visit London and Switzerland Tourism returned 429, 403 and 406
respectively; their official indexed text was used for the reference review.
Rendered reference layouts and physical devices were not inspected.

## Assistance and limits

OpenAI Codex assisted with this source review, reference research, code, copy,
and automated checks. The existing student credits are retained; no interviews,
field visits or student research are claimed here. The team should describe
its own contributions and assistance accurately under its event rules.
