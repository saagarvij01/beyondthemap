// The image element fills a 16:10 frame, but a portrait photograph occupies
// only part of its width with object-fit: contain. Tell srcset that width.
function collectionPhotoSizes(place) {
    const image = window.NYC_VERIFIED_PLACE_IMAGES?.[place.id];
    const fraction = image ? Math.min(1, image.width / image.height / 1.6) : 1;
    const vw = n => Number((n * fraction).toFixed(3)) + "vw";
    return "(max-width: 600px) " + vw(100) + ", (max-width: 900px) " + vw(50) + ", " + vw(33);
}

const pendingCollectionPhotos = new Map();
const collectionPhotoObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const start = pendingCollectionPhotos.get(entry.target);
        collectionPhotoObserver.unobserve(entry.target);
        pendingCollectionPhotos.delete(entry.target);
        if (start) start();
    }
}, {rootMargin: "160px 0px"}) : null;
function deferCollectionPhoto(image, start) {
    if (!collectionPhotoObserver) { start(); return; }
    pendingCollectionPhotos.set(image, start);
    collectionPhotoObserver.observe(image);
}
function releaseCollectionPhotos(root) {
    for (const image of root.querySelectorAll("img")) {
        collectionPhotoObserver?.unobserve(image);
        pendingCollectionPhotos.delete(image);
    }
}
window.addEventListener("beforeprint", () => {
    for (const [image, start] of pendingCollectionPhotos) {
        collectionPhotoObserver?.unobserve(image);
        start();
    }
    pendingCollectionPhotos.clear();
});

// The matcher and collection share a URL, but each owns a different set of keys.
const outingHistoryRestorers = new Set();
let outingHistorySearch = location.search;
function normalizeShortFragment() {
    if (location.hash !== "#browse-short-versions") return;
    // Older shared links pointed at a card that disappeared after filtering.
    // Keep the query and send them to the permanent short-version section.
    const url = new URL(location.href);
    url.hash = "short-outings";
    history.replaceState(history.state, "", url);
    requestAnimationFrame(() => {
        const section = document.getElementById("short-outings");
        if (!section) return;
        section.focus({preventScroll:true});
        section.scrollIntoView({block:"start", behavior:"instant"});
    });
}
document.addEventListener("DOMContentLoaded", normalizeShortFragment, {once:true});
window.addEventListener("hashchange", normalizeShortFragment);
window.addEventListener("popstate", () => {
    normalizeShortFragment();
    // Fragment jumps also fire popstate. Rebuilding cards for a hash-only
    // change removes the focused target and discards unsubmitted choices.
    if (location.search === outingHistorySearch) return;
    outingHistorySearch = location.search;
    setTimeout(() => outingHistoryRestorers.forEach(restore => restore()), 0);
});
function replaceOutingParams(keys, entries = []) {
    const url = new URL(location.href);
    for (const key of keys) url.searchParams.delete(key);
    for (const [key, value] of entries) if (value) url.searchParams.append(key, value);
    try {
        history.replaceState(history.state, "", url);
        outingHistorySearch = location.search;
    } catch { /* File URLs may restrict history. */ }
}

// Reset to the first option rather than relying on the browser's saved form state.
function resetOutingFields(form) {
    for (const select of form.querySelectorAll("select")) select.selectedIndex = 0;
    for (const input of form.querySelectorAll('input[type="checkbox"]')) input.checked = false;
}

function createComparisonCard(walk, priority = false) {
    const article = document.createElement("article");
    article.className = "walk-card collection-card";
    const cover = window.NYC_PLACES.find(p => p.id === (walk.coverId || walk.steps[0].id));
    if (cover) {
        const photo = window.createNYCPlacePhoto(cover, "collection-card-photo", {
            sizes: collectionPhotoSizes(cover),
            defer: priority ? null : deferCollectionPhoto
        });
        if (priority) {
            const image = photo.querySelector("img");
            image.loading = "eager";
            image.fetchPriority = "high";
        }
        article.append(photo);
    }
    const body = document.createElement("div");
    body.className = "collection-card-body";
    body.append(
        textNode("p", "walk-meta", walk.borough + (walk.signature ? " · Signature" : walk.shortVersion ? " · Short version" : "")),
        textNode("h3", "", walk.title),
        textNode("p", "collection-card-summary", walk.summary),
        textNode("p", "walk-duration", walk.duration + " · " + walk.steps.length + " stops"),
        textNode("p", "walk-mode", walk.routeLabel),
        textNode("p", "collection-card-cost", walk.costNote || ("Return travel: " + walk.returnTravel + "."))
    );
    if (walk.weatherNote) body.append(textNode("p", "collection-card-cost", walk.weatherNote));
    const actions = document.createElement("div");
    actions.className = "walk-actions";
    const detail = textNode("a", "", "See stops and directions →");
    detail.href = window.NYC_WALK_URL(walk.id);
    detail.setAttribute("aria-label", "See stops and directions for " + walk.title);
    const plan = textNode("a", "", "Build into a trip →");
    plan.href = "planner.html?walk=" + encodeURIComponent(walk.id);
    plan.setAttribute("aria-label", "Build " + walk.title + " into a trip");
    actions.append(detail, plan);
    body.append(actions);
    article.append(body);
    return article;
}

function createCollectionBrowser() {
    // Keep the first, server-rendered card in place so it can paint before
    // the collection scripts finish downloading.
    let featured = document.getElementById("signature-outings");
    const existing = Boolean(featured);
    if (!featured) {
        featured = document.createElement("section");
        featured.className = "collection-section";
        featured.id = "signature-outings";
        featured.setAttribute("aria-labelledby", "signature-title");
        const title = textNode("h2", "section-heading", "Signature outings");
        title.id = "signature-title";
        const grid = document.createElement("div");
        grid.className = "collection-grid";
        featured.append(title, textNode("p", "", "Five starting points, one for each borough."), grid);
    }
    const signatureGrid = featured.querySelector(".collection-grid");
    window.NYC_WALKS.filter(w => w.signature).forEach((walk, index) => {
        if (existing && index === 0) return;
        signatureGrid.append(createComparisonCard(walk, index === 0));
    });

    const browser = document.createElement("section");
    browser.className = "collection-section";
    browser.id = "all-outings";
    const heading = textNode("h2", "section-heading", "Browse all outings");
    heading.id = "collection-title";
    browser.setAttribute("aria-labelledby", heading.id);
    const form = document.createElement("form");
    form.className = "collection-filters";
    const options = [
        ["borough", "Borough", [["", "All boroughs"], ...["Manhattan","Brooklyn","Queens","The Bronx","Staten Island"].map(x => [x,x])]],
        ["interest", "Interest", [["","All interests"],["art","Art & museums"],["history","History"],["food","Food"],["outdoors","Parks & outdoors"],["views","Views"],["family","Families"],["architecture","Architecture"],["indoors","Mostly indoors"],["shopping","Shopping"]]],
        ["mode", "Travel included", [["","Any travel"],["walk","Walking between stops"],["transit","Transit included"],["ferry","Ferry included"],["trail","Trail route"]]],
        ["duration", "Time available", [["","Any duration"],["120","Up to 2 hours"],["180","Up to 3 hours"],["270","Up to 4½ hours"],["330","Up to 5½ hours"]]],
        ["cost", "Cost considerations", [["","Any cost"],["free-space","No paid stop planned"],["paid-possible","Paid stops or purchases may apply"]]]
    ];
    for (const [name, labelText, values] of options) {
        const label = document.createElement("label");
        label.append(labelText);
        const select = document.createElement("select");
        select.name = name;
        for (const [value, text] of values) {
            const option = document.createElement("option");
            option.value = value; option.textContent = text; select.append(option);
        }
        label.append(select); form.append(label);
    }
    const reset = textNode("button", "filter", "Reset filters");
    reset.type = "reset";
    form.append(reset);
    const status = textNode("p", "collection-count", "");
    status.setAttribute("role", "status");
    const shortLink = textNode("a", "collection-short-link", "");
    shortLink.href = "#short-outings";
    shortLink.hidden = true;
    const grid = document.createElement("div");
    grid.className = "collection-grid";
    const empty = document.createElement("div");
    empty.className = "collection-empty";
    empty.hidden = true;
    empty.append(textNode("p", "", "No outings match these filters. Try a wider time limit or reset your choices."));
    const clear = textNode("button", "filter", "Reset filters");
    clear.type = "button"; clear.addEventListener("click", () => form.reset()); empty.append(clear);
    const shortSection = document.createElement("section");
    shortSection.id = "short-outings"; shortSection.className = "short-outings";
    shortSection.tabIndex = -1;
    const shortHeading = textNode("h2", "section-heading", "Short versions");
    shortHeading.id = "short-outings-title";
    shortSection.setAttribute("aria-labelledby", shortHeading.id);
    const shortCards = document.createElement("div");
    shortCards.className = "collection-grid";
    const shortNote = textNode("p", "", "Focused versions of three signature outings. Travel to and from the start is extra.");
    shortSection.append(shortHeading, shortNote, shortCards);
    browser.tabIndex = -1;
    const browseNames = ["borough", "interest", "duration", "cost", "mode"];
    function render() {
        const data = new FormData(form);
        const borough = data.get("borough"), interest = data.get("interest");
        const duration = Number(data.get("duration")) || null, cost = data.get("cost"), mode = data.get("mode");
        const filtered = Boolean(borough || interest || duration || cost || mode);
        const matches = window.NYC_ALL_WALKS.filter(w => window.NYC_OUTING_QUERY.matches(w, {
            borough, interests: interest ? [interest] : [], minutes: duration, cost, mode
        }));
        replaceOutingParams(browseNames.map(name => "browse_" + name),
            browseNames.map(name => ["browse_" + name, data.get(name)]));
        const total = document.getElementById("outing-total");
        if (total) total.textContent =
            window.NYC_WALKS.length + " full outings · " + window.NYC_SHORT_WALKS.length + " short versions";
        // Short versions always live in their own section, even when filtered.
        featured.hidden = filtered;
        const shown = matches.filter(w => !w.shortVersion && (filtered || !w.signature));
        releaseCollectionPhotos(grid);
        grid.replaceChildren(...shown.map(walk => createComparisonCard(walk)));
        releaseCollectionPhotos(shortCards);
        const matchingShorts = window.NYC_SHORT_WALKS.filter(w => matches.some(m => m.id === w.id));
        const showMatches = filtered && matchingShorts.length > 0;
        shortCards.replaceChildren(...(showMatches ? matchingShorts : window.NYC_SHORT_WALKS)
            .map(walk => createComparisonCard(walk)));
        shortLink.hidden = !showMatches;
        shortLink.textContent = `See ${matchingShorts.length} matching short ${matchingShorts.length === 1 ? "version" : "versions"} →`;
        shortNote.textContent = !filtered
            ? "Focused versions of three signature outings. Travel to and from the start is extra."
            : showMatches
                ? `${matchingShorts.length} of ${window.NYC_SHORT_WALKS.length} short versions match your filters. Reset filters to see all three. Travel to and from the start is extra.`
                : "No short versions match your filters. All three are shown here as alternatives. Travel to and from the start is extra.";
        status.textContent = filtered
            ? `${matches.length} unique ${matches.length === 1 ? "outing matches" : "outings match"} your filters, including any signature and short versions.`
            : `${matches.length} unique outings: signatures above, other outings here, and short versions below.`;
        empty.hidden = matches.length > 0;
    }
    function restoreFilters() {
        resetOutingFields(form);
        const requested = new URLSearchParams(location.search);
        for (const name of browseNames) {
            const value = requested.get("browse_" + name);
            const field = form.elements.namedItem(name);
            if ([...field.options].some(option => option.value === value)) field.value = value;
        }
        render();
    }
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("change", render);
    form.addEventListener("reset", event => {
        event.preventDefault();
        resetOutingFields(form);
        render();
    });
    // Browser history can restore form values after popstate; apply the URL last.
    outingHistoryRestorers.add(restoreFilters);
    window.addEventListener("pageshow", event => { if (event.persisted) setTimeout(restoreFilters, 0); });
    browser.append(heading, textNode("p", "", "Filters use the longer time estimate. Costs refer to planned stops; travel to and from the outing is extra."), form, status, shortLink, grid, empty);
    restoreFilters();
    return [featured, createOutingPicker(), browser, shortSection];
}
