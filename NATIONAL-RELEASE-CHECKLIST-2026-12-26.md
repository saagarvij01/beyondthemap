# Beyond the Map — release checklist

This checklist records technical evidence for the December 26, 2026 release. It does not replace the team’s physical-device rehearsal or student research.

## Complete in the repository

- [x] 27 public HTML pages and 936 local references pass `node scripts/validate.cjs`.
- [x] 189 place records (188 active), 23 outing records, 486 planner combinations, and 67 search queries pass the project validator.
- [x] Places and Map show the current active listing count before JavaScript runs; the validator derives and checks that number.
- [x] Responsive source and captured checks cover 320, 390, 768, 1024, 1280, 1366, 1440, and 1920 px in the successful browser run. The planner’s long select labels were shortened after a 390 px WebKit overflow.
- [x] 629 image slots in the lazy-load-aware sweep completed or were intentionally hidden; none had a broken source. 26 active places intentionally use a labeled illustration.
- [x] Existing shared-plan, saved-place, event-date, map, return-travel and planner guard checks remain in the validator.
- [x] The diff is reviewed and `git diff --check` passes.
- [x] The offline archive is rebuilt from the final commit and ZIP integrity and extracted local resource references are checked.

## Known limits

- [ ] Repeat Lighthouse after the process/browser host recovers. The latest successful public sample before this edit has medians 96 Home, 98 Explore, 94 Outings, 81 Map, 98 Places, 97 Planner, and 96 Landmark stories. Current retry could not launch Chrome and created no fresh score.
- [ ] Repeat the 1440×900 and 1920×1080 screenshot review. Current inspected screenshots are 390×844 and 1366×768 for Home, Places, Map, and Planner.
- [ ] Identify and classify the three empty-alt image elements from the prior sweep. Confirm decorative images are hidden from assistive technology and informative images have useful alternatives.
- [ ] Run full keyboard-only journeys, 200% zoom, reduced-motion, contrast, form-error, and dynamic-announcement checks in a working browser. Use VoiceOver or NVDA and record the device/browser.
- [ ] Test Safari, Firefox, Edge, and physical phones/tablets where the team has access. Playwright WebKit does not establish Safari compatibility.
- [ ] Rehearse the extracted archive on the actual presentation device with Wi-Fi disconnected. A browser network simulation is not a physical disconnect test.
- [ ] Competitors verify each practical claim and route, including five legs called out in `docs/audit/outing-route-review.csv`. The current evidence matrix has claim-specific citations for only 8 of 189 records and dated review entries on 28 of 189.
- [ ] Registered competitors add original neighborhood research and conduct independent visitor task testing. Do not represent this checklist as a survey, interview, judge score, or first-time-user study.

## Known external dependencies

Live OpenStreetMap tiles, external directions, current transit status, venue hours/admission/access information, the city permit feed, organizer event dates, and public shared-plan URLs require internet. The local backup keeps its guide, bundled imagery, filters, planner, and curated static event entries. Without a network, use the map’s place list; it is not an offline street map or navigation service.

Use `COMPETITION-RUN-SHEET.txt` for the teammate’s technical startup and switch-over steps. Keep the archive and the extracted folder together on the presentation device; do not depend on the live URL if internet is unavailable.
