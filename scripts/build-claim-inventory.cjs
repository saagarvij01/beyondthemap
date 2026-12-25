// Inventory only: links are candidates until a reviewer checks the exact claim.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const ctx = vm.createContext({window:{}, URL, URLSearchParams, console, Intl, Date, Set, Map});
for (const file of ["place-images.js","places.js","walks.js","outing-collection.js"]) {
    vm.runInContext(read(file), ctx, {filename:file});
}
const rows = [["Record","Field","Text to review","Candidate source","Status"]];
const add = (record, field, value, source = "", status = "Needs claim review") => {
    if (typeof value === "string" && value.trim()) rows.push([record,field,value,source,status]);
};
for (const p of ctx.window.NYC_PLACES) {
    for (const field of ["description","address","entrance","visitTip","bookingNote","schedule","dish","status"]) {
        add("place:"+p.id, field, p[field], field === "dish" ? p.menuUrl : p.website);
    }
    for (const r of p.research || []) add("place:"+p.id, "research", r.claim, r.url, "Existing citation; recheck support");
}
for (const w of ctx.window.NYC_ALL_WALKS) {
    const sources = (w.sources || []).map(s => s[1]).join(" | ");
    for (const field of ["summary","start","durationScope","returnPlan","returnTravel"]) {
        add("outing:"+w.id, field, w[field], sources);
    }
    if (w.timing) add("outing:"+w.id, "estimated minutes", String(w.timing.minMinutes)+"–"+w.timing.maxMinutes, "", "Planning estimate; check assumptions");
    for (const [i, step] of (w.steps || []).entries()) {
        add("outing:"+w.id, "stop "+(i+1), step.tip, sources);
        add("outing:"+w.id, "leg "+(i+1), step.leg?.instruction, step.leg?.url || sources);
        add("outing:"+w.id, "leg time "+(i+1), step.leg?.time, step.leg?.url || sources, "Planning estimate or live check");
    }
}
// Static paragraphs are review units, not proof of individual claims.
const plain = html => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g,"&")
    .replace(/&rsquo;|&#39;/g,"’").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
for (const file of fs.readdirSync(root).filter(f => f.endsWith(".html")).sort()) {
    const main = read(file).match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || "";
    let i = 0;
    for (const match of main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
        const value = plain(match[1]);
        const links = [...match[1].matchAll(/href="(https?:\/\/[^"]+)"/g)].map(m=>m[1]).join(" | ");
        if (value) add("page:"+file, "paragraph "+(++i), value, links, "Screen for claims; verify each separately");
    }
}
const quote = v => '"'+String(v ?? "").replaceAll('"','""')+'"';
fs.writeFileSync(path.join(root,"docs/audit/claim-review-inventory.csv"), rows.map(r=>r.map(quote).join(",")).join("\n")+"\n");
console.log("Wrote "+(rows.length-1)+" structured review items");
