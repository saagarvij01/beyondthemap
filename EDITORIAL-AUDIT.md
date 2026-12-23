# Editorial audit and team review

## Scope

Reviewed the homepage, Explore, featured places, shopping, food guide, and the
shared styles and source page. This is a review of the site and its content;
it does not include interviews, field visits, or a measured usability study.
The full place directory and all historical claims were not independently
reverified in this pass.

## Changes and visitor needs

| Finding | Visitor need and change |
| --- | --- |
| The homepage repeated the Queens route in the outing cards and beside a historic photograph. | A visitor needs to know what the photograph depicts. The feature now contrasts the 1939 fair with the 1964–65 Unisphere and links to the [Queens Museum](https://queensmuseum.org/exhibition/worlds-fair-collection/) and [NYC Parks](https://nycgovparks.org/parks/flushing-meadows-corona-park/highlights/12761). The outing remains linked. |
| Explore used the same “Open outing” label on every card and placed timing before the route name. | Visitors comparing routes can read the borough and title first, then the time and travel mode. Links name the borough. Existing timing data still supplies the estimates. |
| Shopping descriptions often repeated the “Look for” line. Number labels also stayed fixed when visitors filtered the list. | Visitors need to distinguish a street from a mall or market and tell similarly named streets apart. Descriptions now identify the relevant neighborhood or setting; borough labels replace the ordinal numbers. Map and organizer links remain available. |
| Featured-place cards repeated a description as a second recommendation and used vague “Pair it with” links. | Visitors need to know whether a second stop is nearby or a separate visit. Notes now make that distinction where relevant, and links say which place opens on the map. |
| Food cards repeated the same hours and availability warning. | The guide now puts the shared warning above the filters. A card still shows its review date when one exists and keeps its venue, menu, map, and source links. |
| The home hero used an archive image without a prominent context label, and the Queens archive photo was cropped to fill its frame. | The field guide label and visible dated caption identify the archival image. Route cards use a consistent title hierarchy and underlined actions. The Queens photograph now fits within its frame; the existing navy, gold, and typography remain in use. |

## Decisions for the student team

- **Homepage and archive:** Decide whether the Queens fair story best represents
  the site. Explain the choice in your own words. If you prefer another borough,
  select an image with documented rights and add a sourced caption.
- **Shopping and food:** Pick two neighborhoods to investigate more deeply.
  Write a short, original observation only after a visit or reliable research;
  distinguish a street from a specific business and cite the source. Do not
  present an unvisited location as a firsthand experience.
- **Featured places:** Choose the pairings the team would actually recommend.
  Check travel between them before describing a route; label separate visits.
- **Visual identity:** Decide whether the field-guide typography and archive
  caption fit the team’s concept. Review readability at phone width and with
  keyboard focus visible. Any replacement photography needs rights and credit.
- **Remaining directory:** Some descriptions still use broad phrases such as
  “wide-ranging collection.” Prioritize listings with useful, verifiable details
  such as a particular gallery, entrance, or booking condition. Link the venue
  source and leave uncertain details out.

## AI assistance record

OpenAI Codex inspected the existing files, identified repetition, drafted and
applied the copy and style edits described above, checked the linked Queens
Museum and NYC Parks material, and prepared this audit and the site disclosure.
The team has not been assumed to have written or approved these edits. This
record covers this revision only; the team should add any earlier assistance and
its own review decisions accurately. Discuss competition requirements with the
adviser before using the material in a presentation.

## Verification

The VS Code integrated browser checked the changed pages at 320, 390, 768,
and 1280 pixels. Checks covered the five home and Explore outing cards,
responsive overflow, shopping, food and featured-place filters, source links,
and the assistance disclosure. Before and after views were inspected for the
home archive story and shopping cards. `git diff --check` was also run.
This was a local review, not a study with visitors or a full audit of every
listing. The existing route data, photo credits, planner, and event logic were
not rewritten in this pass.
