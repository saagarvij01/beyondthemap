// Uses the same index and ranking as the search page. Run with Node.js.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({window:{}});
for (const file of ['places.js','walks.js','outing-collection.js','search-events.js','search-core.js']) {
    vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'), ctx, {filename:file});
}
const w = ctx.window;
const records = w.BTMSearch.buildRecords(w.NYC_PLACES,w.NYC_ALL_WALKS,w.BTMSearchEvents,w.NYC_WALK_URL,'2026-12-24');
// Query and expected first result (or a result in the first five for broad searches).
const cases = [
 ['MoMA','Museum of Modern Art'],['Museum of Modern Art','Museum of Modern Art'],['MoMA PS1','MoMA PS1'],
 ['Central Park','Central Park'],['central prk','Central Park'],['Statue of Liberty','Statue of Liberty'],
 ['Statue of Libery','Statue of Liberty'],['Times Square','Times Square'],['Times Squre','Times Square'],
 ['Staten Island Ferry','Staten Island Ferry Terminal'],['Brooklyn Bridge','Brooklyn Bridge'],
 ['Brooklyn Brigde','Brooklyn Bridge'],['NYBG','New York Botanical Garden'],
 ['AMNH','American Museum of Natural History'],['Met','The Metropolitan Museum of Art'],
 ['Queens Museum','Queens Museum'],['Brooklyn Museum','Brooklyn Museum'],['Tenement Museum','Tenement Museum'],
 ['Whitney','Whitney Museum of American Art'],['Guggenheim','Solomon R. Guggenheim Museum'],
 ['DUMBO','DUMBO',5],['Manhattan','Manhattan',5],['Brooklyn','Brooklyn',5],['Queens','Queens',5],
 ['The Bronx','The Bronx',5],['Staten Island','Staten Island',5],['Midtown','Midtown',5],
 ['Flushing','Flushing',5],['Harlem','Harlem',5],['Astoria','Astoria',5],['Chelsea','Chelsea',5],
 ['Belmont','Belmont',5],['Bushwick','Bushwick',5],['pizza','Di Fara Pizza',10],
 ['pizzeria',"Joe's Pizza / Carmine Street",10],['soup dumplings','Nan Xiang Xiao Long Bao',10],
 ['Pugsley Pizza','Pugsley Pizza'],['Prince Street Pizza','Prince Street Pizza'],
 ['New York Aquarium','New York Aquarium'],['Prospect Park','Prospect Park'],
 ['Bryant Park','Bryant Park'],['The High Line','The High Line'],['Domino Park','Domino Park'],
 ['Astoria Park','Astoria Park'],['Fort Greene Park','Fort Greene Park'],['Gantry Plaza','Gantry Plaza State Park'],
 ['Louis Armstrong','Louis Armstrong House Museum'],['Bronx Museum','Bronx Museum of the Arts'],
 ['City Island','City Island Bridge',10],['Museum of the Moving Image','Museum of the Moving Image'],
 ['free attractions','Central Park',15],['family','Central Park',30],['indoor','Arthur Avenue Retail Market',35],
 ['family activities','Central Park',30],['Queens Night Market','Queens Night Market'],
 ['Holiday Train Show','Holiday Train Show'],['Frieze New York','Frieze New York'],
 ['Bridge to the waterfront','Bridge to the waterfront'],['Museum Mile','A garden walk on Museum Mile'],
 ['Long Island City art','Long Island City art to the water'],['Garden and Arthur Avenue','Garden and Arthur Avenue'],
 ['Harbor to gardens','Harbor to gardens'],['Flushing culture','Flushing’s hall and food courts',10],
 ['NOTAREALPLACEzzzz',null],['qzxv 98765',null],['unrelatedxyz',null],['',null]
];
let failed = 0;
for (const [query, expected, limit = 1] of cases) {
    const hits = w.BTMSearch.find(query,records);
    const ok = expected ? hits.slice(0,limit).some(r => r.name === expected) : hits.length === 0;
    if (!ok) { failed++; console.error(JSON.stringify({query,expected,top:hits.slice(0,5).map(r=>r.name)})); }
}
console.log(`${cases.length} search queries; ${failed} failed.`);
if (failed) process.exitCode = 1;
