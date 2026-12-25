// Keep the first collection card available before the browser loads the data.
// Run after editing signature outings or photo credits; --check detects drift.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const context = vm.createContext({window: {}});
for (const file of ["place-images.js", "photo-credits.js", "places.js", "walks.js", "outing-collection.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, {filename: file});
}
const data = context.window;
const walk = data.NYC_WALKS.find(item => item.signature);
const place = data.NYC_PLACES.find(item => item.id === (walk.coverId || walk.steps[0].id));
const image = data.NYC_VERIFIED_PLACE_IMAGES[place.id];
const credit = data.NYC_PHOTO_CREDITS[place.id];
if (!image || !credit) throw Error("The first signature outing needs a credited photo.");
const esc = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const fraction = Math.min(1, image.width / image.height / 1.6);
const vw = n => Number((n * fraction).toFixed(3)) + "vw";
const sizes = `(max-width: 600px) ${vw(100)}, (max-width: 900px) ${vw(50)}, ${vw(33)}`;
const cost = walk.costNote || "Return travel: " + walk.returnTravel + ".";
const block = `<!-- signature-feature:start -->
        <section class="collection-section" id="signature-outings" aria-labelledby="signature-title">
            <h2 class="section-heading" id="signature-title">Signature outings</h2>
            <p>Five starting points, one for each borough.</p>
            <div class="collection-grid">
                <article class="walk-card collection-card">
                    <figure class="place-photo-figure collection-card-photo">
                        <img class="place-image--contain" src="${esc(image.url)}" srcset="${esc(image.small)} ${image.smallWidth}w, ${esc(image.url)} ${image.width}w"
                            sizes="${sizes}" alt="${esc(image.title)}" width="800" height="450" loading="eager" fetchpriority="high" decoding="async">
                        <figcaption class="place-photo-caption"><a href="${esc(image.source)}">Photo: ${esc(credit.credit)}</a> · <a href="${esc(credit.licenseUrl)}">${esc(credit.license)}</a></figcaption>
                    </figure>
                    <div class="collection-card-body">
                        <p class="walk-meta">${esc(walk.borough)} · Signature</p>
                        <h3>${esc(walk.title)}</h3>
                        <p class="collection-card-summary">${esc(walk.summary)}</p>
                        <p class="walk-duration">${esc(walk.duration)} · ${walk.steps.length} stops</p>
                        <p class="walk-mode">${esc(walk.routeLabel)}</p>
                        <p class="collection-card-cost">${esc(cost)}</p>
                        <div class="walk-actions">
                            <a href="${esc(data.NYC_WALK_URL(walk.id))}" aria-label="See stops and directions for ${esc(walk.title)}">See stops and directions →</a>
                            <a href="planner.html?walk=${esc(walk.id)}" aria-label="Build ${esc(walk.title)} into a trip">Build into a trip →</a>
                        </div>
                    </div>
                </article>
            </div>
        </section>
        <!-- signature-feature:end -->`;
const file = path.join(root, "walks.html");
const html = fs.readFileSync(file, "utf8");
const marker = /<!-- signature-feature:start -->[\s\S]*?<!-- signature-feature:end -->/;
if (!marker.test(html)) throw Error("Missing signature feature markers in walks.html");
const updated = html.replace(marker, block);
if (process.argv.includes("--check")) {
    if (html !== updated) { console.error("Run node scripts/build-outing-feature.cjs"); process.exitCode = 1; }
} else fs.writeFileSync(file, updated);
