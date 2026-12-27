// Usage: node scripts/audit-geography.cjs /path/to/boroughs.geojson [geocodes.json]
// Boundary source: NYC DCP Borough Boundaries, clipped to shoreline (EPSG:4326).
// A point outside the shoreline can be a legitimate bridge or waterfront site.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
if (!process.argv[2]) throw new Error("Supply the NYC DCP borough GeoJSON path.");
const ctx = vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(root, "places.js"), "utf8"), ctx);
const features = JSON.parse(fs.readFileSync(process.argv[2], "utf8")).features;
const geocodes = process.argv[3] ? new Map(JSON.parse(fs.readFileSync(process.argv[3], "utf8")).map(x => [x.id, x])) : new Map();
function inRing(x, y, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}
function contains(feature, x, y) {
    const g = feature.geometry;
    const polygons = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
    return polygons.some(p => inRing(x, y, p[0]) && !p.slice(1).some(h => inRing(x, y, h)));
}
function distance(a, b) {
    return Math.round(Math.hypot((a[1] - b[1]) * 111320, (a[0] - b[0]) * 84500));
}
const rows = [["ID", "Declared borough", "Shoreline polygon", "Latitude", "Longitude",
    "Geocoder query", "Geocoder first result (unverified)", "Distance to first result (approx m)", "Review"]];
for (const p of ctx.window.NYC_PLACES.filter(p => p.status !== "closed")) {
    const matches = features.filter(f => contains(f, p.lng, p.lat)).map(f => f.properties.BoroName);
    const lookup = geocodes.get(p.id);
    const g = lookup?.results?.[0];
    const expected = p.borough.replace("The Bronx", "Bronx");
    const flag = !matches.length ? "Water or outside shoreline; inspect" :
        matches.includes(expected) ? "Within declared borough; entrance unverified" : "Borough mismatch; inspect";
    rows.push([p.id, p.borough, matches.join(" | ") || "Water/outside", p.lat, p.lng,
        lookup?.query || "", g?.label || "", g ? distance([p.lng, p.lat], g.coordinates) : "", flag]);
}
const quote = v => '"' + String(v ?? "").replaceAll('"', '""') + '"';
fs.writeFileSync(path.join(root, "docs/audit/geography-review.csv"), rows.map(r => r.map(quote).join(",")).join("\n") + "\n");
console.log("Wrote " + (rows.length - 1) + " active coordinate checks.");
