if (!Array.isArray(window.NYC_PLACES)) {
    throw new Error("NYC place data did not load. Check that places.js is available before places-index.js.");
}

const placeIndex = document.getElementById("places-index");
const placeSearch = document.getElementById("place-search");
const placeCount = document.getElementById("place-count");
const placesEmpty = document.getElementById("places-empty");
const placeFilters = document.querySelectorAll("[data-place-filter]");
const placeTypeLabels = {visit:"Visit", eat:"Eat & drink", stay:"Stay", shop:"Shop", saved:"Saved"};
const placeCategoryLabels = {
    sights:"Sight",
    parks:"Park",
    museums:"Museum",
    shopping:"Shopping",
    markets:"Market",
    food:"Food",
    stay:"Stay"
};
let selectedPlaceType = "all";
const savedPlaceFeedback = document.getElementById("places-saved-feedback");
window.BTMSaved.prune(window.NYC_PLACES);
let savedPlaceIds = new Set(window.BTMSaved.list());
let savedStorageAvailable = window.BTMSaved.available();
if (!savedStorageAvailable) savedPlaceFeedback.textContent = "Browser storage is unavailable. Saves last only on this page.";
const placesPerPage = 24;
let currentPlacePage = 1;
let placePageCount = 0;
let searchEntryActive = false;
const resultsHeading = document.getElementById("places-results-heading");
const pagination = document.getElementById("places-pagination");
const previousPage = document.getElementById("places-previous");
const nextPage = document.getElementById("places-next");
const pageNumbers = document.getElementById("places-page-numbers");
const pageForm = document.getElementById("places-page-form");
const pageInput = document.getElementById("places-page-input");
const pageHelp = document.getElementById("places-page-help");
const pageError = document.getElementById("places-page-error");
const placeBorough = document.getElementById("place-borough");
const placeArea = document.getElementById("place-area");
const placeKind = document.getElementById("place-kind");
const placeInterest = document.getElementById("place-interest");

function matchesPlaceType(place, type) {
    const shopping = ["shopping", "markets"].includes(place.category);
    return type === "all" || (type === "saved" ? savedPlaceIds.has(place.id) : type === "shop" ? shopping : place.type === type && !shopping);
}

function updatePlaceFilterButtons() {
    const counts = {
        all: window.NYC_PLACES.filter(place => place.status !== "closed").length,
        visit: window.NYC_PLACES.filter(place => place.status !== "closed" && place.type === "visit" && !["shopping", "markets"].includes(place.category)).length,
        eat: window.NYC_PLACES.filter(place => place.status !== "closed" && place.type === "eat").length,
        stay: window.NYC_PLACES.filter(place => place.status !== "closed" && place.type === "stay").length,
        shop: window.NYC_PLACES.filter(place => place.status !== "closed" && ["shopping", "markets"].includes(place.category)).length,
        saved: savedPlaceIds.size
    };
    placeFilters.forEach(button => {
        const type = button.dataset.placeFilter;
        button.textContent = `${placeTypeLabels[type] || "All"} (${counts[type] ?? 0})`;
    });
}

function savePlace(place) {
    window.BTMSaved.set(place.id, !window.BTMSaved.has(place.id));
    const selected = window.BTMSaved.has(place.id);
    savedPlaceFeedback.textContent = `${place.name} ${selected ? "saved for later." : "removed from saved places."}${window.BTMSaved.available() ? "" : " Storage is unavailable; this change lasts only on this page."}`;
    const updatedButton = document.getElementById(`place-card-${place.id}`)?.querySelector(".place-save-button");
    (updatedButton || resultsHeading).focus({preventScroll:true});
}
window.addEventListener("btm-saved-change", () => {
    savedPlaceIds = new Set(window.BTMSaved.list());
    updatePlaceFilterButtons();
    renderPlaceIndex();
});

function updatePlaceKinds() {
    const current = placeKind.value;
    const kinds = [...new Set(window.NYC_PLACES.filter(place => place.status !== "closed" &&
        matchesPlaceType(place, selectedPlaceType)).map(place => place.category))].sort();
    placeKind.replaceChildren(new Option("Every kind", ""),
        ...kinds.map(kind => new Option(placeCategoryLabels[kind] || kind, kind)));
    placeKind.value = kinds.includes(current) ? current : "";
}
function updatePlaceAreas() {
    const current = placeArea.value;
    const areas = [...new Set(window.NYC_PLACES.filter(p => !placeBorough.value || p.borough === placeBorough.value).map(p => p.neighborhood))].sort();
    placeArea.replaceChildren(new Option("Every area", ""), ...areas.map(a => new Option(a, a)));
    placeArea.value = areas.includes(current) ? current : "";
}

document.getElementById("places-total").textContent = String(window.NYC_PLACES.filter(place => place.status !== "closed").length);

function createPlaceCard(place) {
    const card = document.createElement("article");
    card.className = `place-index-card place-index-card--${place.type}`;
    card.id = `place-card-${place.id}`;

    const image = document.createElement("img");
    image.className = "place-index-image";
    image.alt = place.name;
    image.loading = "lazy";
    image.width = 800;
    image.height = 450;
    window.loadNYCPlaceImage(image, place);
    const areaView = document.createElement("span");
    areaView.className = "area-view-label";
    areaView.textContent = window.NYC_PHOTO_LABEL(place);
    areaView.hidden = !areaView.textContent;

    const type = document.createElement("span");
    type.className = "place-index-type";
    type.textContent = ["shopping", "markets"].includes(place.category) ? "Shop" : placeTypeLabels[place.type];

    const metadata = document.createElement("div");
    metadata.className = "place-index-meta";
    metadata.append(type, areaView);

    const locationLine = document.createElement("p");
    locationLine.className = "place-index-location";
    locationLine.textContent = `${place.neighborhood} · ${place.borough}`;

    const heading = document.createElement("h2");
    heading.textContent = place.name;

    const description = document.createElement("p");
    description.className = "place-index-description";
    description.textContent = place.description;
    const visitTip = document.createElement("p");
    visitTip.className = "place-index-verified";
    visitTip.textContent = place.visitTip || "";
    visitTip.hidden = !place.visitTip;

    const practical = document.createElement("p");
    practical.className = "place-index-practical";
    const tier = place.freeAdmission ? "Free admission under the venue’s stated terms" : "";
    practical.textContent = [place.address || place.neighborhood, tier, place.status === "seasonal" ? "Seasonal · confirm dates" : ""].filter(Boolean).join(" · ");


    const category = document.createElement("span");
    category.className = "place-index-category";
    category.textContent = placeCategoryLabels[place.category] || place.category;

    const actions = document.createElement("div");
    actions.className = "place-index-actions";

    const saveButton = document.createElement("button");
    saveButton.className = "place-save-button";
    saveButton.type = "button";
    saveButton.setAttribute("aria-pressed", String(savedPlaceIds.has(place.id)));
    saveButton.setAttribute("aria-label", `${savedPlaceIds.has(place.id) ? "Remove" : "Save"} ${place.name} ${savedPlaceIds.has(place.id) ? "from" : "to"} saved places`);
    saveButton.textContent = savedPlaceIds.has(place.id) ? "Saved ✓" : "Save for later +";
    saveButton.addEventListener("click", () => savePlace(place));

    const website = document.createElement("a");
    website.className = "learn-more";
    website.href = place.website;
    const websiteLabel = place.visitorGuidance?.url === place.website ? place.visitorGuidance.label :
        place.website.includes("openstreetmap.org/search") ? "Find this area" : place.status === "shopping-area" ? "Area reference" : place.type === "stay" ? "Hotel website" : "Venue details";
    website.setAttribute("aria-label", `${websiteLabel} for ${place.name}`);
    website.textContent = websiteLabel + " →";

    const mapLink = document.createElement("a");
    mapLink.className = "place-map-link";
    const returnUrl = new URL(location.href);
    mapLink.href = `map.html?place=${encodeURIComponent(place.id)}&return=${encodeURIComponent("places.html" + returnUrl.search)}`;
    mapLink.setAttribute("aria-label", `Show ${place.name} on the map`);
    mapLink.textContent = "Map →";

    const credit = document.createElement("a");
    credit.className = "place-map-link";
    credit.href = `sources.html#${encodeURIComponent(place.id)}`;
    const creditLabel = place.research?.length ? "Claims & credits" :
        window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source";
    credit.textContent = creditLabel;
    credit.setAttribute("aria-label", `${creditLabel} for ${place.name}`);
    const sourceLinks = [];
    for (const [url, label] of window.NYC_VISITOR_LINKS(place)) {
        const link = document.createElement("a");
        link.className = "place-map-link";
        link.href = url;
        link.textContent = label + " ↗";
        sourceLinks.push(link);
    }
    const photoByline = document.createElement("p");
    photoByline.className = "place-photo-byline";
    if (window.NYC_HAS_DOCUMENTED_PHOTO(place)) {
        const attribution = window.NYC_PHOTO_CREDITS[place.id];
        photoByline.textContent = `Photo: ${attribution.credit} · ${attribution.license}`;
    } else {
        photoByline.textContent = "Original site illustration";
    }
    actions.append(saveButton, website, mapLink, ...sourceLinks, credit);
    card.append(image, metadata, locationLine, heading, practical, description, visitTip);
    if (place.visitorGuidance) {
        const guidance = document.createElement("p");
        guidance.className = "place-index-practical";
        guidance.textContent = place.visitorGuidance.note;
        card.append(guidance);
    }
    if (place.type === "eat") {
        const cuisine = document.createElement("p");
        cuisine.className = "place-index-practical";
        cuisine.textContent = "Cuisine: " + (place.cuisine || "Not specified");
        card.append(cuisine);
    }
    if (category.textContent.toLowerCase() !== type.textContent.toLowerCase()) card.append(category);
    card.append(actions, photoByline);
    card.querySelectorAll("a").forEach((link, index) => {
        link.addEventListener("click", event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            try {
                history.replaceState({...history.state, placeReturn: {id: place.id, linkIndex: index}}, "", location.href);
            } catch { /* Pagination still works when history is unavailable. */ }
        });
    });
    return card;
}

function renderPlaceIndex() {
    const query = placeSearch.value.trim();
    const normalized = window.BTMSearch.normalize(query);
    const freeMuseums = normalized === "free museums" || normalized === "free museum";
    const filteredPlaces = window.NYC_PLACES.filter(place => {
        if (place.status === "closed") return false;
        const typeMatches = matchesPlaceType(place, selectedPlaceType);
        return typeMatches && (!placeKind.value || place.category === placeKind.value) &&
            (!placeBorough.value || place.borough === placeBorough.value) &&
            (!placeArea.value || place.neighborhood === placeArea.value) &&
            window.BTMSearch.matchesInterest(place, placeInterest.value) &&
            (!freeMuseums || (place.freeAdmission && place.category === "museums"));
    });
    const rankedPlaces = window.BTMSearch.findPlaces(query, filteredPlaces);

    placePageCount = Math.ceil(rankedPlaces.length / placesPerPage);
    if (currentPlacePage < 1 || currentPlacePage > placePageCount) currentPlacePage = 1;
    const start = (currentPlacePage - 1) * placesPerPage;
    const end = Math.min(start + placesPerPage, rankedPlaces.length);
    placeIndex.replaceChildren(...rankedPlaces.slice(start, end).map(createPlaceCard));
    const noun = rankedPlaces.length === 1 ? "place" : "places";
    const range = rankedPlaces.length ? (start + 1 === end ? `${end}` : `${start + 1}–${end}`) : "0";
    placeCount.textContent = `Showing ${range} of ${rankedPlaces.length} ${noun}` +
        (placePageCount ? ` · Page ${currentPlacePage} of ${placePageCount}` : "");
    renderPlacePagination();
    placesEmpty.hidden = rankedPlaces.length > 0;
    document.getElementById("places-clear").hidden =
        !placeSearch.value.trim() && !placeBorough.value && !placeArea.value && !placeKind.value && !placeInterest.value && selectedPlaceType === "all";
    placesEmpty.textContent = selectedPlaceType === "saved"
        ? "You have no saved places yet. Save a place from its card to keep it here."
        : freeMuseums
        ? "No independently confirmed free-admission sites match these filters. Clear filters or check individual museum admission pages."
        : "No places match. Clear the search or choose Everything for borough and area.";
}

function renderPlacePagination() {
    pagination.hidden = placePageCount <= 1;
    previousPage.disabled = currentPlacePage <= 1;
    nextPage.disabled = currentPlacePage >= placePageCount;
    pageInput.max = String(Math.max(1, placePageCount));
    pageInput.value = String(currentPlacePage);
    pageHelp.textContent = `Enter a page from 1 to ${Math.max(1, placePageCount)}.`;
    clearPageError();
    pageNumbers.replaceChildren();
    if (placePageCount <= 1) return;

    // Keep the first and last pages visible, with neighbors around the current page.
    const pages = new Set([1, placePageCount]);
    for (let n = Math.max(1, currentPlacePage - 1); n <= Math.min(placePageCount, currentPlacePage + 1); n++) pages.add(n);
    if (currentPlacePage <= 2) pages.add(3);
    if (currentPlacePage >= placePageCount - 1) pages.add(placePageCount - 2);
    let last = 0;
    [...pages].filter(n => n >= 1 && n <= placePageCount).sort((a, b) => a - b).forEach(n => {
        if (last && n - last > 1) {
            const gap = document.createElement("span");
            gap.className = "places-page-gap";
            gap.textContent = "…";
            gap.setAttribute("aria-hidden", "true");
            pageNumbers.append(gap);
        }
        const item = document.createElement(n === currentPlacePage ? "span" : "button");
        item.className = "places-page-number";
        item.textContent = String(n);
        if (n === currentPlacePage) {
            item.setAttribute("aria-current", "page");
            item.setAttribute("aria-label", `Page ${n}, current page`);
        } else {
            item.type = "button";
            item.setAttribute("aria-label", `Go to page ${n}`);
            item.setAttribute("aria-controls", "places-index");
            item.addEventListener("click", () => goToPlacePage(n));
        }
        pageNumbers.append(item);
        last = n;
    });
}

function clearPageError() {
    pageError.hidden = true;
    pageError.textContent = "";
    pageInput.removeAttribute("aria-invalid");
}

function writePlaceUrl(mode) {
    const url = new URL(location.href);
    const values = {q:placeSearch.value, type:selectedPlaceType === "all" ? "" : selectedPlaceType,
        borough:placeBorough.value, area:placeArea.value, kind:placeKind.value, interest:placeInterest.value,
        page:currentPlacePage === 1 ? "" : String(currentPlacePage)};
    for (const [key, value] of Object.entries(values)) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
    }
    if (url.href === location.href) return;
    try {
        history[mode === "replace" ? "replaceState" : "pushState"]({places: true}, "", url);
    } catch { /* The directory remains usable if history is unavailable. */ }
}

function goToPlacePage(page) {
    if (!Number.isSafeInteger(page) || page < 1 || page > placePageCount) return;
    searchEntryActive = false;
    if (page !== currentPlacePage) {
        currentPlacePage = page;
        writePlaceUrl("push");
        renderPlaceIndex();
    }
    resultsHeading.focus({preventScroll:true});
    resultsHeading.scrollIntoView({block:"start", behavior:"instant"});
}

previousPage.addEventListener("click", () => goToPlacePage(currentPlacePage - 1));
nextPage.addEventListener("click", () => goToPlacePage(currentPlacePage + 1));
pageInput.addEventListener("input", clearPageError);
pageForm.addEventListener("submit", event => {
    event.preventDefault();
    const value = pageInput.value.trim();
    const page = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(page) || page < 1 || page > placePageCount) {
        pageError.textContent = `Enter a whole page number from 1 to ${placePageCount}.`;
        pageError.hidden = false;
        pageInput.setAttribute("aria-invalid", "true");
        pageInput.focus();
        return;
    }
    goToPlacePage(page);
});

function filtersChanged(mode = "push") {
    currentPlacePage = 1;
    renderPlaceIndex();
    writePlaceUrl(mode);
}

function selectPlaceType(type) {
    selectedPlaceType = type;
    updatePlaceKinds();
    placeFilters.forEach(button => {
        const active = button.dataset.placeFilter === type;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
    });
}

document.getElementById("places-clear").addEventListener("click", () => {
    placeSearch.value = "";
    placeBorough.value = "";
    placeArea.value = "";
    updatePlaceAreas();
    placeKind.value = "";
    placeInterest.value = "";
    selectPlaceType("all");
    searchEntryActive = false;
    filtersChanged();
    placeSearch.focus();
});

placeFilters.forEach(button => {
    const type = button.dataset.placeFilter;
    button.addEventListener("click", () => {
        searchEntryActive = false;
        selectPlaceType(type);
        filtersChanged();
    });
});
updatePlaceFilterButtons();

placeSearch.addEventListener("input", () => {
    filtersChanged(searchEntryActive ? "replace" : "push");
    searchEntryActive = true;
});
placeSearch.addEventListener("blur", () => { searchEntryActive = false; });
placeBorough.addEventListener("change", () => { searchEntryActive = false; updatePlaceAreas(); filtersChanged(); });
placeArea.addEventListener("change", () => { searchEntryActive = false; filtersChanged(); });
placeKind.addEventListener("change", () => { searchEntryActive = false; filtersChanged(); });
placeInterest.addEventListener("change", () => { searchEntryActive = false; filtersChanged(); });

function restorePlacesFromUrl() {
    const params = new URLSearchParams(location.search);
    const legacyArt = !params.has("interest") && window.BTMSearch.normalize(params.get("q")) === "art";
    placeSearch.value = legacyArt ? "" : params.get("q") || "";
    const interest = legacyArt ? "art-culture" : params.get("interest") || "";
    placeInterest.value = [...placeInterest.options].some(option => option.value === interest) ? interest : "";
    const type = params.get("type");
    selectPlaceType(["visit", "eat", "stay", "shop", "saved"].includes(type) ? type : "all");
    const borough = params.get("borough") || "";
    placeBorough.value = [...placeBorough.options].some(option => option.value === borough) ? borough : "";
    updatePlaceAreas();
    const area = params.get("area") || "";
    placeArea.value = [...placeArea.options].some(option => option.value === area) ? area : "";
    const kind = params.get("kind") || "";
    placeKind.value = [...placeKind.options].some(option => option.value === kind) ? kind : "";
    const page = params.get("page") || "1";
    currentPlacePage = /^\d+$/.test(page) && Number.isSafeInteger(Number(page)) ? Number(page) : 1;
    searchEntryActive = false;
    renderPlaceIndex();
}

window.addEventListener("popstate", () => setTimeout(restorePlacesFromUrl, 0));
window.addEventListener("pageshow", event => {
    const navigation = performance.getEntriesByType?.("navigation")[0];
    const saved = history.state?.placeReturn;
    if ((!event.persisted && navigation?.type !== "back_forward") || !saved) return;
    requestAnimationFrame(() => {
        const card = document.getElementById(`place-card-${saved.id}`);
        const link = card?.querySelectorAll("a")[saved.linkIndex];
        if (!link) return;
        link.focus({preventScroll:true});
        const rect = link.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > window.innerHeight) link.scrollIntoView({block:"nearest", behavior:"instant"});
    });
});
restorePlacesFromUrl();
