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

// The signature routes lead the collection until a filter is selected.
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
    const shortHeading = textNode("h2", "section-heading", "Short versions");
    const shortCards = document.createElement("div");
    shortCards.className = "collection-grid";
    shortCards.append(...window.NYC_SHORT_WALKS.map(walk => createComparisonCard(walk)));
    shortSection.append(shortHeading, textNode("p", "", "Focused versions of three signature outings. Travel to and from the start is extra."), shortCards);
    function render() {
        const data = new FormData(form);
        const borough = data.get("borough"), interest = data.get("interest");
        const duration = Number(data.get("duration")) || null, cost = data.get("cost"), mode = data.get("mode");
        const filtered = Boolean(borough || interest || duration || cost || mode);
        const matches = window.NYC_ALL_WALKS.filter(w => window.NYC_OUTING_QUERY.matches(w, {
            borough, interests: interest ? [interest] : [], minutes: duration, cost, mode
        }));
        const url = new URL(location.href);
        for (const name of ["borough", "interest", "duration", "cost", "mode"]) {
            const value = data.get(name);
            if (value) url.searchParams.set("browse_" + name, value);
            else url.searchParams.delete("browse_" + name);
        }
        try { history.replaceState(history.state, "", url); } catch { /* Local files may restrict history. */ }
        const total = document.getElementById("outing-total");
        if (total) total.textContent =
            window.NYC_WALKS.length + " full outings · " + window.NYC_SHORT_WALKS.length + " short versions";
        // Keep the signature section above the filters in place. Hiding it
        // moves the focused filter and the visitor's scroll position.
        featured.hidden = false;
        shortSection.hidden = filtered;
        const shown = filtered ? matches : matches.filter(w => !w.signature && !w.shortVersion);
        releaseCollectionPhotos(grid);
        grid.replaceChildren(...shown.map(walk => createComparisonCard(walk)));
        status.textContent = matches.length + (matches.length === 1 ? " outing" : " outings") +
            (filtered ? " match your filters, including short versions. Signatures remain above." : " total, including short versions · signatures shown above.");
        empty.hidden = matches.length > 0;
    }
    for (const name of ["borough", "interest", "duration", "cost", "mode"]) {
        const value = new URLSearchParams(location.search).get("browse_" + name);
        const field = form.elements.namedItem(name);
        if (value && [...field.options].some(option => option.value === value)) field.value = value;
    }
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("change", render);
    form.addEventListener("reset", () => setTimeout(render, 0));
    browser.append(heading, textNode("p", "", "Filters use the longer time estimate. Costs refer to planned stops; travel to and from the outing is extra."), form, status, grid, empty);
    render();
    return [featured, createOutingPicker(), browser, shortSection];
}
