# Quality review — December 24, 2026

Baseline: `2da81897911db46b59e3a195f0c63019905096d1`. This is a technical review, not an official judging result.

## Findings and changes

| Finding | Cause | Change |
| --- | --- | --- |
| Search could bury an exact venue or return noisy typo matches. | Results were grouped in a fixed order; fuzzy matching also searched descriptions. | Rank titles first, limit fuzzy matches to titles, handle adjacent transpositions and common aliases, and order groups by their best match. Add Clear with focus return. |
| Map selections did not show which outings included a place; hotels offered a day-stop action. | Connections and action eligibility were not reflected in the selected panel. | Link actual outing stops and the borough history guide, show distinct nearby dining suggestions when available, and omit the day-stop action for hotels. Suggestions use the existing neighborhood and distance checks, not walking estimates. |
| Removing a saved place could lose keyboard focus; unavailable planner choices were hard to interpret. | Rendering replaced the focused controls and reasons appeared only in disabled options. | Return focus to a remaining save control or the heading; explain unavailable days and hotel saves. |
| A failed photo and its illustration could both be broken. Clipboard denial relied on a browser prompt. | No second image fallback; prompt availability varies. | Show a named text fallback if both images fail. Offer a selectable field for manual copying. Invalid shared plans open the trip settings for recovery. |
| Inline links were difficult to distinguish; map attribution could have weak contrast. | Some prose links lacked underlines; default Leaflet attribution colors were insufficient in the scan. | Underline affected prose links and use dark attribution text on white. |

## Checks

- `node scripts/validate.cjs`: passed, 26 HTML files, 843 local references, 189 records, 23 outings, 486 planner combinations. Includes 67 search queries, rapid saves, storage failure and cross-tab event simulations, capacity and legacy shared-plan checks.
- VS Code browser: axe-core 4.10.3 scanned 25 rendered pages at a 1280px iframe width. The History redirect was excluded from axe; its destination, Boroughs, was scanned. After fixes, the two pages with remaining attribution findings were rescanned with zero reported violations. Automated checks do not establish WCAG conformance.
- Browser functional checks passed for search and clear, pagination and invalid input, rapid save toggles and simulated storage events, image fallback, denied clipboard, invalid plan recovery, simulated permit failure and map connections. Screenshots were inspected for the homepage, search and map at the available editor size.
- `git diff --check`: passed. The browser scan checked heading count and horizontal overflow, not every visual detail or interactive state. External services and real multi-tab synchronization were not independently tested.
- Lighthouse and Firefox executables were not available on the command path. Safari's WebDriver reported version 27.3.1, but no Safari browsing session was run. Browser zoom controls were attempted; a measured 200% zoom check was not completed. No physical-device, human usability or disconnected-network test was performed in this pass. These are not substitutes for those checks.

## FBLA website estimate

The [2026–27 national rating sheet](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Exploring-Website-Design.pdf) assigns 70 points to the website criteria. This estimate is subjective; the earlier 57/70 was not a criterion-by-criterion official score.

| Criterion | Estimate | Evidence and remaining gap |
| --- | --- | --- |
| Topic | 9/10 | Five borough visitor guide connects outings, places and events. |
| Audience appeal | 9/10 | Consistent editorial identity; link cues and attribution contrast improved. Physical-device review remains. |
| Required elements | 13/15 | Attractions, businesses, events, festivals, resources and planning are linked. The team should explain its design decisions. |
| Research and citations | 12/15 | Credits and official references are visible; claims and current venue terms still need human review. |
| Standard browsers | 7/10 | One embedded browser was tested; Safari, Firefox and physical devices remain unverified. |
| Navigation | 9/10 | Search ranking, contextual links and recovery paths were tested locally. |
| **Total** | **59/70** | Two points above the earlier estimate, not an official score or a measured change in judging. |

Presentation and protocol points are separate. Registered competitors should review the rules with their adviser, make and explain their own design decisions, and verify current venue information. AI assisted with code review, implementation, automated checks and this technical assessment; it did not perform student field research or establish adviser approval.
