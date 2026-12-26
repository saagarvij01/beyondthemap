// Generate the static, linkable stories from the same photo records as Places.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const stories = JSON.parse(read("data/discovery-stories.json"));
const ctx = vm.createContext({window: {}});
for (const file of ["place-images.js", "photo-credits.js", "places.js", "walks.js", "outing-collection.js"]) vm.runInContext(read(file), ctx, {filename: file});
const data = ctx.window;
const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function photo(id, name, caption, lead, override) {
    const image = override || data.NYC_VERIFIED_PLACE_IMAGES[id], credit = override || data.NYC_PHOTO_CREDITS[id];
    if (!image || !credit || !data.NYC_PLACES.some(p => p.id === id)) throw Error("Missing photo record: " + id);
    return '<figure class="discovery-photo' + (lead ? ' discovery-photo--lead' : '') + '">' +
        '<img src="' + esc(image.url) + '" srcset="' + esc(image.small) + ' ' + image.smallWidth + 'w, ' + esc(image.url) + ' ' + image.width + 'w" ' +
        'sizes="(max-width: 760px) 90vw, 44vw" ' +
        'width="' + image.width + '" height="' + image.height + '" alt="' + esc(image.title) + '" loading="lazy" decoding="async">' +
        '<figcaption><span class="discovery-plate-label">' + (lead ? '01 / Landmark' : '02 / Local stop') + '</span>' +
        '<strong>' + esc(name) + '</strong><span class="discovery-photo-credit">' + esc(caption) + ' · ' + esc(credit.credit) +
        ' · <a href="' + esc(image.source) + '">Source</a> · <a href="' + esc(credit.licenseUrl) + '">' +
        esc(credit.license) + '</a> · Resized</span><a class="discovery-map-link" href="map.html?place=' + esc(id) +
        '">Map ' + esc(name) + ' →</a></figcaption></figure>';
}
const tabs = stories.map(s => '<a href="#story-' + s.id + '" data-story-link="' + s.id + '">' + esc(s.borough) + '</a>').join("\n                ");
const panels = stories.map(s => {
    const outing = data.NYC_ALL_WALKS.find(w => w.id === s.outing);
    if (!outing || !outing.steps.some(step => step.id === s.anchor)) throw Error("Missing landmark outing: " + s.id);
    const outingUrl = data.NYC_WALK_URL(outing.id);
    const pair = [s.anchor, s.local].map(id => data.NYC_PLACES.find(p => p.id === id));
    const canPlanPair = pair.every(p => p && p.status !== 'closed' && ['visit', 'eat'].includes(p.type)) &&
        pair[0].borough === pair[1].borough && pair.filter(p => p.type === 'eat').length <= 1;
    const planLink = canPlanPair
        ? '<a href="planner.html?saved=' + esc(pair.map(p => p.id).join(',')) + '&amp;from=landmark&amp;story=' + esc(s.id) + '">Plan both stops →</a>'
        : '<a href="planner.html?place=' + esc(s.local) + '">Start a plan with ' + esc(s.localName) + ' →</a>';
    return (
    '<section class="discovery-story" id="story-' + s.id + '" aria-labelledby="title-' + s.id + '">' +
    '<div class="discovery-story-heading"><p class="section-label">' + esc(s.borough) + ' · ' + esc(s.angle) + '</p>' +
    '<h2 id="title-' + s.id + '" tabindex="-1">' + esc(s.title) + '</h2></div>' +
    '<p class="discovery-reason">' + esc(s.reason) + '</p>' +
    '<div class="discovery-pair">' + photo(s.anchor, s.anchorName, s.anchorCaption, true, s.leadPhoto) +
    photo(s.local, s.localName, s.localCaption, false) + '</div>' +
    '<div class="discovery-next"><div><h3>Before you go</h3><p>' + esc(s.note) + '</p>' +
    '<p class="discovery-sources">Official information: ' + s.sources.map(([label, url]) => '<a href="' + esc(url) + '">' + esc(label) + '</a>').join(' · ') + '</p></div>' +
    '<div><h3>Continue exploring</h3><p>' + esc(s.routeNote) + '</p>' +
    '<div class="discovery-next-links"><a href="' + esc(outingUrl) + '">Open ' + esc(outing.title) + ' →</a>' +
    planLink +
    '<a href="boroughs.html#' + esc(s.history) + '">Read the borough history →</a></div></div></div></section>'
    );
}).join("\n        ");
const template = read("scripts/discovery-stories.template.html");
const output = template.replace("<!-- TABS -->", tabs).replace("<!-- STORIES -->", panels);
const target = path.join(root, "beyond-the-landmark.html");
if (process.argv.includes("--check")) {
    if (read("beyond-the-landmark.html") !== output) { console.error("Run node scripts/build-discovery-stories.cjs"); process.exitCode = 1; }
} else fs.writeFileSync(target, output);
