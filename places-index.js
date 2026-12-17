if (!Array.isArray(window.NYC_PLACES)) {
    throw new Error("NYC place data did not load. Check that places.js is available before places-index.js.");
}

const placeIndex = document.getElementById("places-index");
const placeSearch = document.getElementById("place-search");
const placeCount = document.getElementById("place-count");
const placesEmpty = document.getElementById("places-empty");
const placeFilters = document.querySelectorAll("[data-place-filter]");
const placeTypeLabels = {visit:"Visit", eat:"Eat & drink", stay:"Stay", shop:"Shop"};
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
let visiblePlaceCount = 24;
const loadMorePlaces = document.createElement("button");
loadMorePlaces.type = "button";
loadMorePlaces.className = "filter place-index-more";
loadMorePlaces.textContent = "Load 24 more places";
loadMorePlaces.setAttribute("aria-controls", "places-index");
placeIndex.after(loadMorePlaces);
const searchAliases = {"moma":"moma", "museum of modern art":"moma", "statue of libery":"statue-of-liberty"};
const placeBorough = document.getElementById("place-borough");
const placeArea = document.getElementById("place-area");
const placeKind = document.getElementById("place-kind");

function matchesPlaceType(place, type) {
    const shopping = ["shopping", "markets"].includes(place.category);
    return type === "all" || (type === "shop" ? shopping : place.type === type && !shopping);
}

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
    areaView.hidden = !window.NYC_VERIFIED_PLACE_IMAGES?.[place.id]?.representative;

    const type = document.createElement("span");
    type.className = "place-index-type";
    type.textContent = ["shopping", "markets"].includes(place.category) ? "Shop" : placeTypeLabels[place.type];

    const metadata = document.createElement("div");
    metadata.className = "place-index-meta";
    metadata.append(type, areaView);

    const location = document.createElement("p");
    location.className = "place-index-location";
    location.textContent = `${place.neighborhood} · ${place.borough}`;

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
    const tier = place.freeAdmission ? "Free admission (operator confirmed)" : ["Free or public space", "Lower cost tier", "Moderate cost tier", "Higher cost tier"][place.costLevel] || "Check admission";
    practical.textContent = [place.address || place.neighborhood, tier, place.status === "seasonal" ? "Seasonal · confirm dates" : ""].filter(Boolean).join(" · ");

    const verified = place.checkedAt ? document.createElement("p") : null;
    if (verified) {
        verified.className = "place-index-verified";
        verified.textContent = `Visitor details checked ${place.checkedAt}.`;
    }

    const category = document.createElement("span");
    category.className = "place-index-category";
    category.textContent = placeCategoryLabels[place.category] || place.category;

    const actions = document.createElement("div");
    actions.className = "place-index-actions";

    const website = document.createElement("a");
    website.className = "learn-more";
    website.href = place.website;
    const websiteLabel = place.website.includes("openstreetmap.org/search") ? "Find this area" : place.status === "shopping-area" ? "Area reference" : place.type === "stay" ? "Hotel website" : "Venue details";
    website.setAttribute("aria-label", `${websiteLabel} for ${place.name}`);
    website.textContent = websiteLabel + " →";

    const mapLink = document.createElement("a");
    mapLink.className = "place-map-link";
    mapLink.href = `map.html?place=${encodeURIComponent(place.id)}`;
    mapLink.setAttribute("aria-label", `Show ${place.name} on the map`);
    mapLink.textContent = "Map →";

    const credit = document.createElement("a");
    credit.className = "place-map-link";
    credit.href = `sources.html#${encodeURIComponent(place.id)}`;
    credit.textContent = window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source";
    credit.setAttribute("aria-label", `${window.NYC_HAS_DOCUMENTED_PHOTO(place) ? "Photo credit" : "Venue source"} for ${place.name}`);
    const visitorSources = new Set([place.website]);
    const sourceLinks = [];
    for (const [url, label] of [
        [place.accessUrl, "Visitor access"],
        [place.ticketsUrl, "Tickets & admission"],
        [place.menuUrl, "Menu"]
    ]) {
        if (!url || visitorSources.has(url)) continue;
        const link = document.createElement("a");
        link.className = "place-map-link";
        link.href = url;
        link.textContent = label + " ↗";
        sourceLinks.push(link);
        visitorSources.add(url);
    }
    const photoByline = document.createElement("p");
    photoByline.className = "place-photo-byline";
    if (window.NYC_HAS_DOCUMENTED_PHOTO(place)) {
        const attribution = window.NYC_PHOTO_CREDITS[place.id];
        photoByline.textContent = `Photo: ${attribution.credit} · ${attribution.license}`;
    } else {
        photoByline.textContent = "Original site illustration";
    }
    actions.append(website, mapLink, ...sourceLinks, credit);
    card.append(image, metadata, location, heading, practical, description, visitTip);
    if (verified) card.append(verified);
    if (category.textContent.toLowerCase() !== type.textContent.toLowerCase()) card.append(category);
    card.append(actions, photoByline);
    return card;
}

function renderPlaceIndex() {
    const query = placeSearch.value.trim().toLowerCase();
    const resolvedQuery = searchAliases[query] || query;
    const freeMuseums = query === "free museums" || query === "free museum";
    const filteredPlaces = window.NYC_PLACES.filter(place => {
        if (place.status === "closed") return false;
        const typeMatches = matchesPlaceType(place, selectedPlaceType);
        const searchText = [
            place.name,
            place.id,
            place.borough,
            place.neighborhood,
            place.type,
            place.category,
            place.description,
            ...place.interests
        ].join(" ").toLowerCase();
        return typeMatches && (!placeKind.value || place.category === placeKind.value) && (!placeBorough.value || place.borough === placeBorough.value) && (!placeArea.value || place.neighborhood === placeArea.value) && (freeMuseums ? place.freeAdmission && place.category === "museums" : searchText.includes(resolvedQuery));
    });

    placeIndex.replaceChildren(...filteredPlaces.slice(0, visiblePlaceCount).map(createPlaceCard));
    loadMorePlaces.hidden = filteredPlaces.length <= visiblePlaceCount;
    loadMorePlaces.textContent = `Load ${Math.min(24, Math.max(0, filteredPlaces.length - visiblePlaceCount))} more places`;
    placeCount.textContent = `Showing ${Math.min(visiblePlaceCount, filteredPlaces.length)} of ${filteredPlaces.length} matching places`;
    placesEmpty.hidden = filteredPlaces.length > 0;
    document.getElementById("places-clear").hidden =
        !placeSearch.value.trim() && !placeBorough.value && !placeArea.value && !placeKind.value && selectedPlaceType === "all";
    placesEmpty.textContent = freeMuseums
        ? "No independently confirmed free-admission sites match these filters. Clear filters or check individual museum admission pages."
        : "No places match. Clear the search or choose Everything for borough and area.";
}

loadMorePlaces.addEventListener("click", () => {
    const firstNew = visiblePlaceCount;
    visiblePlaceCount += 24;
    renderPlaceIndex();
    const heading = placeIndex.children[firstNew]?.querySelector("h2");
    if (heading) {
        heading.tabIndex = -1;
        heading.focus();
    }
});
document.getElementById("places-clear").addEventListener("click", () => {
    placeSearch.value = "";
    placeBorough.value = "";
    placeArea.value = "";
    updatePlaceAreas();
    selectedPlaceType = "all";
    placeKind.value = "";
    updatePlaceKinds();
    visiblePlaceCount = 24;
    placeFilters.forEach(button => {
        const active = button.dataset.placeFilter === "all";
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
    });
    renderPlaceIndex();
    placeSearch.focus();
});

placeFilters.forEach(button => {
    const type = button.dataset.placeFilter;
    const count = type === "all"
        ? window.NYC_PLACES.filter(place => place.status !== "closed").length
        : window.NYC_PLACES.filter(place => place.status !== "closed" && (type === "shop" ? ["shopping", "markets"].includes(place.category) : place.type === type && !["shopping", "markets"].includes(place.category))).length;
    button.textContent = `${placeTypeLabels[type] || "All"} (${count})`;

    button.addEventListener("click", () => {
        visiblePlaceCount = 24;
        selectedPlaceType = type;
        updatePlaceKinds();
        placeFilters.forEach(filter => {
            const isSelected = filter === button;
            filter.classList.toggle("active", isSelected);
            filter.setAttribute("aria-pressed", String(isSelected));
        });
        renderPlaceIndex();
    });
});

placeSearch.addEventListener("input", () => { visiblePlaceCount = 24; renderPlaceIndex(); });
placeBorough.addEventListener("change", () => { visiblePlaceCount = 24; updatePlaceAreas(); renderPlaceIndex(); });
placeArea.addEventListener("change", () => { visiblePlaceCount = 24; renderPlaceIndex(); });
placeKind.addEventListener("change", () => { visiblePlaceCount = 24; renderPlaceIndex(); });
updatePlaceAreas();
updatePlaceKinds();
renderPlaceIndex();
