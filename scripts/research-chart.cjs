// Generate a local SVG from approved aggregate counts. No data is collected.
const fs = require("node:fs");
const [input, output] = process.argv.slice(2);
if (!input || !output) { console.error("Usage: node scripts/research-chart.cjs counts.csv chart.svg"); process.exit(1); }
const lines = fs.readFileSync(input,"utf8").trim().split(/\r?\n/);
if (lines.shift()?.trim() !== "option,count" || !lines.length) throw Error("Expected option,count and at least one actual count.");
const rows = lines.map(line => {
    // Simple CSV: use labels without commas or quotes.
    const m = /^([^,"\r\n]+),(\d+)$/.exec(line.trim());
    if (!m || !Number.isSafeInteger(Number(m[2]))) throw Error("Use plain labels and nonnegative integer counts.");
    return [m[1].trim(),Number(m[2])];
});
if (rows.length > 30 || rows.some(r=>!r[0] || r[0].length > 65)) throw Error("Use up to 30 short labels.");
const max = Math.max(1,...rows.map(r=>r[1]));
const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const height = 70 + rows.length*42;
const content = rows.map(([label,count],i) => {
    const y = 60+i*42;
    return '<text x="12" y="'+(y+15)+'" font-size="14">'+esc(label)+'</text><rect x="450" y="'+y+'" width="'+(count/max*220)+'" height="22" fill="#142454"/><text x="680" y="'+(y+15)+'" font-size="14">'+count+'</text>';
}).join("");
fs.writeFileSync(output,'<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc" viewBox="0 0 750 '+height+'"><title id="title">Aggregate responses</title><desc id="desc">'+esc(rows.map(r=>r.join(": ")).join("; "))+'</desc><rect width="100%" height="100%" fill="#fff"/><g fill="#0c1930" font-family="sans-serif"><text x="12" y="30" font-size="20">Aggregate responses</text>'+content+'</g></svg>\n');
