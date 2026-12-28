// Run with Node.js: node scripts/validate.cjs
// No network or third-party packages are needed.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {spawnSync} = require("node:child_process");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const files = fs.readdirSync(root);
const context = vm.createContext({window:{}, URL, URLSearchParams, console, Intl, Date, Set, Map});
for (const file of ["place-images.js", "photo-credits.js", "places.js", "walks.js", "outing-collection.js", "outing-query.js"]) {
    vm.runInContext(read(file), context, {filename:file});
}
const {NYC_PLACES:places, NYC_ALL_WALKS:walks, NYC_VERIFIED_PLACE_IMAGES:images,
    NYC_PHOTO_CREDITS:credits, NYC_OUTING_QUERY:query} = context.window;
const byId = new Map(places.map(p => [p.id, p]));
const tileLifecycle = spawnSync(process.execPath, [path.join(root, "scripts/test-map-tiles.cjs")], {encoding:"utf8"});
check(tileLifecycle.status === 0, "Map tile lifecycle failed: " + (tileLifecycle.stderr || tileLifecycle.error || ""));
const guideRendering = spawnSync(process.execPath, [path.join(root, "scripts/test-guide-layout.cjs")], {encoding:"utf8"});
check(guideRendering.status === 0, "Guide rendering failed: " + (guideRendering.stderr || guideRendering.error || ""));
for (const place of places) {
    for (const reference of place.research || []) {
        check(Boolean(reference.claim && reference.publisher && /^https:\/\//.test(reference.url || "")),
            "Incomplete claim citation: " + place.id);
        if (reference.reviewedAt) check(/^\d{4}-\d{2}-\d{2}$/.test(reference.reviewedAt),
            "Invalid claim review date: " + place.id);
    }
}
// Address points checked against NYC Planning; these are not entrance guarantees.
for (const [id, lat, lng] of [
    ["weeksville-heritage-center", 40.674092, -73.925595],
    ["alice-austen-house", 40.615145, -74.06303],
    ["noguchi-museum", 40.766809, -73.938091],
    ["bronx-documentary-center", 40.81802, -73.918673],
    ["deninos-staten-island", 40.630176, -74.140353],
    ["pugsley-pizza", 40.85877, -73.884832],
    ["cafe-mogador-williamsburg", 40.71973, -73.95995],
    ["lilia", 40.717549, -73.952465],
    ["1-hotel-brooklyn-bridge", 40.70228, -73.995519]
]) {
    const place = byId.get(id);
    check(place && Math.abs(place.lat - lat) < 0.0001 && Math.abs(place.lng - lng) < 0.0001,
        "Reviewed address point changed: " + id);
}
for (const id of ["weeksville-heritage-center", "alice-austen-house", "noguchi-museum", "bronx-documentary-center"]) {
    check(byId.get(id)?.research?.some(r => r.reviewedAt) && images[id]?.source && credits[id]?.changes,
        "Missing dated claim or photo attribution: " + id);
}
for (const [id, borough] of [["weeksville-heritage-center","brooklyn"], ["alice-austen-house","staten"],
    ["noguchi-museum","queens"], ["bronx-documentary-center","bronx"]]) {
    const guide = read("boroughs.html").split(`id="${borough}"`)[1]?.split("</article>")[0];
    check(guide?.includes(`map.html?place=${id}`), "Missing borough handoff: " + id);
}
for (const [walk, place] of [["prospect-culture","weeksville-heritage-center"],
    ["lic-art-waterfront","noguchi-museum"], ["bronx-concourse","bronx-documentary-center"]]) {
    check(walks.some(w => w.id === walk) && byId.has(place) &&
        read("walks-page.js").includes(`"${walk}": ["${place}"`), "Missing cultural outing handoff: " + walk);
}
for (const place of places) for (const reference of place.research || []) {
    check(Boolean(reference.category && reference.changeRate && reference.uncertainty),
        "Missing claim review context: " + place.id);
}
const activePlaceCount = places.filter(place => place.status !== "closed").length;
// First-visit decisions: exercise the shared data and handoffs without a browser.
const matching = filter => walks.filter(walk => query.matches(walk, filter));
check(matching({minutes:180}).length > 0 && matching({minutes:180}).every(w => w.timing.maxMinutes <= 180),
    "Three-hour results exceed their stated budget");
check(matching({cost:"free-space"}).every(w => w.costBand === "free-space") &&
    read("explore.html").includes("does not make a whole outing free"), "Budget cost caveat missing");
check(matching({borough:"Queens"}).every(w => w.borough === "Queens") &&
    matching({borough:"Queens"}).length > 0, "Borough discovery failed");
check(matching({interests:["indoors"]}).every(w => w.interests?.includes("indoors")) &&
    matching({interests:["indoors"]}).length > 0, "Indoor results must be tagged at route level");
for (const target of ["walks.html?time=3#day-picker", "explore.html#budget-experiences", "beyond-the-landmark.html"]) {
    check(read("index.html").includes(target), "Missing homepage discovery path: " + target);
}
const greenbelt = walks.find(w => w.id === "greenbelt-trails");
const trail = byId.get("greenbelt-trail-bridge"), center = byId.get("greenbelt-nature-center");
check(greenbelt && !greenbelt.steps.some(s => s.id === trail?.id) && greenbelt.routeType === "mixed",
    "Greenbelt must not route through an unverified bridge");
check(trail && center && trail.lat === center.lat && trail.lng === center.lng &&
    trail.description.includes("not the bridge"), "Greenbelt trail pin must identify its reference point");
check(images["high-rock-park"]?.representative && images["high-rock-park"]?.label.includes("1973"),
    "High Rock archival photo needs a visible date");
check(read("saved.html").includes("planner") && read("planner.js").includes("window.print()") &&
    read("planner.js").includes("sharedPlanUrl"), "Saved, share or print handoff missing");
check(read("places.html").includes(`id="places-total">${activePlaceCount}</span>`), "Places static total is out of date");
check(read("map.html").includes(`id="map-total">${activePlaceCount}</span>`), "Map static total is out of date");
const stories = JSON.parse(read('data/discovery-stories.json'));
for (const story of stories) {
    const pair = [byId.get(story.anchor), byId.get(story.local)];
    check(pair.every(p => p && p.status !== 'closed' && ['visit', 'eat'].includes(p.type)) &&
        pair[0].borough === pair[1].borough && pair.filter(p => p.type === 'eat').length <= 1 &&
        pair[0].id !== pair[1].id, 'Landmark pair cannot form a draft: ' + story.id);
    check(read('beyond-the-landmark.html').includes(`saved=${story.anchor},${story.local}&amp;from=landmark&amp;story=${story.id}`),
        'Missing landmark draft handoff: ' + story.id);
}
check(byId.size === places.length, "Duplicate place IDs");
check(new Set(walks.map(w => w.id)).size === walks.length, "Duplicate outing IDs");
const searchContext = vm.createContext({window:{}});
vm.runInContext(read('search-core.js'), searchContext);
const search = searchContext.window.BTMSearch;
for (const [term, id] of [
    ["MoMA","moma"], ["AMNH","natural-history-museum"], ["NYBG","new-york-botanical-garden"],
    ["Statue of Libery","statue-of-liberty"], ["Queens Musem","queens-museum"]
]) {
    const results = search.findPlaces(term, places);
    check(results[0]?.id === id, "Places search ranking failed: " + term + " → " + results[0]?.id);
    const global = search.find(term, places.map(search.placeRecord));
    check(global[0]?.place?.id === results[0]?.id, "Search and Places disagree: " + term);
}
check(search.findPlaces("LIC", places).some(p => p.neighborhood === "Long Island City"), "LIC expansion failed");
check(search.findPlaces("DUMBO", places).some(p => /dumbo/i.test(p.neighborhood)), "DUMBO search failed");
const freeDirectory = search.findPlaces("free museums", places);
const freeSearch = search.find("free museums", places.map(search.placeRecord));
check(freeDirectory.length > 0 && freeDirectory.map(p => p.id).join() === freeSearch.map(r => r.place.id).join(),
    "Free museum search and Places disagree");
const artPlaces = places.filter(p => p.status !== "closed" && search.matchesInterest(p, "art-culture"));
for (const id of ["metropolitan-museum","moma","queens-museum","high-line"]) {
    check(artPlaces.some(p => p.id === id), "Missing art and culture result: " + id);
}
for (const id of ["the-beekman","hotel-chelsea","high-rock-park","joes-pizza"]) {
    check(!artPlaces.some(p => p.id === id), "Unrelated art and culture result: " + id);
}
check(read("index.html").includes("places.html?interest=art-culture"), "Homepage art filter missing");
check(places.every(p => p.status === "closed" || p.description?.length >= 65), "Short visitor description");
check(places.every(p => !(p.research || []).some(r => r.claim === p.description)), "Research claim copied as visitor description");
for (const p of places) {
    if (p.visitorGuidance) {
        check(/^https:\/\//.test(p.visitorGuidance.url) &&
            p.research.some(r => r.url === p.visitorGuidance.url && r.reviewMethod),
            "Visitor guidance lacks claim evidence: " + p.id);
    }
}
check(search.score('MoMA', 'Museum of Modern Art') > 0, 'Search abbreviation failed');
check(search.score('Statue of Libery', 'Statue of Liberty') > 0, 'Search spelling correction failed');
check(search.score('Queens Museum', 'Queens Museum') > search.score('Queens Museum', 'Other museum', 'Queens'), 'Exact search ranking failed');
check(search.score('unrelatedxyz', 'Queens Museum') === 0, 'Search returned an unrelated result');
vm.runInContext(read('search-events.js'), searchContext);
for (const event of searchContext.window.BTMSearchEvents) {
    check(read('events.html').includes(`id="event-${event.id}"`) && read('events.html').includes(event.name), 'Broken event search target: '+event.name);
}
const sitemap = read('sitemap.xml');
check(read('robots.txt').includes('https://beyondthemap.pages.dev/sitemap.xml'), 'Sitemap missing from robots');
for (const walk of walks.filter(w => w.collection)) {
    check(sitemap.includes(`https://beyondthemap.pages.dev/outing?walk=${walk.id}</loc>`), 'Outing missing from sitemap: '+walk.id);
}
function savedHarness(raw, failRead = false, failWrite = false) {
    const listeners = {};
    const win = {addEventListener(type, fn) { (listeners[type] ||= []).push(fn); }, dispatchEvent(event) { (listeners[event.type] || []).forEach(fn => fn(event)); }};
    const storage = {getItem() { if (failRead) throw Error('blocked'); return raw; }, setItem(key, value) { if (failWrite) throw Error('blocked'); raw=value; }};
    const ctx = vm.createContext({window:win, localStorage:storage, document:{addEventListener(){},querySelectorAll(){return [];}}, Event:class {constructor(type){this.type=type;}}});
    vm.runInContext(read('saved-places.js'), ctx);
    return {api:win.BTMSaved, raw:()=>raw, storageEvent:value=>win.dispatchEvent({type:'storage',key:'beyondthemap.saved-places.v1',newValue:value})};
}
const savedTest = savedHarness('["times-square","times-square","unknown"]');
savedTest.api.prune(places);
check(savedTest.api.list().length === 1 && savedTest.api.has('times-square'), 'Saved deduplication or pruning failed');
savedTest.api.set('times-square', false); savedTest.api.set('queens-museum', true);
check(savedHarness(savedTest.raw()).api.has('queens-museum'), 'Saved persistence failed');
savedTest.storageEvent('["brooklyn-bridge"]');
check(savedTest.api.has('brooklyn-bridge') && !savedTest.api.has('queens-museum'), 'Cross-tab saved state failed');
check(savedHarness('{broken').api.list().length === 0, 'Malformed saved storage failed');
const blocked = savedHarness(null, true).api; blocked.set('times-square', true);
check(!blocked.available() && blocked.has('times-square'), 'Blocked storage fallback failed');
const writeBlocked = savedHarness(null, false, true).api; writeBlocked.set('times-square', true);
check(!writeBlocked.available() && writeBlocked.has('times-square'), 'Blocked storage write fallback failed');
const day = {borough:'Manhattan',stops:[byId.get('times-square')],meal:null};
check(!savedTest.api.canAdd(byId.get('moma'), day, 2, [day]), 'Saved stop should fit');
check(Boolean(savedTest.api.canAdd(byId.get('moma'), day, 1, [day])), 'Saved stop exceeded capacity');
check(Boolean(savedTest.api.canAdd(byId.get('queens-museum'), day, 3, [day])), 'Saved stop crossed boroughs');
check(Boolean(savedTest.api.canAdd(byId.get('times-square'), day, 3, [day])), 'Saved stop duplicated');
for (let i = 0; i < 100; i++) savedTest.api.set('times-square', i % 2 === 0);
check(!savedTest.api.has('times-square') && !savedHarness(savedTest.raw()).api.has('times-square'), 'Rapid saves did not persist');
const meal = places.find(p => p.type === 'eat' && p.borough === 'Manhattan');
if (meal) {
    const mealDay = {...day, meal};
    check(Boolean(savedTest.api.canAdd(byId.get('moma'), mealDay, 2, [mealDay])), 'Meal was not counted toward capacity');
    check(Boolean(savedTest.api.canAdd(meal, mealDay, 4, [mealDay])), 'Duplicate meal was accepted');
}
const mapSource = read("map.js");
const relatedStart = mapSource.indexOf("function straightLineDistanceKm");
const relatedEnd = mapSource.indexOf("function selectPlace", relatedStart);
check(relatedStart >= 0 && relatedEnd > relatedStart, "Map nearby-place helpers are missing");
if (relatedStart >= 0 && relatedEnd > relatedStart) {
    const mapContext = vm.createContext({mapPlaces:places.filter(place => place.status !== "closed")});
    vm.runInContext(mapSource.slice(relatedStart, relatedEnd), mapContext, {filename:"map.js nearby helpers"});
    const selected = byId.get("times-square");
    const nearby = vm.runInContext("getRelatedPlaces(selected)", vm.createContext({...mapContext, selected}));
    check(nearby.length <= 3, "Map shows more than three nearby places");
    check(!nearby.some(place => place.id === selected.id), "Map recommends the selected place");
    check(new Set(nearby.map(place => place.id)).size === nearby.length, "Map recommendations contain duplicates");
    check(nearby.every(place => place.status !== "closed" && place.borough === selected.borough &&
        place.neighborhood === selected.neighborhood && mapContext.straightLineDistanceKm(selected, place) <= 1.5),
        "Map recommends a closed or geographically unrelated place");
    check(nearby[0]?.id === "rockefeller-center", "Map does not prioritize a related Midtown place");
    const dining = vm.runInContext('getRelatedPlaces(selected, 2, p => p.type === "eat")', vm.createContext({...mapContext, selected}));
    check(dining.length <= 2 && dining.every(p => p.type === 'eat' && p.id !== selected.id && p.status !== 'closed' && p.neighborhood === selected.neighborhood),
        'Map dining suggestions contain an unrelated place');
}
for (const place of places) {
    check(Number.isFinite(place.lat) && Number.isFinite(place.lng) &&
        place.lat > 40 && place.lat < 42 && place.lng < -73 && place.lng > -75, "Invalid coordinates: " + place.id);
    check(Boolean(images[place.id] || context.window.NYC_PLACE_PHOTO_FALLBACKS[place.id]),
        "Missing photo or fallback explanation: " + place.id);
}
for (const [id, image] of Object.entries(images)) {
    check(byId.has(id), "Photo for unknown place: " + id);
    check(Boolean(credits[id]?.credit && credits[id]?.license && credits[id]?.licenseUrl && image.source && image.title),
        "Incomplete photo credit: " + id);
    for (const file of [image.url, image.small]) {
        check(Boolean(file && fs.existsSync(path.join(root, file))), "Missing photo: " + id + " " + file);
    }
}
for (const walk of walks) {
    check(walk.steps.length > 0 && new Set(walk.steps.map(s => s.id)).size === walk.steps.length, "Empty or repeated stops: " + walk.id);
    check(byId.has(walk.coverId || walk.steps[0]?.id), "Missing cover place: " + walk.id);
    for (const step of walk.steps) {
        check(byId.has(step.id), "Missing stop: " + walk.id + " / " + step.id);
        check(Boolean(step.leg?.mode && step.leg?.instruction && step.leg?.time), "Incomplete leg: " + walk.id + " / " + step.id);
        if (step.leg?.mode === "Trail") check(/^https:\/\/.*nycgovparks\.org\//.test(step.leg.url || ""),
            "Trail without official map: " + walk.id);
    }
    const t = walk.timing;
    check(Number.isFinite(t?.minMinutes) && t.minMinutes > 0 && t.maxMinutes >= t.minMinutes,
        "Invalid time: " + walk.id);
    check(Boolean(walk.returnPlan && walk.returnTravel && walk.durationScope), "Missing return or scope: " + walk.id);
    // Signature estimates round up to half hours; other routes sum exactly.
    const budget = (walk.timeBudget || []).map(s => {
        const m = /^(\d+)(?:–(\d+))? min$/.exec(s.time);
        return m ? [+m[1], +(m[2] || m[1])] : null;
    });
    check(budget.length > 0 && budget.every(Boolean), "Unrecognized budget: " + walk.id);
    if (budget.every(Boolean)) {
        const lo = budget.reduce((n, x) => n + x[0], 0), hi = budget.reduce((n, x) => n + x[1], 0);
        const expectedLo = walk.signature ? Math.ceil(lo / 30) * 30 : lo;
        const expectedHi = walk.signature ? Math.ceil(hi / 30) * 30 : hi;
        check(expectedLo === t.minMinutes && expectedHi === t.maxMinutes,
            "Budget mismatch: " + walk.id + " (" + lo + "–" + hi + " vs " + t.minMinutes + "–" + t.maxMinutes + ")");
    }
    check(query.matches(walk, {borough:walk.borough, minutes:t.maxMinutes}), "Exact time filter failed: " + walk.id);
    check(!query.matches(walk, {minutes:t.maxMinutes - 1}), "Time ceiling failed: " + walk.id);
}
let linkCount = 0;
const htmlFiles = files.filter(f => f.endsWith(".html"));
const htmlIds = new Map(htmlFiles.map(file => [file,
    new Set([...read(file).matchAll(/\sid=["']([^"']+)["']/g)].map(m => m[1]))]));
// These IDs are inserted by the route, collection and credit renderers.
const dynamicAnchors = new Set(["outing-stops", "outing-map", "outing-time-budget", "outing-return",
    "day-picker", "all-outings", "short-outings", "credits-manhattan", "credits-brooklyn",
    "credits-queens", "credits-the-bronx", "credits-staten-island"]);
const sourceMarkup = read("sources.html");
for (const id of ["source-search", "source-borough", "source-category", "source-kind", "source-rights", "source-count", "source-empty", "source-reset"]) {
    check(new RegExp(`\\bid=["']${id}["']`).test(sourceMarkup), "Sources filter or status element missing: " + id);
}
const evidenceMatrix = read("docs/audit/place-evidence-matrix.csv").trim().split(/\r?\n/);
check(evidenceMatrix.length === places.length + 1, "Evidence matrix does not include each place record");
check(sourceMarkup.includes("https://www.nyc.gov/content/planning/pages/resources/datasets/borough-boundaries"),
    "Sources page is missing the official borough boundary reference");
class TestElement {
    constructor(tagName = "div") { this.tagName = tagName.toUpperCase(); this.children = []; this.handlers = {}; this.value = ""; this.hidden = false; this._text = ""; this.dataset = {}; }
    append(...items) { this.children.push(...items.map(item => typeof item === "string" ? {textContent:item} : item)); }
    addEventListener(type, handler) { this.handlers[type] = handler; }
    dispatch(type) { this.handlers[type]?.({target:this}); }
    focus() { this.focused = true; }
    set textContent(value) { this._text = String(value); this.children = []; }
    get textContent() { return this._text + this.children.map(item => item.textContent || "").join(""); }
    querySelectorAll(selector) {
        const wanted = selector.toUpperCase(), results = [];
        const visit = parent => parent.children.forEach(child => {
            if (child.tagName === wanted) results.push(child);
            child.children && visit(child);
        });
        visit(this);
        return results;
    }
}
const sourceNodes = new Map();
const sourceElements = [];
const sourceDoc = {
    getElementById(id) { if (!id) return null; if (!sourceNodes.has(id)) { const node = new TestElement(); node.id = id; sourceNodes.set(id,node); } return sourceNodes.get(id); },
    createElement(tagName) { const node = new TestElement(tagName); sourceElements.push(node); return node; },
    createTextNode(text) { return {textContent:String(text),children:[]}; }
};
const sourceWindow = {...context.window, location:{hash:""}, addEventListener(){}};
const sourceContext = vm.createContext({window:sourceWindow, document:sourceDoc, URL, URLSearchParams, Set, Map, Intl, Date, console});
vm.runInContext(read("sources.js"), sourceContext, {filename:"sources.js"});
const sourceVisibleCount = () => sourceElements.filter(node => node.className === "source-entry" && !node.hidden).length;
const sourceCountText = () => sourceDoc.getElementById("source-count").textContent;
check(sourceVisibleCount() === places.length, "Sources page does not initially show every place");
const boroughSelect = sourceDoc.getElementById("source-borough");
boroughSelect.value = "Brooklyn"; boroughSelect.dispatch("change");
check(sourceVisibleCount() === places.filter(place => place.borough === "Brooklyn").length, "Sources borough filter returned the wrong count");
const categorySelect = sourceDoc.getElementById("source-category");
categorySelect.value = "markets"; categorySelect.dispatch("change");
check(sourceVisibleCount() === places.filter(place => place.borough === "Brooklyn" && place.category === "markets").length,
    "Combined Sources borough and category filters returned the wrong count");
boroughSelect.value = ""; categorySelect.value = "";
sourceDoc.getElementById("source-kind").value = "claims"; sourceDoc.getElementById("source-kind").dispatch("change");
check(sourceVisibleCount() === places.filter(place => place.research?.length).length, "Claim-specific source filter returned the wrong count");
sourceDoc.getElementById("source-topic").value = "history"; sourceDoc.getElementById("source-topic").dispatch("change");
check(sourceVisibleCount() === places.filter(place => place.research?.some(r => r.category === "history")).length,
    "Claim topic filter returned the wrong count");
sourceDoc.getElementById("source-topic").value = ""; sourceDoc.getElementById("source-topic").dispatch("change");
sourceDoc.getElementById("source-kind").value = "photo"; sourceDoc.getElementById("source-kind").dispatch("change");
check(sourceVisibleCount() === Object.keys(context.window.NYC_VERIFIED_PLACE_IMAGES).length, "Photo-rights filter returned the wrong count");
sourceDoc.getElementById("source-kind").value = "";
sourceDoc.getElementById("source-rights").value = "illustration"; sourceDoc.getElementById("source-rights").dispatch("change");
check(sourceVisibleCount() === places.length - Object.keys(context.window.NYC_VERIFIED_PLACE_IMAGES).length,
    "Photo fallback filter returned the wrong count");
sourceDoc.getElementById("source-search").value = "definitely-no-place-with-this-name";
sourceDoc.getElementById("source-search").dispatch("input");
check(sourceVisibleCount() === 0 && !sourceDoc.getElementById("source-empty").hidden, "Sources no-result message did not appear");
sourceDoc.getElementById("source-reset").dispatch("click");
check(sourceVisibleCount() === places.length && sourceDoc.getElementById("source-search").focused, "Sources clear action did not restore results and focus");
for (const file of htmlFiles) {
    const html = read(file);
    const ids = [...html.matchAll(/\sid=["']([^"']+)["']/g)].map(m => m[1]);
    check(ids.length === new Set(ids).size, "Duplicate HTML ID: " + file);
    for (const match of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) {
        const ref = match[1].replace(/&amp;/g, "&");
        if (/^(?:[a-z]+:|\/\/|#)/i.test(ref)) continue;
        const target = decodeURIComponent(ref.split(/[?#]/)[0]);
        if (!target) continue;
        linkCount++;
        check(fs.existsSync(target.startsWith("/") ? path.join(root, target.slice(1)) : path.resolve(root, path.dirname(file), target)), "Broken local reference: " + file + " → " + ref);
    }
    for (const match of html.matchAll(/<a\b[^>]*\shref=["']([^"']*#[^"']+)["']/gi)) {
        const ref = match[1].replace(/&amp;/g, "&");
        const url = new URL(ref, "https://local.test/" + file);
        if (url.origin !== "https://local.test") continue;
        const target = decodeURIComponent(url.pathname.slice(1));
        const anchor = decodeURIComponent(url.hash.slice(1));
        if (htmlIds.has(target)) check(htmlIds.get(target).has(anchor) || dynamicAnchors.has(anchor) ||
            (target === "sources.html" && byId.has(anchor)), "Broken anchor: " + file + " → " + ref);
    }
}
for (const file of files.filter(f => f.endsWith(".js"))) {
    try { new vm.Script(read(file), {filename:file}); }
    catch (e) { failures.push("JavaScript syntax: " + file + ": " + e.message); }
}
// Exercise the real planner in a minimal DOM. This checks data generation, not rendering.
const nodes = new Map();
const element = () => ({addEventListener(){}, setCustomValidity(){}, focus(){}, scrollIntoView(){},
    classList:{add(){},remove(){},toggle(){}}, append(){}, replaceChildren(){}, dataset:{}, style:{}});
const document = {getElementById(id) { if (!nodes.has(id)) nodes.set(id, element()); return nodes.get(id); },
    createElement:element};
const location = {search:"", href:"https://example.test/planner.html"};
const planner = vm.createContext({window:{...context.window, location, addEventListener(){}}, document, location,
    URL, URLSearchParams, Intl, Date, Set, Map, console});
vm.runInContext(read("trip-events.js"), planner, {filename:"trip-events.js"});
vm.runInContext(read("planner.js"), planner, {filename:"planner.js"});
let plansTested = 0;
for (const days of [1,2,3]) for (const borough of ["any","Manhattan","Brooklyn","Queens","The Bronx","Staten Island"])
for (const pace of ["easy","balanced","full"]) for (const budget of ["value","moderate","premium"])
for (const interests of [[],["art","history"],["food","outdoors"]]) {
    const form = new URLSearchParams({days, borough, pace, budget, boroughMode:"stay", tripStart:"2027-04-01"});
    interests.forEach(x => form.append("interest", x));
    planner.testForm = form;
    const trip = vm.runInContext("buildTrip(testForm)", planner);
    check(trip.plans.length === days, "Wrong day count: " + form);
    const used = new Set();
    for (const day of trip.plans) {
        const stops = [...day.stops, ...(day.meal ? [day.meal] : [])];
        check(stops.length <= ({easy:2,balanced:3,full:4})[pace], "Pace exceeded: " + form);
        for (const place of stops) {
            check(!used.has(place.id), "Duplicate generated stop: " + form + " / " + place.id);
            used.add(place.id);
            check(borough === "any" || place.borough === borough, "Wrong borough: " + form);
        }
    }
    plansTested++;
}
for (const walk of walks) {
    const entries = walk.steps.map(s => byId.get(s.id));
    const stops = walk.collection ? entries : entries.filter(p => p.type === "visit");
    const meal = walk.collection ? null : entries.find(p => p.type === "eat");
    planner.saved = {v:2, plans:[{borough:walk.borough, walkId:walk.id,
        stops:stops.map(p => p.id), meal:meal?.id, nextStopIndex:0}], stays:[]};
    const trip = vm.runInContext("readSharedTrip(saved)", planner);
    const day = trip.plans[0];
    check(!vm.runInContext("isWalkPlanEdited", planner)(day, walk), "Shared route changed: " + walk.id);
}
// Shared plans resolve IDs against local records, never arbitrary URLs or markup.
planner.saved = {v:2, plans:[{borough:"Manhattan", stops:["javascript:alert(1)",
    "<img src=x onerror=alert(1)>", "times-square", "times-square"], meal:"https://evil.example"}],
    stays:["https://evil.example"]};
const filteredShared = vm.runInContext("readSharedTrip(saved)", planner);
check(filteredShared.plans[0].stops.length === 1 && filteredShared.plans[0].stops[0].id === "times-square" &&
    !filteredShared.plans[0].meal && !filteredShared.stayOptions.length, "Shared plan accepted unrecognized IDs");
planner.saved = {v:2, plans:[{borough:'Manhattan',stops:['moma','moma','queens-museum','retired-place']},
    {borough:'Manhattan',stops:['moma','times-square']}]};
const cleanedShared = vm.runInContext('readSharedTrip(saved)', planner);
check(cleanedShared.plans.map(day => day.stops.map(p => p.id).join(',')).join('|') === 'moma|times-square' &&
    cleanedShared.summaryBase.includes('left out'), 'Shared plan did not explain omitted or duplicate stops');
for (const invalid of [{v:3,plans:[]},{v:2,plans:[{borough:"<script>",stops:[]}]},
    {v:2,plans:Array(15).fill({borough:"Queens",stops:[]})}]) {
    planner.saved = invalid;
    let rejected = false;
    try { vm.runInContext("readSharedTrip(saved)", planner); } catch { rejected = true; }
    check(rejected, "Invalid shared plan was accepted");
}
const event = {name:"Test event", start:"2027-04-02", end:"2027-04-02", selectedDate:"2027-04-02",
    borough:"Queens", anchorId:"queens-museum", source:"https://www.nybg.org/event/test", location:"Queens Museum"};
for (const [source, valid] of [[event.source,true], ["https://www.nybg.org.evil.example/event",false],
    ["javascript:alert(1)",false], ["https://www.nybg.org@evil.example/event",false]]) {
    planner.testEventQuery = new URLSearchParams({event:JSON.stringify({...event,source})}).toString();
    const parsed = vm.runInContext('readTripEvent(testEventQuery, "2027-01-01")', planner);
    check(Boolean(parsed) === valid, "Shared event source validation failed: " + source);
}
for (const pace of ["easy","balanced","full"]) {
    const form = new URLSearchParams({days:"3", borough:"Manhattan", pace, budget:"premium", boroughMode:"stay",
        tripStart:"2027-04-01", eventDate:"2027-04-02"});
    planner.testForm = form; planner.testEvent = event;
    const trip = vm.runInContext("buildTrip(testForm, testEvent)", planner);
    check(trip.plans[1].event?.name === event.name && trip.plans[1].borough === "Queens", "Event missing: " + pace);
    check(trip.plans[1].stops.length + Number(Boolean(trip.plans[1].meal)) + 1 <=
        ({easy:2,balanced:3,full:4})[pace], "Event exceeds pace: " + pace);
}
for (const saved of [null, {}, {v:2,plans:[]}, {v:2,plans:[{borough:"Unknown",stops:[]}]}]) {
    planner.saved = saved;
    let rejected = false;
    try { vm.runInContext("readSharedTrip(saved)", planner); } catch { rejected = true; }
    check(rejected, "Malformed shared plan accepted");
}
planner.saved = {v:1, plans:[{borough:"Queens",stops:["queens-museum"],nextStopIndex:99,date:123}]};
const legacy = vm.runInContext("readSharedTrip(saved)", planner).plans[0];
check(legacy.stops.length === 1 && legacy.nextStopIndex === 1 && legacy.date === null, "Legacy plan normalization failed");
planner.saved = {v:2, requestedStops:4, customDays:true, plans:[{borough:'Manhattan',
    stops:['moma','times-square'], meal:null, custom:true, nextStopIndex:1}]};
vm.runInContext('currentTrip = readSharedTrip(saved)', planner);
const roundTrip = vm.runInContext('readSharedTrip(planPayload())', planner);
check(roundTrip.customDays && roundTrip.requestedStops === 4 && roundTrip.plans[0].custom &&
    roundTrip.plans[0].stops.map(p => p.id).join(',') === 'moma,times-square' &&
    roundTrip.plans[0].nextStopIndex === 1, 'Custom shared plan round trip failed');
const searchAudit = spawnSync(process.execPath, [path.join(__dirname, 'search-audit.cjs')], {encoding:'utf8'});
check(searchAudit.status === 0, 'Search audit failed: ' + (searchAudit.stderr || searchAudit.error || ''));
if (searchAudit.stdout) process.stdout.write(searchAudit.stdout);
const featureCheck = spawnSync(process.execPath, [path.join(__dirname, 'build-outing-feature.cjs'), '--check'], {encoding:'utf8'});
check(featureCheck.status === 0, 'Static outing card is out of date: ' + (featureCheck.stderr || featureCheck.error || ''));
const storiesCheck = spawnSync(process.execPath, [path.join(__dirname, 'build-discovery-stories.cjs'), '--check'], {encoding:'utf8'});
check(storiesCheck.status === 0, 'Discovery stories are out of date: ' + (storiesCheck.stderr || storiesCheck.error || ''));
console.log("Checked " + files.filter(f => f.endsWith(".html")).length + " HTML pages, " + linkCount +
    " local references, " + places.length + " places, " + walks.length + " outings, " + plansTested + " planner combinations.");
if (failures.length) {
    console.error(failures.length + " failures:\n" + failures.join("\n"));
    process.exitCode = 1;
} else console.log("All checks passed.");
