# Competition reliability checklist

## Actual Wi-Fi disconnect check — December 20, 2026

The ZIP was extracted outside the project and started with the documented
`python3 -m http.server 8000 --bind 127.0.0.1` command. Wi-Fi was switched off;
the public HTTPS probe failed with curl exit 6 (host could not be resolved).
Wi-Fi was restored after the checks. All 17 requested local HTTP pages and
assets returned 200, including the Brooklyn photo, scripts, fonts and map
libraries. No package installation or internet connection was needed to start
the server; Python 3 must already be installed.

A fresh jsdom JavaScript/DOM check used the extracted files with its online
flag set to false. This checked application behavior, not browser rendering.
The homepage listed five outings; Brooklyn's photo returned a JPEG; its three
stops and directions link were present. The planner showed three stops and
Times Square details opened from the map list. The map showed its unavailable
notice. Curated event listings remained; the city permit feed reported that it
was unavailable. External directions and current information were not usable
offline. The VS Code browser control connection closed during the attempted
click-through, so a fresh visual browser session with Wi-Fi off remains
unverified. Repeat the run sheet on the competition device.

Use `COMPETITION-RUN-SHEET.txt` for the one-page technical steps.

## Device check

- [ ] Extract the whole ZIP and open `index.html` on the device you will use.
- [ ] With Wi-Fi disconnected, check the homepage, an outing’s photo and stops,
      the map availability notice, and the trip planner. Check the place list
      and filters. Reconnect and check the map background and external links.
- [ ] Check battery charge, screen readability, browser zoom and local file
      permissions on the actual device. A simulated browser test cannot
      establish battery life or venue conditions.
- [ ] Keep the ZIP and extracted folder on the device. See `START-HERE.txt`
      for a loopback-server alternative if local files are restricted.
- [ ] Review the [FBLA guidelines](https://greektrack-fbla-public.s3.us-east-1.amazonaws.com/files/1/Middle%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Exploring-Website-Design.pdf)
      with your adviser. Only registered competitors may prepare and set up
      presentations; ask your adviser how the rules apply to AI assistance.

## Technical checks — December 20, 2026

At 1366 × 768, Chrome 159.0.8154.112 followed Home → Brooklyn outing →
stops/map → build trip → Map → place details. The online local copy loaded map
tiles and the planner. The public path was also checked. A clean extracted
copy was tested using Chrome’s offline network simulation, with its cache
disabled.

Safari 27.0.1 (22625.1.29.11.28) rendered the live and local HTTP pages for
Home, the Brooklyn outing, the prefilled planner and a place on the map.
Safari’s WebDriver and JavaScript-from-Apple-Events settings were disabled:
these were direct page-load checks, not a full click-through. Safari local
file and offline behavior remain unverified. Firefox was not installed.

VS Code 1.151.0's integrated browser also displayed the published homepage,
Brooklyn stops and map, prefilled planner and Times Square details. The local
backup rendered over loopback HTTP. Opening the extracted file directly was
blocked because it was outside a trusted folder; use the loopback option in
`START-HERE.txt` if that happens. Offline network simulation was not repeated
in VS Code.

| Situation | Verified behavior / limit |
| --- | --- |
| Live site loses internet after loading | Already rendered content can remain visible, but uncached page navigation failed in Chrome. Open the extracted local copy. Cached pages are not a dependable backup. |
| Live site starts offline | Chrome could not load the homepage. |
| Local files start offline | Homepage, all five outing pages and their local photos, stop lists, directory filters, map place search/details, curated events and planner generation worked in Chrome. Planner remove/undo and share URL generation worked. |
| Live map tiles fail | Map backgrounds show an unavailable notice. Stop and place lists remain usable. Reconnecting restored tiles in Chrome. No offline street map or navigation is included. |
| Photos and fonts | Outing photos, local site images and fonts are bundled. Most directory photos require internet; unavailable photos show a labeled illustration. |
| Live data and links | City permit feed, current transit, hours, tickets, external directions and source links require internet. The events page reports a failed feed. Shared plan links open the public site. |

The Chrome checks simulated network loss; they did not verify a physical
computer without power or an external display. Check current service and
venue information with the operator when connected.

## Outing collection update — December 23, 2026

The collection now contains five signature outings and 15 additional routes.
The local VS Code browser checked all 15 detail, map and planner handoffs,
legacy outing pages and version 1/2 shared plans. Collection and representative
detail layouts were checked at 390, 768, 1280 and 1440 pixels. Filters and a
shared plan containing a meal were checked separately.

The rebuilt ZIP contains the same site files as the committed revision. Start
it using the run sheet. The new routes were checked over loopback; a physical
network disconnect was not repeated for this update. Live map tiles, external
directions and current venue and transit information still require internet.
