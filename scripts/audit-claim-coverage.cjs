// Triage every description for review. A match is a prompt, not verification.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const ctx = vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(root, "places.js"), "utf8"), ctx);
const rules = [
    ["History or architecture", /historic|built|century|\b(?:17|18|19|20)\d\d\b|style|former|landmark|architect|preserv/i],
    ["Location or access", /street|avenue|ferry|station|entrance|near|between|waterfront|park|island|borough/i],
    ["Operations or cost", /admission|ticket|free|season|hours|reserv|open|closed|menu|service/i],
    ["Venue or cultural description", /museum|garden|restaurant|hotel|market|art|food|culture|shop/i]
];
const rows = [["ID", "Listing status", "Description", "Claim types to check (text screening)",
    "Dated claim checks", "Specific checked statements", "Listing reference", "Remaining work"]];
for (const p of ctx.window.NYC_PLACES) {
    const checks = (p.research || []).filter(r => r.reviewedAt);
    const types = rules.filter(([, pattern]) => pattern.test(p.description)).map(([name]) => name);
    rows.push([p.id, p.status || "listed", p.description, types.join("; ") || "General factual description",
        checks.length, checks.map(r => r.claim + " | " + r.url + " | " + r.reviewedAt).join("; "),
        p.website, "Check other claims, address, access and changing visitor details separately."]);
}
const quote = value => '"' + String(value ?? "").replaceAll('"', '""') + '"';
fs.writeFileSync(path.join(root, "docs/audit/description-claim-review.csv"), rows.map(r => r.map(quote).join(",")).join("\n") + "\n");
console.log("Screened " + (rows.length - 1) + " descriptions.");
