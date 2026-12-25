// Rebuild a review worksheet from the same data used by the visitor pages.
// Straight-line distances flag legs for review; they are not walking routes.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const context = vm.createContext({window: {}});
for (const file of ["places.js", "walks.js", "outing-collection.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, {filename:file});
}
const {NYC_PLACES: places, NYC_ALL_WALKS: walks} = context.window;
const byId = new Map(places.map(place => [place.id, place]));
function distance(a, b) {
    const r = Math.PI / 180;
    return 6371 * 2 * Math.asin(Math.sqrt(
        Math.sin((b.lat - a.lat) * r / 2) ** 2 +
        Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2
    ));
}
const rows = [["Outing", "Borough", "Start", "Finish", "Estimate", "Scope", "Stops",
    "Long legs to review (straight line)", "Source links", "Follow-up"]];
for (const walk of walks) {
    const stops = walk.steps.map(step => byId.get(step.id));
    const flags = [];
    for (let i = 1; i < stops.length; i++) {
        const km = distance(stops[i - 1], stops[i]);
        if (km >= 1.5) flags.push(`${stops[i - 1].name} → ${stops[i].name}: ${km.toFixed(1)} km (${walk.steps[i].leg.mode})`);
    }
    rows.push([walk.id, walk.borough, walk.start, walk.finish || stops.at(-1).name,
        walk.duration, walk.durationScope, stops.map(p => p.name).join(" | "),
        flags.join(" | "), walk.sources.map(([label, url]) => label + ": " + url).join(" | "),
        "Check current entrance, service, admission and the actual street route before visiting."]);
}
const quote = value => '"' + String(value).replaceAll('"', '""') + '"';
fs.writeFileSync(path.join(root, "docs/audit/outing-route-review.csv"),
    rows.map(row => row.map(quote).join(",")).join("\n") + "\n");
console.log("Wrote " + walks.length + " outing review rows.");
