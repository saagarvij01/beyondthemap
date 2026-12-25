// Generate the static, linkable stories from the same photo records as Places.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const stories = JSON.parse(read("data/discovery-stories.json"));
const ctx = vm.createContext({window: {}});
for (const file of ["place-images.js", "photo-credits.js", "places.js"]) vm.runInContext(read(file), ctx, {filename: file});
const data = ctx.window;
const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function photo(id, caption, lead, override) {
    const image = override || data.NYC_VERIFIED_PLACE_IMAGES[id], credit = override || data.NYC_PHOTO_CREDITS[id];
    if (!image || !credit || !data.NYC_PLACES.some(p => p.id === id)) throw Error("Missing photo record: " + id);
    return '<figure class="discovery-photo' + (lead ? ' discovery-photo--lead' : '') + '">' +
        '<img src="' + esc(image.url) + '" srcset="' + esc(image.small) + ' ' + image.smallWidth + 'w, ' + esc(image.url) + ' ' + image.width + 'w" ' +
        'sizes="' + (lead ? '(max-width: 760px) 90vw, 52vw' : '(max-width: 760px) 30vw, 180px') + '" ' +
        'width="' + image.width + '" height="' + image.height + '" alt="' + esc(image.title) + '" loading="lazy" decoding="async">' +
        '<figcaption>' + esc(caption) + ' · ' + esc(credit.credit) + ' · <a href="' + esc(image.source) + '">Source</a> · ' +
        '<a href="' + esc(credit.licenseUrl) + '">' + esc(credit.license) + '</a> · Resized</figcaption></figure>';
}
const tabs = stories.map(s => '<a href="#story-' + s.id + '" data-story-link="' + s.id + '">' + esc(s.borough) + '</a>').join("\n                ");
const panels = stories.map(s =>
    '<section class="discovery-story" id="story-' + s.id + '" aria-labelledby="title-' + s.id + '">' +
    '<div class="discovery-story-heading"><p class="section-label">' + esc(s.borough) + ' · ' + esc(s.angle) + '</p>' +
    '<h2 id="title-' + s.id + '" tabindex="-1">' + esc(s.title) + '</h2></div>' +
    '<div class="discovery-story-body">' + photo(s.anchor, s.anchorCaption, true, s.leadPhoto) +
    '<div class="discovery-story-copy"><p class="discovery-reason">' + esc(s.reason) + '</p>' +
    '<p><strong>' + esc(s.decision) + '</strong></p><p>' + esc(s.note) + '</p>' +
    '<div class="discovery-place-links"><a href="map.html?place=' + esc(s.anchor) + '">View landmark on map →</a>' +
    '<a href="map.html?place=' + esc(s.local) + '">View local stop on map →</a></div>' +
    '<div class="discovery-local">' + photo(s.local, s.localCaption, false) + '</div>' +
    '<p class="discovery-sources">Check with: ' + s.sources.map(([label, url]) => '<a href="' + esc(url) + '">' + esc(label) + '</a>').join(' · ') + '</p>' +
    '<p><a href="boroughs.html#' + esc(s.history) + '">Read the borough history →</a></p></div></div></section>'
).join("\n        ");
const template = read("scripts/discovery-stories.template.html");
const output = template.replace("<!-- TABS -->", tabs).replace("<!-- STORIES -->", panels);
const target = path.join(root, "beyond-the-landmark.html");
if (process.argv.includes("--check")) {
    if (read("beyond-the-landmark.html") !== output) { console.error("Run node scripts/build-discovery-stories.cjs"); process.exitCode = 1; }
} else fs.writeFileSync(target, output);
