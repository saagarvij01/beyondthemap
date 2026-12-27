// Run with Node.js from the project root to refresh the audit inventory.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const context = vm.createContext({window: {}, URL, URLSearchParams, console, Intl, Date, Set, Map});
for (const file of ["place-images.js", "photo-credits.js", "places.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, {filename: file});
}
const {NYC_PLACES, NYC_VERIFIED_PLACE_IMAGES, NYC_PHOTO_CREDITS, NYC_PLACE_PHOTO_FALLBACKS} = context.window;
const csvCell = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
const rows = [[
    "ID", "Place", "Borough", "Category", "Listing status", "Listing reference",
    "Legacy listing date (not claim verification)", "Claim-specific source entries", "Dated claim checks",
    "Photo record", "Fallback reason", "Team follow-up"
]];
for (const place of [...NYC_PLACES].sort((a, b) => a.borough.localeCompare(b.borough) || a.name.localeCompare(b.name))) {
    const image = NYC_VERIFIED_PLACE_IMAGES[place.id];
    const researchCount = place.research?.length || 0;
    const followUp = [
        place.status === "closed" ? "Confirm whether this closed listing should remain; preserve a clear status label." : "Check current hours, operating status, admission and access with the operator before relying on them.",
        researchCount ? "The cited claims do not automatically cover other description or visitor claims." : "Map material description and visitor claims to claim-specific, preferably official sources.",
        image ? "Image metadata is recorded; this inventory does not prove that every image depicts the location." : "Review whether an authentic, accurately identified, reusable photo is available; otherwise retain the labeled illustration."
    ].join(" ");
    rows.push([
        place.id, place.name, place.borough, place.category, place.status || "listed", place.website,
        place.checkedAt || "Not recorded", researchCount, (place.research || []).filter(r => r.reviewedAt).length,
        image ? `Documented photo (${NYC_PHOTO_CREDITS[place.id]?.license || "license metadata recorded"})` : "Labeled illustration",
        image ? "" : NYC_PLACE_PHOTO_FALLBACKS[place.id] || "No verified reusable place photograph recorded.", followUp
    ]);
}
const output = rows.map(row => row.map(csvCell).join(",")).join("\n") + "\n";
fs.writeFileSync(path.join(root, "docs/audit/place-evidence-matrix.csv"), output);
console.log(`Wrote ${NYC_PLACES.length} place records to docs/audit/place-evidence-matrix.csv`);
