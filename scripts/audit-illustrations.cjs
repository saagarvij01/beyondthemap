// Review queue for labeled illustrations. Recommendations are not photo licenses.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const ctx = vm.createContext({window:{}});
for (const file of ["place-images.js", "places.js"]) {
    vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), ctx);
}
const subjects = {
    "chelsea-flea":"Dated view of the market stalls, not the High Line",
    "lindustrie-pizzeria":"Williamsburg storefront, not a skyline",
    "xian-famous-foods":"Flushing branch exterior or clearly identified dish",
    "enoteca-maria":"Hyatt Street restaurant exterior, not the ferry terminal",
    "ludlow-hotel":"Hotel entrance on Ludlow Street, not the Tenement Museum",
    "ace-hotel-brooklyn":"Hotel entrance on Schermerhorn Street, not an intersection",
    "rockaway-hotel":"Hotel exterior, not the boardwalk",
    "hilton-garden-inn-staten-island":"South Avenue hotel exterior, not the highway",
    "mamouns-falafel":"Greenwich Village branch storefront, not Washington Square Park",
    "lilia":"Union Avenue restaurant exterior, not the neighborhood skyline",
    "cafe-mogador-williamsburg":"Wythe Avenue restaurant exterior",
    "pugsley-pizza":"East 191st Street storefront, not Arthur Avenue Retail Market",
    "city-island-lobster-house":"Bridge Street restaurant exterior, not a distant island view",
    "ralphs-famous-ices":"Exact Staten Island branch storefront; confirm the branch first",
    "greenwich-hotel":"Greenwich Hotel entrance at its own address",
    "archer-hotel-new-york":"Midtown hotel entrance, not Bryant Park",
    "1-hotel-central-park":"Hotel entrance, not Bow Bridge",
    "new-york-edition":"Clock tower exterior, not a neighboring building",
    "the-evelyn-hotel":"Evelyn Hotel exterior, not Madison Square Park Tower",
    "hoxton-williamsburg":"97 Wythe Avenue exterior, not a view from the hotel",
    "ravel-hotel":"Queens Plaza South hotel exterior, not a neighborhood view",
    "hyatt-place-long-island-city":"Jackson Avenue hotel exterior, not a general neighborhood view",
    "hyatt-place-flushing":"39th Avenue hotel exterior, not Queens Crossing",
    "ovelias":"30th Avenue restaurant exterior",
    "high-rock-park":"Current trail entrance or park landscape; archival school photos are not current views",
    "greenbelt-nature-center":"Nature center building at its own site, not a generic Greenbelt trail"
};
const rows = [["ID", "Place", "Existing fallback rationale", "Useful subject", "Decision", "Operator reference"]];
for (const p of ctx.window.NYC_PLACES.filter(p => p.status !== "closed" && !ctx.window.NYC_VERIFIED_PLACE_IMAGES[p.id])) {
    if (!subjects[p.id]) throw new Error("Missing illustration review: " + p.id);
    rows.push([p.id, p.name, ctx.window.NYC_PLACE_PHOTO_FALLBACKS[p.id], subjects[p.id],
        "Keep labeled illustration until location and reuse rights are verified", p.website]);
}
const quote = value => '"' + String(value ?? "").replaceAll('"', '""') + '"';
fs.writeFileSync(path.join(root, "docs/audit/illustration-review.csv"), rows.map(r => r.map(quote).join(",")).join("\n") + "\n");
console.log("Reviewed " + (rows.length - 1) + " active illustration records.");
