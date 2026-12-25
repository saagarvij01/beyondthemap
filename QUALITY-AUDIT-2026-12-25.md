# Editorial and technical review — December 25, 2026

Baseline: fc46c13a60e78eac4d7f6a5ebd3aac70fd6b213f. This is an estimate, not an FBLA judging result. The [2026–27 national rating sheet](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Exploring-Website-Design.pdf) separates the 70 website points from presentation and protocol points. Only registered competitors may plan, research, prepare and set up presentations. The team and adviser should review the rules and describe assistance accurately.

## Scoring gaps

The December 24 estimate was 59/70. The deductions were 1 + 1 + 2 + 3 + 3 + 1 = 11. Scores below remain estimates; browser testing is not a substitute for testing on physical devices.

| Criterion | Prior / max | Evidence and deduction | Next step and ownership |
| --- | --- | --- | --- |
| Topic | 9/10 | Five boroughs, outings and local destinations are connected; cultural context is still uneven. | Students research a specific local story for each borough and explain why it matters to visitors. |
| Audience appeal | 9/10 | The old hero placed text over a darkened photograph; borough images were buried in prose. This pass makes the photo and story distinct. | Students review the visual choices and write their own short introductions; test on a real presentation laptop. |
| Required elements | 13/15 | Attractions, businesses, events and planning are linked; the team's rationale for selecting content is not established by the site alone. | Students check each required item against the rating sheet and document their selection process. |
| Research and citations | 12/15 | Credits and official links are visible, but the evidence inventory does not establish every historical or venue claim. | Highest priority: students verify claims against primary sources and record what each source supports. Check image rights and current venue terms. |
| Standard browsers | 7/10 | The earlier check used one embedded browser. This pass adds Chrome and WebKit engine checks; Firefox launch failed and physical devices remain untested. | Test actual Safari, Firefox and Chrome on the team's devices, including 200% zoom. WebKit automation is not Safari. |
| Navigation | 9/10 | Search and contextual links were checked, but complete human navigation and device testing remain open. | Students ask a new visitor to find and plan an outing; record where they hesitate. |

Conservative updated estimate: 60/70 if the added engine checks support one more browser point; no points are assumed for unverified student research. Prioritize source verification, real browser/device checks, then original local storytelling. This is not an official score.

## Design decisions

The [Met](https://www.metmuseum.org/) gives visit actions prominence; [NYC Tourism](https://www.nyctourism.com/) foregrounds destination discovery. [Visit London](https://www.visitlondon.com/) and [Visit Singapore](https://www.visitsingapore.com/) are useful editorial references for organizing visitor choices. These are comparisons of visitor tasks, not templates; live homepages can change.

Specific issues and changes:

1. The homepage archive was a full-bleed background, so text and the dark overlay obscured the scene. A separate, captioned image preserves its proportions and distinguishes the historical view.
2. The main action competed with secondary actions over the photo. The text column now keeps the outing action first and identifies the guide as independent.
3. Borough photographs sat inside story text. Each borough now opens with a heading and a prominent credited image, with text beside it on wide screens and below it on phones.
4. Manhattan and Bronx had no equivalent visual anchor. Federal Hall and the Haupt Conservatory use already credited photos; the Bronx caption says the garden is a separate stop, not the museum.
5. Explore's uniform cards offered little visual connection to the World's Fair story. The Queens feature now includes the credited Unisphere photograph, with an explicit link to its outing.
6. Collapsed mobile navigation waited for script execution, contributing to layout shift in the lab. CSS now reserves its initial collapsed layout when scripting is enabled.

The Brooklyn bridge construction, Queens World's Fair and Whitehall images are historical, not views of today's route. Photo captions retain their source and rights links. No generated photographs were used. The navy, gold and warm-white palette remains.

## Visitor credibility and student work

The homepage identifies the independent student-created guide. Outing pages distinguish time estimates from travel exclusions and link to directions; venue and event pages retain their official links, seasonal warnings and source credits. Live hours, admission, reservations and service require checking with the relevant operator. Do not turn a planning estimate into a promise.

Students can research the Bronx's hip-hop history using the NYPL, compare Queens' 1939 and 1964 fairs using museum archives, or investigate Brooklyn's waterfront reuse through city records. For Staten Island, distinguish Whitehall's historical photograph from the island's maritime sites. Record sources and dates; do not present desk research as a visit. Codex assisted with code, editorial layouts, testing and this assessment. The students should review wording, choose stories and perform any original research themselves.

## Verification

The following are single Lighthouse 12.8.2 mobile runs against the public site, before and after the first editorial deployment. Scores and timings vary with network and browser conditions. LCP is in milliseconds; CLS is unitless. All measured total blocking times were 0 ms except Map (23 ms before, 21 ms after). Automated checks do not establish WCAG conformance or substitute for human testing. Before/after screenshots were captured at 390 and 1280 pixels for Home, Explore and Boroughs; these are local browser captures, not physical-device photographs.

The existing validator covers 67 search queries, 486 planner combinations, 189 places and 23 outings. Axe-core 4.10.3 scanned the 25 rendered pages (History redirects to Boroughs) at 1280 pixels with no reported WCAG A/AA violations. Chrome 159 and Playwright WebKit 26.0 passed local checks at 390 and 1280 pixels for search/save and refresh, pagination, outing to planner editing and undo, map selection and sources, event filters and horizontal overflow. Firefox's Playwright engine failed to start on this Mac with a graphics framebuffer error, including on a software-rendering retry. Actual Safari, physical devices and measured 200% browser zoom remain unverified.

| Page | Score before → after | LCP before → after | CLS before → after |
| --- | --- | --- | --- |
| Home | 77 → 87 | 3666 → 3344 | 0 → 0 |
| Outings | 61 → 61 | 4123 → 4247 | 1.163 → 0.749 |
| Places | 76 → 95 | 2302 → 2344 | 0.435 → 0.014 |
| Map | 78 → 86 | 1857 → 3474 | 0.447 → 0.021 |
| Planner | 97 → 97 | 2296 → 2299 | 0 → 0.023 |
| Search | 78 → 98 | 2161 → 1996 | 0.435 → 0.005 |

The Outings result still showed a shifting footer while JavaScript populated the collection. A subsequent change reserves the initial viewport on the empty collection; a local Lighthouse run measured CLS 0.100. That local result is not a production comparison. The same change handles a skipped view transition's rejected promise.

Lighthouse identified the main stylesheet and the approximately 146 KB embedded font stylesheet as render blocking. The fonts are bundled and use swap; keeping them embedded also supports disconnected file copies. The homepage archive is approximately 134 KB. Responsive images and lazy loading are used for the new borough and Explore figures. JavaScript blocking time was low in these runs; the Map LCP regressed and should be measured again on the team's connection. Cloudflare caching and third-party map requests can affect results.

A fresh extracted archive was opened in a new Chrome context with browser networking disabled. Home, Brooklyn outing and its bundled images, planner edit/undo, Places search, search/save, Sources and the selected map panel worked. Live tiles, permit feeds, current venue information and external directions need internet. This is a simulated browser disconnect, not a physical network or device test. The documented local server remains the recommended way to open the backup; file URL storage behavior can vary by browser.
