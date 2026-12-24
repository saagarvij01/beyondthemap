// Regenerate after adding or moving a public page or collection outing.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root,f),'utf8');
const urls = new Set();
for (const file of fs.readdirSync(root).filter(f => f.endsWith('.html') && !['404.html','history.html','saved.html','outing.html'].includes(f))) {
    const canonical = read(file).match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
    if (canonical && canonical[1].startsWith('https://beyondthemap.pages.dev/')) urls.add(canonical[1]);
}
const context = vm.createContext({window:{}});
for (const file of ['places.js','walks.js','outing-collection.js']) vm.runInContext(read(file),context);
for (const walk of context.window.NYC_ALL_WALKS.filter(w => w.collection)) urls.add('https://beyondthemap.pages.dev/outing?walk='+encodeURIComponent(walk.id));
const escape = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
fs.writeFileSync(path.join(root,'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].sort().map(u=>'  <url><loc>'+escape(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
