// Counts are overlapping discovery signals, not verified historical claims.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const ctx = vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(root, "places.js"), "utf8"), ctx);
const places = ctx.window.NYC_PLACES.filter(p => p.status !== "closed");
const boroughs = ["Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island"];
const signals = {
    History: p => p.interests.includes("history"),
    Architecture: p => p.interests.includes("architecture"),
    Museums: p => p.category === "museums",
    Parks: p => p.category === "parks",
    "Cultural interests": p => p.interests.includes("culture"),
    "Business listings": p => ["eat", "stay"].includes(p.type) || ["shopping", "markets"].includes(p.category),
    Food: p => p.category === "food",
    Shopping: p => ["shopping", "markets"].includes(p.category),
    "Community interests": p => p.interests.includes("culture") && p.type === "visit",
    "Free admission flag": p => p.freeAdmission === true
};
const rows = [["Borough", "Active listings", ...Object.keys(signals)]];
for (const borough of boroughs) {
    const local = places.filter(p => p.borough === borough);
    rows.push([borough, local.length, ...Object.values(signals).map(test => local.filter(test).length)]);
}
const quote = value => '"' + String(value).replaceAll('"', '""') + '"';
fs.writeFileSync(path.join(root, "docs/audit/borough-coverage.csv"), rows.map(r => r.map(quote).join(",")).join("\n") + "\n");
console.log("Wrote borough coverage for " + places.length + " active listings.");
