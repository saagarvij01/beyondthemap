# Final quality assurance

## Automated checks, December 25, 2026

- `node scripts/validate.cjs`: passed. 67 search queries, 486 planner combinations, 189 places, 23 outings, 26 HTML files and 850 local references. Added checks reject invalid shared plans and discard unrecognized IDs; existing tests cover hostile event URLs.
- `git diff --check`: passed before commit. Review the staged diff as well.
- Chrome also rejected malformed, markup and oversized shared-plan inputs in a browser test with local HTML response interception.
- Chrome 159.0.8154.113 and Playwright WebKit 26.0: at 390 and 1280 pixels, search/save/reload, directory pagination/filter, outing to planner editing/undo, map selection/source links and event borough filters passed with no page errors. WebKit is not Safari.
- Chrome with axe WCAG 2 A/AA and 2.1 A/AA tags: 25 rendered HTML pages, zero reported violations. Automated checks do not establish full accessibility conformance.
- Homepage, borough history and sources: no horizontal overflow at 320, 390, 768, 1280, 1366 and 1440 pixels. Screenshots at 390 and 1280 were inspected. Inline history citations were made underlined and keyboard focus was verified at both widths with reduced motion.
- The chart generator was checked with a temporary test fixture only. No student responses were collected or published.

## Performance

One mobile Lighthouse run per page; scores vary with network and machine load. LCP in milliseconds.

| Environment | Home score / LCP | Outings score / LCP | Map score / LCP |
| --- | ---: | ---: | ---: |
| Production before deployment | 96 / 2313 | 85 / 4091 | 97 / 2152 |
| Local HTTP after edits | 74 / 5781 | 70 / 7057 | 74 / 5108 |

Local Python HTTP does not provide production compression or CDN caching and shows a local connection notice. These local measurements are not a before/after comparison with production. The local Outings CLS was 0.100; investigate under a production-like connection if it persists. Production after deployment should be checked separately.

## Browser and offline limits

Safari WebDriver returned a session error because Allow remote automation is disabled. Firefox Playwright launch timed out after 10 seconds. No browser settings were changed. Physical phone/tablet testing remains a team task.

A freshly extracted backup was opened in a fresh Chrome context with browser networking disabled. Home to Brooklyn outing, photo, planner generation/edit/undo, search/save, sources, map place details with unavailable tile notice, and permit-feed unavailable state passed with no page errors. This was browser network emulation, not a physical Wi-Fi disconnect. Live tiles, external directions, current transit, current venue information, permit feed and public shared links require internet.

## Scope

No live participant study was performed. The citation inventory is not a complete semantic verification of all claims. See the citation audit for the verified passages and remaining work. Deployment confirmation is recorded with the commit and push results.
