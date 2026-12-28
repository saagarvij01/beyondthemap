// Browser regression: install playwright and its WebKit browser, then run:
//   npx playwright install webkit
//   node scripts/test-outing-navigation.cjs
// PLAYWRIGHT_MODULE may point to an existing playwright-core installation.
// SCREENSHOT_DIR optionally saves viewport screenshots outside the repository.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const {webkit} = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve(__dirname, "..");
const types = {".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".svg":"image/svg+xml",
    ".webp":"image/webp", ".jpg":"image/jpeg", ".png":"image/png", ".woff2":"font/woff2"};
const server = http.createServer((req, res) => {
    let name = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (name === "/") name = "/index.html";
    let file = path.resolve(root, "." + name);
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    if (!path.extname(file)) file += ".html";
    fs.readFile(file, (error, data) => {
        if (error) { res.writeHead(404).end(); return; }
        res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
        res.end(data);
    });
});
let passed = 0, failed = 0, clicks = 0, selections = 0;
async function test(name, fn) {
    try { await fn(); passed++; console.log("PASS", name); }
    catch (error) { failed++; console.error("FAIL", name, error.message); }
}
const click = async locator => { await locator.click(); clicks++; };
const select = async (locator, value) => { await locator.selectOption(value); selections++; };
const picker = page => page.locator(".outing-picker-form");
const browse = page => page.locator(".collection-filters");
const params = page => new URL(page.url()).searchParams;
async function expectedMatches(page) {
    return page.evaluate(() => {
        const data = new FormData(document.querySelector(".outing-picker-form"));
        return window.NYC_ALL_WALKS.filter(w => window.NYC_OUTING_QUERY.matches(w, {
            borough:data.get("borough"), minutes:Number(data.get("time")) * 60 || null,
            interests:data.getAll("interest"), cost:data.get("cost"), mode:data.get("mode")
        })).map(w => w.title);
    });
}
async function submitPicker(page) {
    await click(page.getByRole("button", {name:"Find matching outings"}));
    assert.deepEqual(await page.locator(".outing-match-card h4").allTextContents(), await expectedMatches(page));
}
async function run() {
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    const browser = await webkit.launch({headless:true});
    console.log("Browser:", browser.version());
    const context = await browser.newContext({viewport:{width:1366, height:768}, reducedMotion:"reduce"});
    // The site has external references; tests stay local and never load live map tiles.
    await context.route("**/*", route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(`${page.url()}: ${error.stack || error.message}`));
    const open = (suffix = "") => page.goto(base + "/walks.html" + suffix, {waitUntil:"load"});
    const field = (form, name) => form.locator(`select[name="${name}"]`);
    try {
        await test("short versions stay visible after filtering and following the jump", async () => {
            await open();
            await select(field(browse(page), "borough"), "Brooklyn");
            await click(page.getByRole("link", {name:"See short versions"}));
            assert.equal(new URL(page.url()).hash, "#short-outings");
            assert.equal(await page.locator("#short-outings .collection-card:visible").count(), 3);
            assert.equal(await page.locator("#short-outings").evaluate(el => el === document.activeElement), true);
        });
        await test("independent resets clear fields, results and only their own URL keys", async () => {
            await open("?ref=demo&time=3&borough=Staten+Island&cost=free-space&mode=trail&interest=food&interest=history&browse_borough=Queens#day-picker");
            await submitPicker(page);
            assert.match(await page.locator(".outing-picker-status").innerText(), /No outings match/);
            await click(page.getByRole("button", {name:"Clear choices"}));
            for (const name of ["time", "borough", "cost", "mode"]) assert.equal(await field(picker(page), name).inputValue(), "");
            assert.equal(await picker(page).locator("input:checked").count(), 0);
            assert.equal(await page.locator(".outing-match-card").count(), 0);
            assert.match(await page.locator(".outing-picker-status").innerText(), /Choose your preferences/);
            for (const name of ["time", "borough", "cost", "mode", "interest"]) assert.equal(params(page).has(name), false);
            assert.equal(params(page).get("browse_borough"), "Queens");
            assert.equal(params(page).get("ref"), "demo");
            await select(field(picker(page), "time"), "3");
            await submitPicker(page);
            await click(page.getByRole("button", {name:"Reset filters"}).first());
            assert.equal(await field(browse(page), "borough").inputValue(), "");
            assert.equal(params(page).has("browse_borough"), false);
            assert.equal(params(page).get("time"), "3");
            assert.equal(await field(picker(page), "time").inputValue(), "3");
            assert.match(await page.locator(".collection-count").innerText(), /23 unique outings/);
            await click(page.getByRole("button", {name:"Reset filters"}).first());
            await click(page.getByRole("button", {name:"Clear choices"}));
        });
        await test("every matcher option and interest produces the shared query results", async () => {
            await open();
            for (const name of ["time", "borough", "cost", "mode"]) {
                const input = field(picker(page), name);
                const values = await input.locator("option").evaluateAll(options => options.map(o => o.value));
                for (const value of values.filter(Boolean)) {
                    await click(page.getByRole("button", {name:"Clear choices"}));
                    await select(input, value);
                    await submitPicker(page);
                }
            }
            const interests = picker(page).locator('input[name="interest"]');
            for (let i = 0; i < await interests.count(); i++) {
                await click(page.getByRole("button", {name:"Clear choices"}));
                await click(interests.nth(i));
                await submitPicker(page);
            }
            await click(page.getByRole("button", {name:"Clear choices"}));
            await click(interests.nth(0)); await click(interests.nth(1));
            await submitPicker(page);
            assert.equal(params(page).getAll("interest").length, 2);
            await click(page.getByRole("button", {name:"Clear choices"}));
            await click(page.getByRole("button", {name:"Find matching outings"}));
            assert.match(await page.locator(".outing-picker-status").innerText(), /at least one preference/);
        });
        await test("filtered collection shows each outing once and short-version jump remains useful", async () => {
            await open();
            await select(field(browse(page), "borough"), "Queens");
            assert.equal(await page.locator("#signature-outings").isVisible(), false);
            const titles = await page.locator("#all-outings .collection-card h3, #short-outings .collection-card h3").allTextContents();
            assert.equal(new Set(titles).size, titles.length);
            assert.equal(titles.filter(t => t === "Unisphere and Queens Museum").length, 1);
            const matching = await page.evaluate(() => window.NYC_ALL_WALKS.filter(w =>
                window.NYC_OUTING_QUERY.matches(w, {borough:"Queens"})).length);
            assert.match(await page.locator(".collection-count").innerText(), new RegExp(`^${matching} unique outings match`));
            await click(page.getByRole("link", {name:/See 1 matching short version/}));
            assert.equal(new URL(page.url()).hash, "#short-outings");
            await page.waitForFunction(() => document.activeElement?.id === "short-outings");
            await click(page.locator("#short-outings .collection-card").getByRole("link", {name:/See stops and directions/}));
            await page.waitForFunction(() => document.querySelector("h1")?.textContent.includes("Unisphere and Queens Museum"));
            await page.goBack();
            assert.equal(await field(browse(page), "borough").inputValue(), "Queens");
            await click(page.getByRole("button", {name:"Reset filters"}).first());
            const allTitles = await page.locator(".collection-card:visible h3").allTextContents();
            assert.equal(allTitles.length, 23);
            assert.equal(new Set(allTitles).size, 23);
        });
        await test("short jumps reach visible content for three, one and zero matches", async () => {
            for (const [name, value, matching] of [["duration", "180", 3], ["borough", "Queens", 1], ["borough", "Brooklyn", 0]]) {
                await open("?ref=team");
                await select(field(browse(page), name), value);
                const titles = await page.locator(".collection-card:visible h3").allTextContents();
                assert.equal(new Set(titles).size, titles.length, "duplicate cards");
                const duplicates = await page.locator("[id]").evaluateAll(nodes => {
                    const ids = nodes.map(node => node.id);
                    return ids.filter((id, i) => ids.indexOf(id) !== i);
                });
                assert.deepEqual(duplicates, [], "duplicate IDs");
                const jump = page.getByRole("link", {name:"See short versions"});
                await jump.focus();
                await page.keyboard.press("Enter");
                await page.waitForFunction(() => document.activeElement?.id === "short-outings");
                assert.equal(new URL(page.url()).hash, "#short-outings");
                assert.equal(params(page).get("browse_" + name), value);
                assert.equal(await page.locator("#short-outings .collection-card:visible").count(), matching || 3);
                const note = await page.locator("#short-outings > p").innerText();
                assert.match(note, matching ? new RegExp(`${matching} of 3 short versions match`) : /No short versions match/);
                const target = await page.locator("#short-outings").evaluate(el => ({
                    visible:el.getBoundingClientRect().height > 0, top:el.getBoundingClientRect().top
                }));
                assert.ok(target.visible && target.top >= 0 && target.top < 768, JSON.stringify(target));
                if (matching) {
                    const link = page.getByRole("link", {name:new RegExp(`See ${matching} matching short version`)});
                    await link.focus(); await page.keyboard.press("Enter");
                    await page.waitForFunction(() => document.activeElement?.id === "short-outings");
                }
            }
        });
        await test("short fragments survive reset, reload and history without orphan targets", async () => {
            await open("?ref=team&time=3#day-picker");
            await select(field(browse(page), "duration"), "180");
            await click(page.getByRole("link", {name:/See 3 matching short versions/}));
            assert.equal(new URL(page.url()).hash, "#short-outings");
            await page.getByRole("button", {name:"Reset filters"}).first().focus();
            await page.keyboard.press("Enter");
            assert.equal(await page.getByRole("button", {name:"Reset filters"}).first()
                .evaluate(el => el === document.activeElement), true);
            assert.equal(params(page).get("ref"), "team");
            assert.equal(params(page).get("time"), "3");
            assert.equal(params(page).has("browse_duration"), false);
            assert.equal(new URL(page.url()).hash, "#short-outings");
            assert.equal(await page.locator("#short-outings .collection-card:visible").count(), 3);
            await page.reload();
            assert.equal(await page.locator("#short-outings").isVisible(), true);
            await page.goBack();
            await page.waitForFunction(() => document.querySelector('.collection-filters select[name="duration"]').value === "180");
            await page.goForward();
            await page.waitForFunction(() => document.querySelector('.collection-filters select[name="duration"]').value === "");
            assert.equal(await page.locator("#short-outings").isVisible(), true);
            await open("?ref=team&browse_duration=180#browse-short-versions");
            await page.waitForFunction(() => location.hash === "#short-outings");
            await page.waitForFunction(() => document.activeElement?.id === "short-outings");
            assert.equal(params(page).get("ref"), "team");
            assert.equal(await page.locator("#short-outings .collection-card:visible").count(), 3);
            await page.reload();
            assert.equal(new URL(page.url()).hash, "#short-outings");
        });
        await test("matcher distinguishes submitted results from pending edits and preserves independent filters", async () => {
            await open("?browse_borough=Queens");
            await select(field(picker(page), "time"), "3");
            await submitPicker(page);
            const original = await page.locator(".outing-match-card h4").allTextContents();
            assert.equal(original.length, 11);
            await select(field(picker(page), "time"), "4.5");
            assert.match(await page.locator(".outing-picker-status").innerText(), /Preferences changed/);
            assert.match(await page.locator(".outing-picker-submitted").innerText(), /3 hours/);
            assert.equal(params(page).get("time"), "3");
            assert.deepEqual(await page.locator(".outing-match-card h4").allTextContents(), original);
            await click(page.getByRole("link", {name:"See short versions"}));
            await page.waitForFunction(() => location.hash === "#short-outings");
            assert.equal(await field(picker(page), "time").inputValue(), "4.5");
            assert.match(await page.locator(".outing-picker-status").innerText(), /Preferences changed/);
            await select(field(picker(page), "time"), "3");
            assert.match(await page.locator(".outing-picker-status").innerText(), /11 outings match/);
            await select(field(picker(page), "time"), "4.5");
            await submitPicker(page);
            assert.equal(params(page).get("time"), "4.5");
            assert.match(await page.locator(".outing-picker-submitted").innerText(), /4½ hours/);
            await page.getByRole("button", {name:"Clear choices"}).focus();
            await page.keyboard.press("Enter");
            assert.equal(await page.locator(".outing-picker-submitted").isVisible(), false);
            assert.equal(await page.locator(".outing-match-card").count(), 0);
            assert.equal(params(page).has("time"), false);
            assert.equal(params(page).get("browse_borough"), "Queens");
        });
        await test("every browse option, combinations and empty-state reset", async () => {
            await open();
            for (const name of ["borough", "interest", "mode", "duration", "cost"]) {
                const input = field(browse(page), name);
                const values = await input.locator("option").evaluateAll(options => options.map(o => o.value));
                for (const value of values.filter(Boolean)) {
                    await select(input, value);
                    assert.equal(params(page).get("browse_" + name), value);
                    assert.equal(await page.locator("#short-outings").isVisible(), true);
                }
                await click(page.getByRole("button", {name:"Reset filters"}).first());
            }
            await select(field(browse(page), "borough"), "Manhattan");
            await select(field(browse(page), "mode"), "trail");
            assert.equal(await page.locator(".collection-empty").isVisible(), true);
            await click(page.locator(".collection-empty button"));
            assert.equal(await page.locator(".collection-empty").isVisible(), false);
            assert.equal(params(page).has("browse_mode"), false);
        });
        await test("direct fragments, reload, back and forward restore both forms", async () => {
            await open("?time=3&browse_borough=Brooklyn#day-picker");
            await page.reload();
            assert.equal(await field(picker(page), "time").inputValue(), "3");
            assert.equal(await field(browse(page), "borough").inputValue(), "Brooklyn");
            await click(page.getByRole("link", {name:"See short versions"}));
            await select(field(browse(page), "borough"), "Queens");
            await page.goBack();
            await page.waitForFunction(() => document.querySelector('.collection-filters select[name="borough"]').value === "Brooklyn");
            await page.goForward();
            await page.waitForFunction(() => document.querySelector('.collection-filters select[name="borough"]').value === "Queens");
            assert.equal(await field(picker(page), "time").inputValue(), "3");
            await open("#short-outings");
            assert.equal(await page.locator("#short-outings").isVisible(), true);
            const top = await page.locator("#short-outings").evaluate(el => el.getBoundingClientRect().top);
            assert.ok(top >= 0 && top < 768, `fragment position ${top}`);
        });
        await test("intro, navigation and footer links reach their local destinations", async () => {
            await open();
            await click(page.getByRole("link", {name:"Find a three-hour outing"}));
            assert.equal(await field(picker(page), "time").inputValue(), "3");
            assert.ok(await page.locator(".outing-match-card").count() > 0);
            await open();
            const links = page.locator("header nav a, footer a");
            const destinations = await links.evaluateAll(items => items.map(a => a.href));
            for (let i = 0; i < destinations.length; i++) {
                await open();
                await click(page.locator("header nav a, footer a").nth(i));
                try { await page.waitForURL(destinations[i], {waitUntil:"domcontentloaded", timeout:8000}); }
                catch { throw new Error(`Navigation ${i}: expected ${destinations[i]}, got ${page.url()}`); }
                assert.equal(page.url(), destinations[i]);
            }
        });
        await test("responsive layout and keyboard navigation at four widths", async () => {
            for (const width of [390, 768, 1366, 1440]) {
                await page.setViewportSize({width, height:width < 800 ? 850 : 768});
                await open();
                await page.getByRole("link", {name:"Browse with filters"}).focus();
                await page.keyboard.press("Enter");
                assert.equal(new URL(page.url()).hash, "#all-outings");
                await field(browse(page), "borough").focus();
                assert.equal(await field(browse(page), "borough").evaluate(el => el === document.activeElement), true);
                await select(field(browse(page), "borough"), "Brooklyn");
                if (process.env.SCREENSHOT_DIR) {
                    fs.mkdirSync(process.env.SCREENSHOT_DIR, {recursive:true});
                    const photos = page.locator("#all-outings .collection-card-photo img");
                    for (let i = 0; i < await photos.count(); i++) {
                        await photos.nth(i).scrollIntoViewIfNeeded();
                        await page.waitForFunction(img => Boolean(img.getAttribute("src")), await photos.nth(i).elementHandle());
                        await photos.nth(i).evaluate(img => img.decode());
                    }
                    await page.locator("#all-outings").evaluate(el => el.scrollIntoView({block:"start", behavior:"instant"}));
                    await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR, `filtered-${width}.png`)});
                }
                await page.getByRole("link", {name:"See short versions"}).focus();
                await page.keyboard.press("Enter");
                assert.equal(await page.locator("#short-outings").evaluate(el => el === document.activeElement), true);
                const dimensions = await page.evaluate(() => ({scroll:document.documentElement.scrollWidth, width:innerWidth}));
                assert.ok(dimensions.scroll <= dimensions.width, `horizontal overflow at ${width}`);
                if (process.env.SCREENSHOT_DIR) {
                    // Collection images load on approach, so bring each into view first.
                    const photos = page.locator("#short-outings img");
                    for (let i = 0; i < await photos.count(); i++) {
                        await photos.nth(i).scrollIntoViewIfNeeded();
                        await page.waitForFunction(img => Boolean(img.getAttribute("src")), await photos.nth(i).elementHandle());
                        await photos.nth(i).evaluate(img => img.decode());
                    }
                    await page.locator("#short-outings").evaluate(el => {
                        el.scrollIntoView({block:"start", behavior:"instant"});
                        el.focus({preventScroll:true});
                    });
                    fs.mkdirSync(process.env.SCREENSHOT_DIR, {recursive:true});
                    await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR, `outings-${width}.png`)});
                }
                await page.getByRole("button", {name:"Reset filters"}).first().focus();
                await page.keyboard.press("Enter");
                assert.equal(await field(browse(page), "borough").inputValue(), "");
                await page.getByRole("button", {name:"Clear choices"}).focus();
                await page.keyboard.press("Space");
                assert.match(await page.locator(".outing-picker-status").innerText(), /Choose your preferences/);
            }
        });
        await test("all collection detail and planner links open the matching outing and stops", async () => {
            await page.setViewportSize({width:1366, height:768});
            await open();
            const routes = await page.evaluate(() => window.NYC_ALL_WALKS.map(w => ({id:w.id, title:w.title,
                stops:w.steps.map(s => window.NYC_PLACES.find(p => p.id === s.id).name)})));
            for (const route of routes) {
                await open();
                const card = page.locator(".collection-card").filter({has:page.getByRole("heading", {name:route.title, exact:true})});
                await click(card.getByRole("link", {name:/See stops and directions/}));
                try { await page.locator("#outing-stops > li").first().waitFor({timeout:8000}); }
                catch { throw new Error(`Outing ${route.id}: no stops at ${page.url()}`); }
                assert.ok((await page.locator("h1").innerText()).includes(route.title), route.id);
                assert.equal(await page.locator("#outing-stops > li").count(), route.stops.length, route.id);
                const stops = await page.locator("#outing-stops").innerText();
                for (const stop of route.stops) assert.ok(stops.includes(stop), `${route.id}: ${stop}`);
                await click(page.locator(".outing-plan-link").first());
                await page.waitForFunction(title => document.querySelector("#planner-summary")?.textContent.includes(title), route.title);
                assert.equal(params(page).get("walk"), route.id);
                assert.ok((await page.locator("#planner-summary").innerText()).includes(route.title));
                assert.equal(await page.locator(".planner-walk-legs > li").count(), route.stops.length, route.id);
                await page.goBack();
                await page.goBack();
                await click(card.getByRole("link", {name:/Build .* into a trip/}));
                await page.waitForFunction(title => document.querySelector("#planner-summary")?.textContent.includes(title), route.title);
                assert.equal(params(page).get("walk"), route.id);
                assert.ok((await page.locator("#planner-summary").innerText()).includes(route.title));
            }
        });
        await test("matcher route, map and planner handoffs use the selected outing", async () => {
            await open("?time=3");
            const cards = page.locator(".outing-match-card");
            const count = await cards.count();
            assert.ok(count > 0);
            for (let i = 0; i < count; i++) {
                const card = cards.nth(i);
                const title = await card.locator("h4").innerText();
                const map = new URL(await card.getByRole("link", {name:/Map /}).getAttribute("href"));
                const id = map.searchParams.get("walk");
                assert.ok(id && map.searchParams.get("ids"));
                await click(card.getByRole("link", {name:/See stops and visitor details/}));
                await page.waitForFunction(title => document.querySelector("h1")?.textContent.includes(title), title);
                assert.ok((await page.locator("h1").innerText()).includes(title));
                await page.goBack();
                await click(cards.nth(i).getByRole("link", {name:/Map /}));
                assert.equal(params(page).get("walk"), id);
                await page.locator(".map-route-actions").waitFor();
                assert.ok(await page.locator("#map-places .map-place").count() > 0);
                await page.goBack();
                await click(cards.nth(i).getByRole("link", {name:/Add .* to the trip planner/}));
                await page.waitForFunction(title => document.querySelector("#planner-summary")?.textContent.includes(title), title);
                assert.equal(params(page).get("walk"), id);
                assert.ok((await page.locator("#planner-summary").innerText()).includes(title));
                await page.goBack();
            }
        });
        await test("slow query script and failed initialization have useful outcomes", async () => {
            await page.route("**/outing-query.js*", async route => {
                await new Promise(resolve => setTimeout(resolve, 400));
                await route.continue();
            });
            await open("#short-outings");
            assert.equal(await page.locator("#short-outings").isVisible(), true);
            await page.unroute("**/outing-query.js*");
            await page.route("**/outing-query.js*", route => route.abort());
            await open();
            assert.match(await page.locator("#walks-grid").innerText(), /filters could not load/);
            await page.unroute("**/outing-query.js*");
        });
        await test("places search still handles a landmark spelling alias and an empty query", async () => {
            await page.goto(base + "/places.html");
            await page.locator("#place-search").fill("Statue of Libery");
            assert.match(await page.locator("#places-index").innerText(), /Statue of Liberty/);
            await page.locator("#place-search").fill("no matching place xyz");
            assert.match(await page.locator("#places-empty").innerText(), /No places match/);
        });
        await test("places search, save, pagination and map return preserve directory state", async () => {
            await page.goto(base + "/places.html");
            await page.locator("#place-search").fill("Statue of Libery");
            const save = page.getByRole("button", {name:/Save Statue of Liberty to saved places/});
            await click(save);
            assert.equal(await page.getByRole("button", {name:/Remove Statue of Liberty from saved places/}).getAttribute("aria-pressed"), "true");
            await click(page.getByRole("button", {name:/Remove Statue of Liberty from saved places/}));
            await page.locator("#place-search").fill("");
            await page.locator("#places-page-input").fill("2");
            await page.locator("#places-page-input").press("Enter");
            assert.match(await page.locator("#place-count").innerText(), /Page 2 of/);
            const link = page.locator("#places-index .place-map-link[href^='map.html']").first();
            const destination = new URL(await link.getAttribute("href"), page.url());
            const id = destination.searchParams.get("place");
            await click(link);
            await page.locator("#map-selected:not([hidden]) h2").waitFor();
            assert.equal(await page.locator("#map-selected h2").innerText(),
                await page.evaluate(id => window.NYC_PLACES.find(p => p.id === id).name, id));
            await page.goBack();
            await page.waitForFunction(() => document.querySelector("#place-count")?.textContent.includes("Page 2 of"));
            assert.equal(params(page).get("page"), "2");
        });
        await test("map borough selection, place details, close and reset", async () => {
            await page.goto(base + "/map.html");
            await select(page.locator("#map-borough"), "Staten Island");
            await click(page.getByRole("button", {name:"Show Alice Austen House on the map"}));
            assert.equal(await page.locator("#map-selected h2").innerText(), "Alice Austen House");
            await click(page.getByRole("button", {name:"Close details"}));
            assert.equal(await page.locator("#map-selected").isVisible(), false);
            await click(page.getByRole("button", {name:"Reset map"}));
            assert.equal(await page.locator("#map-borough").inputValue(), "");
            assert.equal(params(page).has("place"), false);
        });
        await test("one-day Staten Island plan advances and reopens from its copied link", async () => {
            await page.goto(base + "/planner.html");
            await select(page.locator("#planner-days"), "1");
            await select(page.locator("#planner-borough"), "Staten Island");
            await click(page.getByRole("button", {name:/Build my trip outline/}));
            await page.locator(".planner-next-action").first().waitFor();
            assert.match(await page.locator("#planner-summary").innerText(), /Staten Island/);
            await click(page.getByRole("button", {name:"Continue to next stop"}).first());
            assert.match(await page.locator(".planner-next-progress").first().innerText(), /2 of/i);
            // Exercise the copy handler without accessing the computer clipboard.
            await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {configurable:true,
                value:{writeText:async value => { window.testCopiedLink = value; }}}));
            await click(page.getByRole("button", {name:"Copy plan link"}));
            const shared = new URL(await page.evaluate(() => window.testCopiedLink));
            assert.ok(JSON.parse(shared.searchParams.get("plan")).plans[0].borough === "Staten Island");
            await page.goto(base + "/planner.html" + shared.search + shared.hash);
            assert.match(await page.locator(".planner-next-progress").first().innerText(), /2 of/i);
        });
        await test("Explore and Events render their main visitor handoffs", async () => {
            await page.goto(base + "/explore.html");
            await click(page.getByRole("link", {name:/Compare all outings/}));
            await page.locator("#all-outings").waitFor();
            await page.goto(base + "/events.html");
            assert.ok(await page.locator(".event-card").count() > 0);
            assert.equal(await page.locator("#permit-disclosure").count(), 1);
        });
        await test("no unexpected JavaScript errors", async () => assert.deepEqual(errors, []));
    } finally {
        await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
    console.log(`${passed} groups passed, ${failed} failed; ${clicks} clicks, ${selections} selections.`);
    if (failed) process.exitCode = 1;
}
run().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
